import { useRef, useState } from 'react';

import { ApiRoutes } from '@/constants/apiRoutes';
import { RecaptchaAction } from '@/constants/recaptcha';
import { SiteKeyResponse } from '@/types/api';
import { parseJsonResponse } from '@/utils/api';

interface UseRecaptchaV3Options {
  action: RecaptchaAction;
}

type CaptchaErrorType = 'load' | 'verify' | null;

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

const waitForGreCaptcha = async (timeoutMs = 8000): Promise<boolean> => {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    if (window.grecaptcha) {
      return true;
    }
    await new Promise((resolve) => {
      window.setTimeout(resolve, 100);
    });
  }

  return Boolean(window.grecaptcha);
};

export const useRecaptchaV3 = ({ action }: UseRecaptchaV3Options) => {
  const [captchaErrorType, setCaptchaErrorType] = useState<CaptchaErrorType>(null);
  const [siteKey, setSiteKey] = useState<string | null>(null);
  const [captchaReady, setCaptchaReady] = useState(false);
  const siteKeyRequest = useRef<Promise<string | null> | null>(null);

  const loadSiteKey = (): Promise<string | null> => {
    if (!siteKeyRequest.current) {
      siteKeyRequest.current = (async () => {
        try {
          const response = await fetch(ApiRoutes.RECAPTCHA_SITE_KEY);
          if (!response.ok) {
            throw new Error('Failed to load reCAPTCHA site key');
          }

          const data = await parseJsonResponse<SiteKeyResponse>(response);
          if (!data?.siteKey) {
            throw new Error('Missing reCAPTCHA site key');
          }

          setSiteKey(data.siteKey);
          if (window.grecaptcha) {
            setCaptchaReady(true);
          }
          setCaptchaErrorType(null);
          return data.siteKey;
        } catch {
          siteKeyRequest.current = null;
          setCaptchaErrorType('load');
          return null;
        }
      })();
    }

    return siteKeyRequest.current;
  };

  const activate = () => {
    void loadSiteKey();
  };

  const handleScriptLoad = () => {
    setCaptchaReady(true);
    setCaptchaErrorType(null);
  };

  const handleScriptError = () => {
    setCaptchaReady(false);
    setCaptchaErrorType('load');
  };

  const clearCaptchaError = () => {
    setCaptchaErrorType(null);
  };

  const getCaptchaToken = async (): Promise<string | null> => {
    const key = await loadSiteKey();
    if (!key) {
      setCaptchaErrorType('load');
      return null;
    }

    const ready = await waitForGreCaptcha();
    if (!ready || !window.grecaptcha) {
      setCaptchaErrorType('load');
      return null;
    }

    try {
      await new Promise<void>((resolve) => {
        window.grecaptcha?.ready(resolve);
      });

      const token = await window.grecaptcha.execute(key, { action });
      if (!token) {
        setCaptchaErrorType('verify');
        return null;
      }

      setCaptchaErrorType(null);
      return token;
    } catch {
      setCaptchaErrorType('verify');
      return null;
    }
  };

  return {
    activate,
    captchaErrorType,
    captchaReady,
    siteKey,
    handleScriptLoad,
    handleScriptError,
    clearCaptchaError,
    getCaptchaToken,
  };
};
