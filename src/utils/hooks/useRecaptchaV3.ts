import { useEffect, useState } from 'react';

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

export const useRecaptchaV3 = ({ action }: UseRecaptchaV3Options) => {
  const [captchaErrorType, setCaptchaErrorType] = useState<CaptchaErrorType>(null);
  const [siteKey, setSiteKey] = useState<string | null>(null);
  const [captchaReady, setCaptchaReady] = useState(false);

  useEffect(() => {
    const fetchSiteKey = async () => {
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
      } catch {
        setCaptchaErrorType('load');
      }
    };

    void fetchSiteKey();
  }, []);

  useEffect(() => {
    if (!siteKey) {
      return;
    }

    if (window.grecaptcha) {
      setCaptchaReady(true);
      setCaptchaErrorType(null);
    }
  }, [siteKey]);

  const handleScriptLoad = () => {
    setCaptchaReady(true);
  };

  const handleScriptError = () => {
    setCaptchaReady(false);
    setCaptchaErrorType('load');
  };

  const clearCaptchaError = () => {
    setCaptchaErrorType(null);
  };

  const getCaptchaToken = async (): Promise<string | null> => {
    if (!siteKey || !captchaReady || !window.grecaptcha) {
      setCaptchaErrorType('load');
      return null;
    }

    try {
      await new Promise<void>((resolve) => {
        window.grecaptcha?.ready(resolve);
      });

      const token = await window.grecaptcha.execute(siteKey, { action });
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
    captchaErrorType,
    captchaReady,
    siteKey,
    handleScriptLoad,
    handleScriptError,
    clearCaptchaError,
    getCaptchaToken,
  };
};
