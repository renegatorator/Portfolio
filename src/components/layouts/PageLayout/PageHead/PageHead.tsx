import Head from 'next/head';
import { useTranslation } from 'next-i18next';

import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from '@/constants/locales';
import { EmailAddresses, reneKrajnc } from '@/constants/rene';
import { Route, Routes } from '@/constants/routes';
import {
  buildLocalisedUrl,
  buildProfilePageSchema,
  buildWebsiteSchema,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_TYPE,
  OG_IMAGE_WIDTH,
  OG_LOCALE,
  personId,
  PROFILE_IMAGE_PATH,
  SITE_NAME,
  siteHomeUrl,
} from '@/constants/seo';
import { SITE_URL } from '@/constants/site';
import { SOCIAL_PROFILE_URLS } from '@/constants/social';
import { useSeo } from '@/utils/hooks/useSeo';

interface PageHeadProps {
  route?: Route;
  documentTitle?: string;
  documentDescription?: string;
  unlisted?: boolean;
}

const PageHead = ({
  route,
  documentTitle,
  documentDescription,
  unlisted = false,
}: PageHeadProps) => {
  const { t, i18n } = useTranslation();
  const seo = useSeo(route || Routes.LANDING_PAGE);
  const title = documentTitle || seo.title;
  const description = documentDescription || seo.description;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
  const routePath = route || Routes.LANDING_PAGE;
  const currentLocale = (i18n.language as Locale) || DEFAULT_LOCALE;
  const pageUrl = buildLocalisedUrl(baseUrl, currentLocale, routePath);
  const homeUrl = siteHomeUrl(baseUrl);
  const imageUrl = `${baseUrl}${OG_IMAGE_PATH}`;
  const profileImageUrl = `${baseUrl}${PROFILE_IMAGE_PATH}`;
  const personNodeId = personId(baseUrl);
  const imageAlt = t('seo.imageAlt');
  const isHomePage = routePath === Routes.LANDING_PAGE;

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personNodeId,
    name: reneKrajnc,
    url: homeUrl,
    image: profileImageUrl,
    jobTitle: t('role'),
    email: `mailto:${EmailAddresses.INFO}`,
    sameAs: SOCIAL_PROFILE_URLS,
  };

  // Google reads WebSite.name from the domain home page (and locale home duplicates).
  const websiteSchema = isHomePage ? buildWebsiteSchema(baseUrl) : null;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="application-name" content={SITE_NAME} />
      {unlisted && <meta name="robots" content="noindex" />}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      {websiteSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      ) : null}
      {!unlisted && isHomePage && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildProfilePageSchema(pageUrl, personNodeId)),
          }}
        />
      )}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      {!unlisted && <meta property="og:url" content={pageUrl} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:locale" content={OG_LOCALE[currentLocale] ?? OG_LOCALE.en} />
      {SUPPORTED_LOCALES.filter((locale) => locale !== currentLocale).map((locale) => (
        <meta
          key={locale}
          property="og:locale:alternate"
          content={OG_LOCALE[locale] ?? OG_LOCALE.en}
        />
      ))}
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:secure_url" content={imageUrl} />
      <meta property="og:image:type" content={OG_IMAGE_TYPE} />
      <meta property="og:image:width" content={OG_IMAGE_WIDTH} />
      <meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
      <meta property="og:image:alt" content={imageAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {!unlisted &&
        SUPPORTED_LOCALES.map((locale) => (
          <link
            key={locale}
            rel="alternate"
            hrefLang={locale}
            href={buildLocalisedUrl(baseUrl, locale, routePath)}
          />
        ))}
      {!unlisted && <link rel="alternate" hrefLang="x-default" href={`${baseUrl}${routePath}`} />}

      {!unlisted && <link rel="canonical" href={pageUrl} />}
    </Head>
  );
};

export default PageHead;
