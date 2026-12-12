// reCAPTCHA v3 action minted by the contact form. The send route requires this exact value.
export const RecaptchaActions = {
  CONTACT_FORM_SUBMIT: 'contact_form_submit',
} as const;

export type RecaptchaAction = (typeof RecaptchaActions)[keyof typeof RecaptchaActions];
