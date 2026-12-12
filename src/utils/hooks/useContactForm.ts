import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { FieldErrors, useForm } from 'react-hook-form';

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
  const [fieldErrorAlert, setFieldErrorAlert] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>();

  const onInvalid = (formErrors: FieldErrors<ContactFormData>) => {
    const parts: string[] = [];

    if (formErrors.name) {
      parts.push(t('contact.validation.nameRequired'));
    }
    if (formErrors.email?.type === 'required') {
      parts.push(t('contact.validation.emailRequired'));
    } else if (formErrors.email) {
      parts.push(t('contact.validation.emailInvalid'));
    }
    if (formErrors.message) {
      parts.push(t('contact.validation.messageRequired'));
    }

    const text = parts.join('. ');
    setFieldErrorAlert((current) => (current === text ? `${text}.` : text));

    if (formErrors.name) {
      setFocus('name');
    } else if (formErrors.email) {
      setFocus('email');
    } else if (formErrors.message) {
      setFocus('message');
    }
  };

  const onSubmit = async (data: ContactFormData) => {
    setFieldErrorAlert(null);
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
    fieldErrorAlert,
    handleSubmit,
    isSubmitting,
    onInvalid,
    onSubmit,
    register,
    submitError,
    submitSuccess,
  };
};
