import { faCheck, faCopy, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';

import classes from './CopyEmailAddress.module.scss';

type CopyState = 'idle' | 'copied' | 'failed';

type CopyEmailAddressProps = {
  address: string;
  className?: string;
  compact?: boolean;
};

const CopyEmailAddress = ({ address, className, compact = false }: CopyEmailAddressProps) => {
  const { t } = useTranslation();
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state === 'idle') {
      return;
    }

    const timer = window.setTimeout(() => setState('idle'), 2400);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copyAddress = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('clipboard-unavailable');
      }

      await navigator.clipboard.writeText(address);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  const status =
    state === 'copied'
      ? t('contact.emailCopied')
      : state === 'failed'
        ? t('contact.emailCopyFailed')
        : '';

  return (
    <span className={classNames(classes.row, compact && classes.compact, className)}>
      <a className={`text-link ${classes.address}`} href={`mailto:${address}`}>
        <FontAwesomeIcon icon={faEnvelope} className={classes.mailIcon} aria-hidden="true" />
        {address}
      </a>
      <button
        type="button"
        className={classes.copy}
        onClick={copyAddress}
        aria-label={t('contact.copyEmail')}
      >
        <span className={classes.glyph} aria-hidden="true">
          <FontAwesomeIcon
            icon={faCopy}
            className={state === 'copied' ? classes.glyphHidden : undefined}
          />
          <FontAwesomeIcon
            icon={faCheck}
            className={state === 'copied' ? undefined : classes.glyphHidden}
          />
        </span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {status}
      </span>
    </span>
  );
};

export default CopyEmailAddress;
