import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Alert, Link } from '@mui/material';
import classNames from 'classnames';
import Script from 'next/script';
import { Trans, useTranslation } from 'next-i18next';

import { isSingleContactEmail } from '@/constants/formRules';
import { conversationTopics, inquiryTopicShowsWebsite } from '@/constants/inquiryTopics';
import { RecaptchaActions } from '@/constants/recaptcha';
import { EmailAddresses } from '@/constants/rene';
import { isAllowedWebsiteUrl } from '@/utils/contactRequest';
import { useContactForm } from '@/utils/hooks/useContactForm';
import { useRecaptchaV3 } from '@/utils/hooks/useRecaptchaV3';

import classes from './ContactForm.module.scss';

interface ContactFormProps {
  title?: string;
  className?: string;
}

const ContactForm = ({ title, className }: ContactFormProps) => {
  const { t } = useTranslation();
  const {
    activate,
    captchaErrorType,
    clearCaptchaError,
    handleScriptError,
    handleScriptLoad,
    siteKey,
    getCaptchaToken,
  } = useRecaptchaV3({
    action: RecaptchaActions.CONTACT_FORM_SUBMIT,
  });

  const {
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
  } = useContactForm({
    getCaptchaToken,
    clearCaptchaError,
  });

  const topics =
    topic && !conversationTopics.includes(topic)
      ? [...conversationTopics, topic]
      : conversationTopics;
  const showWebsite = inquiryTopicShowsWebsite(topic);
  const helperKey = topic ? `contact.helpers.${topic}` : 'contact.helpers.general';

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      onFocusCapture={activate}
      onChange={() => {
        if (submitSuccess) startNewDraft();
        activate();
      }}
      className={classNames(classes.form, className)}
      noValidate
    >
      {siteKey && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${siteKey}`}
          strategy="lazyOnload"
          onLoad={handleScriptLoad}
          onReady={handleScriptLoad}
          onError={handleScriptError}
        />
      )}

      {!!title && <h2 className={classes.formTitle}>{title}</h2>}

      <p className={classes.liveRegion} role="alert">
        {fieldErrorAlert}
      </p>

      <div className={classes.field}>
        <label htmlFor="contact-name">{t('contact.name')}</label>
        <input
          id="contact-name"
          type="text"
          autoComplete="name"
          placeholder={t('contact.namePlaceholder')}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'contact-name-error' : undefined}
          {...register('name', { required: true })}
        />
        {errors.name ? (
          <p id="contact-name-error" className={classes.error}>
            {t('contact.validation.nameRequired')}
          </p>
        ) : null}
      </div>

      <div className={classes.field}>
        <label htmlFor="contact-email">{t('contact.email')}</label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          placeholder={t('contact.emailPlaceholder')}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'contact-email-error' : undefined}
          {...register('email', {
            required: true,
            validate: (value) => isSingleContactEmail(value.trim()),
          })}
        />
        {errors.email ? (
          <p id="contact-email-error" className={classes.error}>
            {errors.email.type === 'required'
              ? t('contact.validation.emailRequired')
              : t('contact.validation.emailInvalid')}
          </p>
        ) : null}
      </div>

      <div className={classes.field}>
        <label htmlFor="contact-topic">{t('contact.topicLabel')}</label>
        <select id="contact-topic" value={topic ?? ''} {...register('topic')}>
          <option value="">{t('contact.topicPlaceholder')}</option>
          {topics.map((id) => (
            <option key={id} value={id}>
              {t(`contact.topics.${id}`)}
            </option>
          ))}
        </select>
      </div>

      {showWebsite ? (
        <div className={classes.field}>
          <label htmlFor="contact-website">{t('contact.website')}</label>
          <input
            id="contact-website"
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder={t('contact.websitePlaceholder')}
            aria-invalid={errors.website ? true : undefined}
            aria-describedby={
              errors.website ? 'contact-website-hint contact-website-error' : 'contact-website-hint'
            }
            {...register('website', {
              validate: (value) => value.trim() === '' || isAllowedWebsiteUrl(value.trim()),
            })}
          />
          <p id="contact-website-hint" className={classes.hint}>
            {t('contact.websiteHint')}
          </p>
          {errors.website ? (
            <p id="contact-website-error" className={classes.error}>
              {t('contact.validation.websiteInvalid')}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className={classes.field}>
        <label htmlFor="contact-message">{t('contact.message')}</label>
        <textarea
          id="contact-message"
          rows={6}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={
            errors.message ? 'contact-message-hint contact-message-error' : 'contact-message-hint'
          }
          {...register('message', { required: true })}
        />
        <p id="contact-message-hint" className={classes.hint}>
          {t(helperKey)}
        </p>
        {errors.message ? (
          <p id="contact-message-error" className={classes.error}>
            {t('contact.validation.messageRequired')}
          </p>
        ) : null}
      </div>

      {!!captchaErrorType && (
        <p className={classes.error} role="alert">
          {captchaErrorType === 'load'
            ? t('contact.captchaLoadError')
            : t('contact.captchaVerifyError')}
        </p>
      )}

      {!!submitError && (
        <Alert severity="error" variant="outlined" role="alert">
          {submitError}{' '}
          <a className="text-link" href={`mailto:${EmailAddresses.INFO}`}>
            {EmailAddresses.INFO}
          </a>
        </Alert>
      )}

      {submitSuccess && (
        <p className={classes.success} role="status">
          {t('contact.sendSuccess')}
        </p>
      )}

      <button
        type="submit"
        className={classes.submit}
        disabled={isSubmitting}
        data-sent={submitSuccess}
      >
        <FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" />
        {isSubmitting ? t('contact.sending') : t('contact.send')}
      </button>

      <p className={classes.notice}>
        <Trans
          i18nKey="contact.recaptchaNotice"
          components={{
            privacyLink: (
              <Link
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              />
            ),
            tosLink: (
              <Link
                href="https://policies.google.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              />
            ),
          }}
        />
      </p>
    </form>
  );
};

export default ContactForm;
