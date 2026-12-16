import { Email, Message, Person } from '@mui/icons-material';
import { Alert, Box, Button, InputAdornment, Link, TextField, Typography } from '@mui/material';
import classNames from 'classnames';
import Script from 'next/script';
import { Trans, useTranslation } from 'next-i18next';

import { isSingleContactEmail } from '@/constants/formRules';
import { RecaptchaActions } from '@/constants/recaptcha';
import { useContactForm } from '@/utils/hooks/useContactForm';
import { useRecaptchaV3 } from '@/utils/hooks/useRecaptchaV3';

import classes from './ContactForm.module.scss';

interface ContactFormProps {
  title?: string;
  fullWidth?: boolean;
  className?: string;
}

const ContactForm = ({ title, fullWidth = false, className }: ContactFormProps) => {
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
    submitError,
    submitSuccess,
  } = useContactForm({
    getCaptchaToken,
    clearCaptchaError,
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      onFocusCapture={activate}
      onChange={activate}
      className={classNames(classes.container, className, { [classes.fullWidth]: fullWidth })}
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

      {!!title && (
        <Typography variant="h3" component="h2">
          {title}
        </Typography>
      )}
      {fieldErrorAlert && (
        <p className={classes.liveRegion} role="alert">
          {fieldErrorAlert}
        </p>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <TextField
          label={t('contact.name')}
          placeholder={t('contact.namePlaceholder')}
          fullWidth
          error={!!errors.name}
          helperText={errors.name ? t('contact.validation.nameRequired') : ''}
          slotProps={{
            input: {
              className: classes.input,
              startAdornment: (
                <InputAdornment position="start">
                  <Person aria-hidden="true" />
                </InputAdornment>
              ),
            },
          }}
          {...register('name', { required: true })}
        />

        <TextField
          label={t('contact.email')}
          type="email"
          placeholder={t('contact.emailPlaceholder')}
          fullWidth
          error={!!errors.email}
          helperText={
            errors.email?.type === 'required'
              ? t('contact.validation.emailRequired')
              : errors.email
                ? t('contact.validation.emailInvalid')
                : ''
          }
          slotProps={{
            input: {
              className: classes.input,
              startAdornment: (
                <InputAdornment position="start">
                  <Email aria-hidden="true" />
                </InputAdornment>
              ),
            },
          }}
          {...register('email', {
            required: true,
            validate: (value) => isSingleContactEmail(value.trim()),
          })}
        />

        <TextField
          label={t('contact.message')}
          placeholder={t('contact.messagePlaceholder')}
          multiline
          rows={4}
          fullWidth
          error={!!errors.message}
          helperText={errors.message ? t('contact.validation.messageRequired') : ''}
          slotProps={{
            input: {
              className: classes.textarea,
              startAdornment: (
                <InputAdornment position="start" className={classes.messageIcon}>
                  <Message aria-hidden="true" />
                </InputAdornment>
              ),
            },
          }}
          {...register('message', { required: true })}
        />

        {!!captchaErrorType && (
          <Typography color="error" variant="body2" role="alert">
            {captchaErrorType === 'load'
              ? t('contact.captchaLoadError')
              : t('contact.captchaVerifyError')}
          </Typography>
        )}

        {!!submitError && (
          <Alert severity="error" variant="outlined" role="alert">
            {submitError}
          </Alert>
        )}

        {submitSuccess && (
          <Alert severity="success" variant="outlined">
            {t('contact.sendSuccess')}
          </Alert>
        )}

        <Button
          type="submit"
          variant="contained"
          color="primary"
          className={classes.submit}
          disabled={isSubmitting}
        >
          {isSubmitting ? t('contact.sending') : t('contact.send')}
        </Button>

        <Typography variant="caption" color="text.secondary" textAlign="center">
          <Trans
            i18nKey="contact.recaptchaNotice"
            components={{
              privacyLink: (
                <Link
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ),
              tosLink: (
                <Link
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ),
            }}
          />
        </Typography>
      </Box>
    </form>
  );
};

export default ContactForm;
