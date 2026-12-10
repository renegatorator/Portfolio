import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ApiRoutes } from '@/constants/apiRoutes';
import { ApiResult } from '@/types/api';
import { parseJsonResponse } from '@/utils/api';
import { resolveContactLocale } from '@/utils/contactRequest';

export interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

interface UseContactFormOptions {
  getCaptchaToken: () => Promise<string | null>;
  clearCaptchaError: () => void;
}

export const useContactForm = ({ getCaptchaToken, clearCaptchaError }: UseContactFormOptions) => {
  const { i18n, t } = useTranslation();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setSubmitError(null);
    setSubmitSuccess(false);

    const captchaToken = await getCaptchaToken();
    if (!captchaToken) {
      return;
    }

    try {
      const response = await fetch(ApiRoutes.CONTACT_SEND, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: data.message,
          locale: resolveContactLocale(i18n.resolvedLanguage || i18n.language),
          captchaToken,
        }),
      });

      const result = await parseJsonResponse<ApiResult & { code?: string }>(response);

      if (!response.ok || !result?.success) {
        setSubmitError(
          result?.code === 'rate-limited' ? t('contact.rateLimitError') : t('contact.sendError'),
        );
        return;
      }

      reset();
      clearCaptchaError();
      setSubmitSuccess(true);
    } catch {
      setSubmitError(t('contact.sendError'));
    }
  };

  return {
    errors,
    handleSubmit,
    isSubmitting,
    onSubmit,
    register,
    submitError,
    submitSuccess,
  };
};
