import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useEffect, useRef, useState } from 'react';
import { FieldErrors, useForm } from 'react-hook-form';

import { ApiRoutes } from '@/constants/apiRoutes';
import { inquiryTopicShowsWebsite, readInquiryTopic } from '@/constants/inquiryTopics';
import { ApiResult } from '@/types/api';
import { parseJsonResponse } from '@/utils/api';
import {
  applyExplicitContactTopic,
  buildContactFieldErrorAlert,
  type ContactFormDraft,
  emptyContactForm,
  restoreContactForm,
} from '@/utils/contactFormState';
import { resolveContactLocale } from '@/utils/contactRequest';

export type ContactFormData = ContactFormDraft;

const emptyForm = emptyContactForm();

let contactDraft: ContactFormData | null = null;

interface UseContactFormOptions {
  getCaptchaToken: () => Promise<string | null>;
  clearCaptchaError: () => void;
}

export const useContactForm = ({ getCaptchaToken, clearCaptchaError }: UseContactFormOptions) => {
  const { i18n, t } = useTranslation();
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [fieldErrorAlert, setFieldErrorAlert] = useState<string | null>(null);
  const succeededRef = useRef(false);
  const appliedRouteRef = useRef(false);
  const appliedQueryRef = useRef<string | null>(null);

  const { register, handleSubmit, reset, setFocus, setValue, watch, getValues, formState } =
    useForm<ContactFormData>({
      defaultValues: emptyForm,
    });
  const { errors, isSubmitting } = formState;
  const topic = watch('topic');

  useEffect(() => {
    if (!inquiryTopicShowsWebsite(topic)) {
      if (getValues('website')) {
        setValue('website', '');
      }
    }
  }, [getValues, setValue, topic]);

  useEffect(() => {
    if (!router.isReady || !appliedRouteRef.current) {
      return;
    }

    const current = readInquiryTopic(router.query.service) ?? '';
    const next = topic || '';
    if (current === next) {
      return;
    }

    const query = { ...router.query };
    delete query.service;
    if (next) {
      query.service = next;
    }

    const hash = window.location.hash.replace(/^#/, '');
    void router.replace({ pathname: router.pathname, query, hash }, undefined, {
      shallow: true,
      scroll: false,
    });
  }, [router, topic]);

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const queryTopic = readInquiryTopic(router.query.service);
    const queryKey = queryTopic ?? '';

    if (!appliedRouteRef.current) {
      appliedRouteRef.current = true;
      appliedQueryRef.current = queryKey;

      if (contactDraft) {
        const draft = contactDraft;
        contactDraft = null;
        reset(restoreContactForm(draft, router.query.service));
        return;
      }

      if (queryTopic) {
        setValue('topic', queryTopic);
      }
      return;
    }

    if (appliedQueryRef.current === queryKey) {
      return;
    }

    appliedQueryRef.current = queryKey;

    if (!queryTopic || queryTopic === getValues('topic')) {
      return;
    }

    reset(applyExplicitContactTopic(getValues(), router.query.service));
  }, [getValues, reset, router.isReady, router.query.service, setValue]);

  useEffect(() => {
    return () => {
      if (!succeededRef.current) {
        contactDraft = getValues();
      }
    };
  }, [getValues]);

  const startNewDraft = () => {
    succeededRef.current = false;
    setSubmitSuccess(false);
  };

  const onInvalid = (formErrors: FieldErrors<ContactFormData>) => {
    startNewDraft();
    setSubmitError(null);
    const parts: string[] = [];

    if (formErrors.name) {
      parts.push(t('contact.validation.nameRequired'));
    }
    if (formErrors.email?.type === 'required') {
      parts.push(t('contact.validation.emailRequired'));
    } else if (formErrors.email) {
      parts.push(t('contact.validation.emailInvalid'));
    }
    if (formErrors.website) {
      parts.push(t('contact.validation.websiteInvalid'));
    }
    if (formErrors.message) {
      parts.push(t('contact.validation.messageRequired'));
    }

    setFieldErrorAlert(buildContactFieldErrorAlert(parts));

    if (formErrors.name) {
      setFocus('name');
    } else if (formErrors.email) {
      setFocus('email');
    } else if (formErrors.website) {
      setFocus('website');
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

    const selectedTopic = data.topic || undefined;
    const website =
      selectedTopic && inquiryTopicShowsWebsite(selectedTopic) && data.website.trim()
        ? data.website.trim()
        : undefined;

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
          ...(selectedTopic ? { topic: selectedTopic } : {}),
          ...(website ? { website } : {}),
        }),
      });

      const result = await parseJsonResponse<ApiResult & { code?: string }>(response);

      if (!response.ok || !result?.success) {
        setSubmitError(
          result?.code === 'rate-limited' ? t('contact.rateLimitError') : t('contact.sendError'),
        );
        return;
      }

      succeededRef.current = true;
      contactDraft = null;
      reset(emptyForm);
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
    startNewDraft,
    submitError,
    submitSuccess,
    topic,
  };
};
