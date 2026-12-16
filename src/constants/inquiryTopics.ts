export const InquiryTopics = {
  GENERAL: 'general',
  HEALTH_CHECK: 'health-check',
  ACCESSIBILITY: 'accessibility',
  PERFORMANCE: 'performance',
  NEXTJS: 'nextjs',
  IMPLEMENTATION: 'implementation',
  MONTHLY_SUPPORT: 'monthly-support',
  TEAM: 'team',
  OTHER: 'other',
} as const;

export type InquiryTopicId = (typeof InquiryTopics)[keyof typeof InquiryTopics];

export const InquiryTopicIds = [
  InquiryTopics.GENERAL,
  InquiryTopics.HEALTH_CHECK,
  InquiryTopics.ACCESSIBILITY,
  InquiryTopics.PERFORMANCE,
  InquiryTopics.NEXTJS,
  InquiryTopics.IMPLEMENTATION,
  InquiryTopics.MONTHLY_SUPPORT,
  InquiryTopics.TEAM,
  InquiryTopics.OTHER,
] as const;

const websiteTopics = new Set<InquiryTopicId>([
  InquiryTopics.HEALTH_CHECK,
  InquiryTopics.ACCESSIBILITY,
  InquiryTopics.PERFORMANCE,
  InquiryTopics.NEXTJS,
  InquiryTopics.IMPLEMENTATION,
]);

export const inquiryTopicShowsWebsite = (topic: InquiryTopicId | ''): boolean =>
  topic !== '' && websiteTopics.has(topic);

export const readInquiryTopic = (value: unknown): InquiryTopicId | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return InquiryTopicIds.find((topic) => topic === normalized) ?? null;
};

/** Fixed English labels for the owner email subject. Never built from free text. */
export const inquirySubjectLabels: Record<InquiryTopicId, string> = {
  [InquiryTopics.GENERAL]: 'General inquiry',
  [InquiryTopics.HEALTH_CHECK]: 'Frontend Health Check',
  [InquiryTopics.ACCESSIBILITY]: 'Accessibility audit',
  [InquiryTopics.PERFORMANCE]: 'Performance audit',
  [InquiryTopics.NEXTJS]: 'Next.js upgrade assessment',
  [InquiryTopics.IMPLEMENTATION]: 'Implementation and fixes',
  [InquiryTopics.MONTHLY_SUPPORT]: 'Monthly frontend support',
  [InquiryTopics.TEAM]: 'Long-term collaboration',
  [InquiryTopics.OTHER]: 'Other',
};
