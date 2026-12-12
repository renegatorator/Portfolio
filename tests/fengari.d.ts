type LuaState = object;

type LuaString = string | Uint8Array;

declare module 'fengari' {
  export const lua: {
    LUA_OK: number;
    LUA_TNIL: number;
    LUA_TBOOLEAN: number;
    LUA_TNUMBER: number;
    LUA_TSTRING: number;
    lua_createtable: (state: LuaState, arraySize: number, recordSize: number) => void;
    lua_gettop: (state: LuaState) => number;
    lua_pcall: (state: LuaState, nargs: number, nresults: number, messageHandler: number) => number;
    lua_pop: (state: LuaState, count: number) => void;
    lua_pushboolean: (state: LuaState, value: boolean) => void;
    lua_pushcfunction: (state: LuaState, fn: (state: LuaState) => number) => void;
    lua_pushinteger: (state: LuaState, value: number) => void;
    lua_pushnil: (state: LuaState) => void;
    lua_pushnumber: (state: LuaState, value: number) => void;
    lua_pushstring: (state: LuaState, value: LuaString) => void;
    lua_rawseti: (state: LuaState, index: number, key: number) => void;
    lua_setglobal: (state: LuaState, name: LuaString) => void;
    lua_toboolean: (state: LuaState, index: number) => boolean;
    lua_tojsstring: (state: LuaState, index: number) => string | null;
    lua_tonumber: (state: LuaState, index: number) => number;
    lua_type: (state: LuaState, index: number) => number;
  };

  export const lauxlib: {
    luaL_dostring: (state: LuaState, code: LuaString) => number;
    luaL_error: (state: LuaState, message: LuaString) => never;
    luaL_loadstring: (state: LuaState, code: LuaString) => number;
    luaL_newstate: () => LuaState;
  };

  export const lualib: {
    luaL_openlibs: (state: LuaState) => void;
  };

  export const to_luastring: (value: string) => Uint8Array;
}
