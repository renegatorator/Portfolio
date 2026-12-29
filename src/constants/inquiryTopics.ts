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

// Preserve old inbound topic IDs, but lead new conversations with the product and team.
export const conversationTopics: readonly InquiryTopicId[] = [
  InquiryTopics.TEAM,
  InquiryTopics.IMPLEMENTATION,
  InquiryTopics.NEXTJS,
  InquiryTopics.OTHER,
];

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
  [InquiryTopics.HEALTH_CHECK]: 'Frontend architecture',
  [InquiryTopics.ACCESSIBILITY]: 'Accessibility',
  [InquiryTopics.PERFORMANCE]: 'Application performance',
  [InquiryTopics.NEXTJS]: 'React and Next.js modernization',
  [InquiryTopics.IMPLEMENTATION]: 'Product development',
  [InquiryTopics.MONTHLY_SUPPORT]: 'Ongoing engineering support',
  [InquiryTopics.TEAM]: 'Long-term collaboration',
  [InquiryTopics.OTHER]: 'Other',
};
