import { lauxlib, lua, lualib, to_luastring } from 'fengari';

import type { AbuseRedis } from '@/server/contact/contactAbuse';

type LuaState = object;

type StringEntry = {
  kind: 'string';
  value: string;
  expiresAt: number | null;
};

type ZSetEntry = {
  kind: 'zset';
  members: Map<string, number>;
  expiresAt: number | null;
};

type Entry = StringEntry | ZSetEntry;

export type RedisDump = {
  strings: Record<string, { value: string; expiresAt: number | null }>;
  zsets: Record<
    string,
    { members: Array<{ member: string; score: number }>; expiresAt: number | null }
  >;
};

type CommandValue = string | number | boolean;

const asText = (value: CommandValue, label: string): string => {
  if (typeof value !== 'string') {
    throw new Error(`ERR ${label} must be a string`);
  }

  return value;
};

const asNumber = (value: CommandValue, label: string): number => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  throw new Error(`ERR ${label} is not a number`);
};

const asBound = (value: CommandValue): number => {
  if (value === '-inf') {
    return Number.NEGATIVE_INFINITY;
  }

  if (value === '+inf') {
    return Number.POSITIVE_INFINITY;
  }

  return asNumber(value, 'score');
};

const scoreText = (score: number): string =>
  Number.isSafeInteger(score) ? String(score) : String(score);

export type MemoryRedis = AbuseRedis & {
  evalCount: number;
  raw: (command: string, args: Array<string | number>) => CommandValue;
  dump: () => RedisDump;
  seedString: (key: string, value: string, expiresAt: number | null) => void;
  seedZSet: (
    key: string,
    members: Array<{ member: string; score: number }>,
    expiresAt: number | null,
  ) => void;
};

