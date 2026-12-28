import {
  type InquiryTopicId,
  inquiryTopicShowsWebsite,
  readInquiryTopic,
} from '@/constants/inquiryTopics';

export interface ContactFormDraft {
  name: string;
  email: string;
  topic: InquiryTopicId | '';
  website: string;
  message: string;
}

export const emptyContactForm = (): ContactFormDraft => ({
  name: '',
  email: '',
  topic: '',
  website: '',
  message: '',
});

export const restoreContactForm = (
  draft: ContactFormDraft | null,
  queryService: unknown,
): ContactFormDraft => {
  const explicitTopic = readInquiryTopic(queryService);
  const restored = draft ? { ...draft } : emptyContactForm();

  if (!explicitTopic) {
    return restored;
  }

  return {
    ...restored,
    topic: explicitTopic,
    website: inquiryTopicShowsWebsite(explicitTopic) ? restored.website : '',
  };
};

export const applyExplicitContactTopic = (
  current: ContactFormDraft,
  queryService: unknown,
): ContactFormDraft => restoreContactForm(current, queryService);

export const buildContactFieldErrorAlert = (messages: string[]): string =>
  messages
    .map((message) => message.trim())
    .filter(Boolean)
    .join(' ');
