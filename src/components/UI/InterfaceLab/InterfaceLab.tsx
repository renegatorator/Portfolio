import { faArrowRight, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { CSSProperties, useEffect, useId, useRef, useState } from 'react';

import { InquiryTopics } from '@/constants/inquiryTopics';
import { Routes } from '@/constants/routes';
import { getTranslationObject } from '@/utils/translations';

import classes from './InterfaceLab.module.scss';

const ScenarioIds = {
  DUPLICATE: 'duplicate',
  OFFLINE: 'offline',
  SEARCH: 'search',
} as const;

type ScenarioId = (typeof ScenarioIds)[keyof typeof ScenarioIds];
type Phase = 0 | 1 | 2;

const scenarioOrder: ScenarioId[] = [
  ScenarioIds.DUPLICATE,
  ScenarioIds.OFFLINE,
  ScenarioIds.SEARCH,
];

type ScenarioCopy = {
  label: string;
  event: string;
  explanation: string;
  beforeTitle: string;
  afterTitle: string;
  beforeConsequence: string;
  afterConsequence: string;
  record?: string;
  ignored?: string;
  draft?: string;
  empty?: string;
  ready?: string;
  april?: string;
  may?: string;
  selected?: string;
  mismatch?: string;
  match?: string;
};

type RowModel = {
  text: string;
  detail: string;
  tone: 'plain' | 'warn' | 'good' | 'muted';
};

const reducedNow = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const InterfaceLab = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const groupId = useId();
  const timers = useRef<number[]>([]);
  const scenarioRef = useRef<ScenarioId>(ScenarioIds.DUPLICATE);
  const playingRef = useRef(false);
  const tRef = useRef(t);
  const [scenario, setScenario] = useState<ScenarioId>(ScenarioIds.DUPLICATE);
  const [phase, setPhase] = useState<Phase>(2);
  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const [liveMessage, setLiveMessage] = useState(() =>
    t('interfaceLab.status', {
      before: t('interfaceLab.scenarios.duplicate.beforeTitle'),
      after: t('interfaceLab.scenarios.duplicate.afterTitle'),
    }),
  );

  const copy = getTranslationObject<Record<ScenarioId, ScenarioCopy>>(
    t('interfaceLab.scenarios', { returnObjects: true }),
  );
  const selected = copy[scenario];

  useEffect(() => {
    scenarioRef.current = scenario;
    playingRef.current = playing;
    tRef.current = t;
  }, [playing, scenario, t]);

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  const statusFor = (id: ScenarioId) =>
    t('interfaceLab.status', {
      before: copy[id]?.beforeTitle,
      after: copy[id]?.afterTitle,
    });

  const settle = (id: ScenarioId) => {
    clearTimers();
    setScenario(id);
    setPhase(2);
    setPlaying(false);
    const message = statusFor(id);
    setLiveMessage((current) => (current.endsWith('\u200b') ? message : `${message}\u200b`));
  };

  const play = (id: ScenarioId) => {
    clearTimers();
    setScenario(id);
    setRunId((current) => current + 1);
    if (reducedNow()) {
      settle(id);
      return;
    }
    setPlaying(true);
    setPhase(0);
    timers.current.push(window.setTimeout(() => setPhase(1), 700));
    timers.current.push(
      window.setTimeout(() => {
        setPhase(2);
        setPlaying(false);
        const message = statusFor(id);
        setLiveMessage((current) => (current.endsWith('\u200b') ? message : `${message}\u200b`));
      }, 2000),
    );
  };

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    const stop = () => {
      const wasPlaying = playingRef.current;
      clearTimers();
      setPlaying(false);
      setPhase(2);
      if (!wasPlaying) {
        return;
      }
      const id = scenarioRef.current;
      const translate = tRef.current;
      const message = translate('interfaceLab.status', {
        before: translate(`interfaceLab.scenarios.${id}.beforeTitle`),
        after: translate(`interfaceLab.scenarios.${id}.afterTitle`),
      });
      setLiveMessage((current) => (current === message ? `${message}\u200b` : message));
    };
    const onHide = () => {
      if (document.hidden) {
        stop();
      }
    };
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReduced = () => {
      if (reducedQuery.matches) {
        stop();
      }
    };
    document.addEventListener('visibilitychange', onHide);
    reducedQuery.addEventListener('change', onReduced);
    router.events.on('routeChangeStart', stop);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      reducedQuery.removeEventListener('change', onReduced);
      router.events.off('routeChangeStart', stop);
    };
  }, [router.events]);

  const choose = (next: ScenarioId) => {
    if (next === scenario) {
      return;
    }
    play(next);
  };

  const replay = () => {
    if (playing || phase !== 2) {
      return;
    }
    play(scenario);
  };

  const side = (improved: boolean) => {
    const title = improved ? selected?.afterTitle : selected?.beforeTitle;
    const consequence = improved ? selected?.afterConsequence : selected?.beforeConsequence;
    let pulses = 0;
    let rows: RowModel[] = [];
    let note = '';
    let draftText = '';
    let selectedMonth = '';

    if (scenario === ScenarioIds.DUPLICATE) {
      const record = selected?.record ?? '';
      const ignored = selected?.ignored ?? '';
      if (phase === 0) {
        pulses = 2;
      } else if (phase === 1) {
        pulses = improved ? 1 : 2;
        rows = [{ text: record, detail: '#1041', tone: 'plain' }];
      } else if (improved) {
        rows = [
          { text: record, detail: '#1041', tone: 'good' },
          { text: ignored, detail: '', tone: 'muted' },
        ];
      } else {
        rows = [
          { text: record, detail: '#1041', tone: 'warn' },
          { text: record, detail: '#1042', tone: 'warn' },
        ];
      }
    } else if (scenario === ScenarioIds.OFFLINE) {
      const draft = selected?.draft ?? '';
      if (phase < 2) {
        draftText = draft;
      } else if (improved) {
        draftText = draft;
        note = selected?.ready ?? '';
      } else {
        draftText = '';
        note = selected?.empty ?? '';
      }
    } else {
      selectedMonth = phase === 0 ? '' : (selected?.selected ?? '');
      if (phase === 0) {
        rows = [{ text: selected?.april ?? '', detail: '', tone: 'plain' }];
      } else if (phase === 1) {
        rows = [{ text: selected?.may ?? '', detail: '', tone: 'plain' }];
      } else if (improved) {
        rows = [{ text: selected?.may ?? '', detail: '', tone: 'good' }];
        note = selected?.match ?? '';
      } else {
        rows = [{ text: selected?.april ?? '', detail: '', tone: 'warn' }];
        note = selected?.mismatch ?? '';
      }
    }

    return {
      title: title ?? '',
      consequence: consequence ?? '',
      pulses,
      rows,
      note,
      draftText,
      selectedMonth,
    };
  };

  const before = side(false);
  const after = side(true);

  return (
    <section className={classes.section} aria-labelledby="interface-lab-title">
      <header className={classes.intro}>
        <p className={classes.kicker}>{t('interfaceLab.simulated')}</p>
        <h2 data-enter="section" id="interface-lab-title">
          {t('interfaceLab.title')}
        </h2>
        <p>{t('interfaceLab.intro')}</p>
      </header>

      <div className={classes.toolbar}>
        <div
          role="group"
          aria-labelledby={groupId}
          className={classes.options}
          style={{ '--selected': scenarioOrder.indexOf(scenario) } as CSSProperties}
        >
          <p id={groupId} className="visually-hidden">
            {t('interfaceLab.groupLabel')}
          </p>
          {scenarioOrder.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={scenario === id}
              onClick={() => choose(id)}
            >
              {copy[id]?.label}
            </button>
          ))}
        </div>
        <button type="button" className={classes.replay} onClick={replay} aria-disabled={playing}>
          <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
          {t('interfaceLab.replay')}
        </button>
        <span
          className={classes.playback}
          data-on={playing ? 'true' : 'false'}
          aria-hidden="true"
        />
      </div>

      <p className={classes.event}>{selected?.event}</p>
      <div
        key={runId}
        className={classes.bridge}
        data-playing={playing ? 'true' : 'false'}
        aria-hidden="true"
      >
        <span className={classes.stem} />
        <span className={classes.arm} />
        <span className={classes.arm} />
      </div>

      <div className={classes.comparison} data-scenario={scenario} data-phase={phase}>
        {[before, after].map((panel, index) => (
          <article key={index === 0 ? 'before' : 'after'} className={classes.panel}>
            <div className={classes.head}>
              <h3>{index === 0 ? t('interfaceLab.before') : t('interfaceLab.after')}</h3>
              <p className={classes.result}>{phase === 2 ? panel.title : ''}</p>
            </div>
            <div className={classes.evidence}>
              {panel.selectedMonth ? <p className={classes.month}>{panel.selectedMonth}</p> : null}
              {panel.pulses > 0 ? (
                <p className={classes.pulses}>
                  <span />
                  <span />
                </p>
              ) : null}
              {scenario === ScenarioIds.OFFLINE && phase === 1 ? (
                <span className={classes.break} />
              ) : null}
              {scenario === ScenarioIds.OFFLINE ? (
                <p className={panel.draftText ? classes.draft : classes.empty}>
                  {panel.draftText || panel.note}
                </p>
              ) : null}
              {panel.rows.map((row) => (
                <p key={`${row.text}-${row.detail}-${row.tone}`} className={classes[row.tone]}>
                  <span>{row.text}</span>
                  {row.detail ? <b>{row.detail}</b> : null}
                </p>
              ))}
              {panel.note && (scenario !== ScenarioIds.OFFLINE || panel.draftText) ? (
                <p className={classes.note}>{panel.note}</p>
              ) : null}
            </div>
            <p className={classes.consequence}>{phase === 2 ? panel.consequence : ''}</p>
          </article>
        ))}
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {liveMessage}
      </p>

      <details className={classes.details}>
        <summary>{t('interfaceLab.how')}</summary>
        <p>{selected?.explanation}</p>
      </details>

      {scenario === ScenarioIds.DUPLICATE && (
        <section className={classes.proof}>
          <h3>{t('interfaceLab.proofTitle')}</h3>
          <p>{t('interfaceLab.proofBody')}</p>
          <a href="https://github.com/renegatorator/Portfolio/blob/development/tests/contact-security/idempotency.test.ts">
            {t('interfaceLab.proofLink')}
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </a>
        </section>
      )}

      <div className={classes.next}>
        <p>{t('interfaceLab.nextPrompt')}</p>
        <Link
          href={{ pathname: Routes.CONTACT, query: { service: InquiryTopics.IMPLEMENTATION } }}
          locale={router.locale}
          className={classes.nextLink}
        >
          {t('interfaceLab.nextCta')}
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
};

export default InterfaceLab;