export const createMemoryRedis = (clock: { now: () => number }): MemoryRedis => {
  const data = new Map<string, Entry>();
  let evalCount = 0;
  const state: LuaState = lauxlib.luaL_newstate();
  lualib.luaL_openlibs(state);

  const live = (key: string): Entry | undefined => {
    const entry = data.get(key);
    if (!entry) {
      return undefined;
    }

    if (entry.expiresAt !== null && entry.expiresAt <= clock.now()) {
      data.delete(key);
      return undefined;
    }

    return entry;
  };

  const expectString = (key: string): StringEntry | undefined => {
    const entry = live(key);
    if (!entry) {
      return undefined;
    }

    if (entry.kind !== 'string') {
      throw new Error('WRONGTYPE Operation against a key holding the wrong kind of value');
    }

    return entry;
  };

  const expectZSet = (key: string): ZSetEntry | undefined => {
    const entry = live(key);
    if (!entry) {
      return undefined;
    }

    if (entry.kind !== 'zset') {
      throw new Error('WRONGTYPE Operation against a key holding the wrong kind of value');
    }

    return entry;
  };

  const execute = (command: string, args: CommandValue[]): CommandValue => {
    const name = command.toUpperCase();

    if (name === 'GET') {
      const entry = expectString(asText(args[0] ?? '', 'key'));
      return entry ? entry.value : false;
    }

    if (name === 'SET') {
      const key = asText(args[0] ?? '', 'key');
      const value = asText(args[1] ?? '', 'value');
      let expiresAt: number | null = null;
      if (args.length > 2) {
        const option = asText(args[2] ?? '', 'option').toUpperCase();
        if (option !== 'PX') {
          throw new Error('ERR syntax error');
        }

        const ttl = asNumber(args[3] ?? '', 'ttl');
        if (ttl <= 0) {
          data.delete(key);
          return 'OK';
        }

        expiresAt = clock.now() + ttl;
      }

      data.set(key, { kind: 'string', value, expiresAt });
      return 'OK';
    }

    if (name === 'DEL') {
      const key = asText(args[0] ?? '', 'key');
      return live(key) && data.delete(key) ? 1 : 0;
    }

    if (name === 'PEXPIRE') {
      const key = asText(args[0] ?? '', 'key');
      const entry = live(key);
      if (!entry) {
        return 0;
      }

      const ttl = asNumber(args[1] ?? '', 'ttl');
      if (ttl <= 0) {
        data.delete(key);
        return 1;
      }

      entry.expiresAt = clock.now() + ttl;
      return 1;
    }

    if (name === 'ZADD') {
      const key = asText(args[0] ?? '', 'key');
      const existing = live(key);
      if (existing && existing.kind !== 'zset') {
        throw new Error('WRONGTYPE Operation against a key holding the wrong kind of value');
      }

      const score = asNumber(args[1] ?? '', 'score');
      const member = asText(args[2] ?? '', 'member');
      const zset: ZSetEntry = existing ?? {
        kind: 'zset',
        members: new Map(),
        expiresAt: null,
      };
      const added = zset.members.has(member) ? 0 : 1;
      zset.members.set(member, score);
      data.set(key, zset);
      return added;
    }

    if (name === 'ZCARD') {
      return expectZSet(asText(args[0] ?? '', 'key'))?.members.size ?? 0;
    }

    if (name === 'ZSCORE') {
      const zset = expectZSet(asText(args[0] ?? '', 'key'));
      if (!zset) {
        return false;
      }

      const score = zset.members.get(asText(args[1] ?? '', 'member'));
      return score === undefined ? false : scoreText(score);
    }

    if (name === 'ZREMRANGEBYSCORE') {
      const key = asText(args[0] ?? '', 'key');
      const zset = expectZSet(key);
      if (!zset) {
        return 0;
      }

      const min = asBound(args[1] ?? '-inf');
      const max = asBound(args[2] ?? '+inf');
      let removed = 0;
      for (const [member, score] of zset.members) {
        if (score >= min && score <= max) {
          zset.members.delete(member);
          removed += 1;
        }
      }

      return removed;
    }

    throw new Error(`ERR unknown command '${command}'`);
  };

  const fail = (message: string): never => {
    lauxlib.luaL_error(state, to_luastring(message));
    throw new Error(message);
  };

  const push = (value: CommandValue | null): number => {
    if (value === null) {
      lua.lua_pushnil(state);
    } else if (typeof value === 'boolean') {
      lua.lua_pushboolean(state, value);
    } else if (typeof value === 'number') {
      if (Number.isSafeInteger(value)) {
        lua.lua_pushinteger(state, value);
      } else {
        lua.lua_pushnumber(state, value);
      }
    } else {
      lua.lua_pushstring(state, value);
    }

    return 1;
  };

  const read = (index: number): CommandValue => {
    const type = lua.lua_type(state, index);
    if (type === lua.LUA_TSTRING) {
      return lua.lua_tojsstring(state, index) ?? '';
    }

    if (type === lua.LUA_TNUMBER) {
      return lua.lua_tonumber(state, index);
    }

    if (type === lua.LUA_TBOOLEAN) {
      return lua.lua_toboolean(state, index);
    }

    return fail('ERR redis call argument has an unsupported type');
  };

  const redisCall = (): number => {
    const count = lua.lua_gettop(state);
    const args: CommandValue[] = [];
    for (let index = 1; index <= count; index += 1) {
      args.push(read(index));
    }

    const [command, ...rest] = args;
    if (typeof command !== 'string') {
      return fail('ERR redis command must be a string');
    }

    try {
      return push(execute(command, rest));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ERR redis command failed';
      return fail(
        message.startsWith('ERR') || message.startsWith('WRONGTYPE') ? message : `ERR ${message}`,
      );
    }
  };

  lua.lua_pushcfunction(state, redisCall);
  lua.lua_setglobal(state, 'redis_call_js');
  const prelude = lauxlib.luaL_dostring(
    state,
    to_luastring(`
redis = {}
function redis.call(...)
  return redis_call_js(...)
end
`),
  );
  if (prelude !== lua.LUA_OK) {
    throw new Error('unable to prepare the in-process Lua runtime');
  }

  const setList = (name: string, values: string[]) => {
    lua.lua_createtable(state, values.length, 0);
    values.forEach((value, index) => {
      lua.lua_pushstring(state, value);
      lua.lua_rawseti(state, -2, index + 1);
    });
    lua.lua_setglobal(state, name);
  };

  const evalScript = async (script: string, keys: string[], args: string[]): Promise<unknown> => {
    evalCount += 1;
    const top = lua.lua_gettop(state);
    if (top > 0) {
      lua.lua_pop(state, top);
    }

    setList('KEYS', keys);
    setList('ARGV', args);
    const loaded = lauxlib.luaL_loadstring(state, to_luastring(script));
    if (loaded !== lua.LUA_OK) {
      const message = lua.lua_tojsstring(state, -1) ?? 'load failed';
      lua.lua_pop(state, 1);
      throw new Error(`ERR Error running script: ${message}`);
    }

    const called = lua.lua_pcall(state, 0, 1, 0);
    if (called !== lua.LUA_OK) {
      const message = lua.lua_tojsstring(state, -1) ?? 'script failed';
      lua.lua_pop(state, 1);
      throw new Error(`ERR Error running script: ${message}`);
    }

    const type = lua.lua_type(state, -1);
    const value =
      type === lua.LUA_TSTRING
        ? (lua.lua_tojsstring(state, -1) ?? '')
        : type === lua.LUA_TNUMBER
          ? lua.lua_tonumber(state, -1)
          : type === lua.LUA_TBOOLEAN
            ? lua.lua_toboolean(state, -1)
            : null;
    lua.lua_pop(state, 1);
    return value;
  };

  return {
    get evalCount() {
      return evalCount;
    },
    eval: evalScript,
    raw: (command, args) => execute(command, args),
    dump: () => {
      const strings: RedisDump['strings'] = {};
      const zsets: RedisDump['zsets'] = {};
      for (const key of data.keys()) {
        const current = live(key);
        if (!current) {
          continue;
        }

        if (current.kind === 'string') {
          strings[key] = { value: current.value, expiresAt: current.expiresAt };
        } else {
          zsets[key] = {
            expiresAt: current.expiresAt,
            members: [...current.members].map(([member, score]) => ({ member, score })),
          };
        }
      }

      return { strings, zsets };
    },
    seedString: (key, value, expiresAt) => {
      data.set(key, { kind: 'string', value, expiresAt });
    },
    seedZSet: (key, members, expiresAt) => {
      data.set(key, {
        kind: 'zset',
        expiresAt,
        members: new Map(members.map((member) => [member.member, member.score])),
      });
    },
  };
};
