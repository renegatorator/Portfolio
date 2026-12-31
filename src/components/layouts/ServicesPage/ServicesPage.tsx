import { faArrowRight, faChevronDown, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import StudioButton from '@/components/studio/StudioButton/StudioButton';
import StudioEyebrow from '@/components/studio/StudioEyebrow/StudioEyebrow';
import StudioTitle from '@/components/studio/StudioTitle/StudioTitle';
import ContactBand from '@/components/UI/ContactBand/ContactBand';
import InterfaceAssembly from '@/components/UI/InterfaceAssembly/InterfaceAssembly';
import ReviewSketch, { type ReviewSketchCopy } from '@/components/UI/ReviewSketch/ReviewSketch';
import { InquiryTopics } from '@/constants/inquiryTopics';
import { DEFAULT_LOCALE, Locale } from '@/constants/locales';
import { Routes } from '@/constants/routes';
import { buildLocalisedUrl, buildServiceSchema, personId } from '@/constants/seo';
import { SITE_URL } from '@/constants/site';

import classes from './ServicesPage.module.scss';

const examples = ['accessibility', 'performance', 'nextjs'] as const;
type Example = (typeof examples)[number];

const ServicesPage = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const locale = (router.locale || DEFAULT_LOCALE) as Locale;
  const [active, setActive] = useState<Example | null>('accessibility');
  const sketchCopy: ReviewSketchCopy = {
    emailLabel: t('services.sketch.emailLabel'),
    emailValue: t('services.sketch.emailValue'),
    vagueError: t('services.sketch.vagueError'),
    fieldError: t('services.sketch.fieldError'),
    submit: t('services.sketch.submit'),
    requestLabel: t('services.sketch.requestLabel'),
    slowLabel: t('services.sketch.slowLabel'),
    readyLabel: t('services.sketch.readyLabel'),
    currentLabel: t('services.sketch.currentLabel'),
    upgradedLabel: t('services.sketch.upgradedLabel'),
  };
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
  const schema = buildServiceSchema({
    pageUrl: buildLocalisedUrl(baseUrl, locale, Routes.SERVICES),
    providerId: personId(baseUrl),
    name: t('services.h1'),
    description: t('services.seo.description'),
  });

  return (
    <PageLayout route={Routes.SERVICES}>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </Head>
      <div className={classes.page}>
        <header className={classes.hero}>
          <div className={classes.heroCopy}>
            <StudioEyebrow>{t('nav.services')}</StudioEyebrow>
            <StudioTitle variant="statement">{t('services.h1')}</StudioTitle>
            <p className={classes.lead} data-enter="lead">
              {t('services.lead')}
            </p>
            <div className={classes.actions} data-enter="detail">
              <StudioButton
                href={`${Routes.CONTACT}?service=${InquiryTopics.TEAM}`}
                locale={locale}
                icon={faEnvelope}
              >
                {t('services.primaryCta')}
              </StudioButton>
              <StudioButton
                href="/#experience"
                locale={locale}
                variant="secondary"
                icon={faArrowRight}
              >
                {t('services.experience')}
              </StudioButton>
            </div>
          </div>
          <InterfaceAssembly />
        </header>

        <section id="collaboration" className={classes.story} aria-labelledby="collaboration-title">
          <h2 data-enter="section" id="collaboration-title">
            {t('services.ownership')}
          </h2>
          <div>
            <p>{t('services.context')}</p>
            <p>{t('services.practice')}</p>
          </div>
        </section>

        <section className={classes.decisions} id="decisions" aria-labelledby="decisions-title">
          <div>
            <h2 data-enter="section" id="decisions-title">
              {t('services.decisions')}
            </h2>
            <p>{t('services.intro')}</p>
          </div>
          <div className={classes.examples}>
            {examples.map((key, index) => {
              const expanded = active === key;
              const panel = `example-${key}`;
              return (
                <div key={key} className={classes.example}>
                  <h3>
                    <button
                      id={panel + '-title'}
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panel}
                      onClick={() => setActive(expanded ? null : key)}
                    >
                      <span aria-hidden="true">0{index + 1}</span>
                      {t(`services.examples.${key}.title`)}
                      <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
                    </button>
                  </h3>
                  <div
                    id={panel}
                    role="region"
                    aria-labelledby={panel + '-title'}
                    inert={!expanded}
                    className={classes.answer}
                  >
                    <div className={classes.content}>
                      <p>{t(`services.examples.${key}.approach`)}</p>
                      <ReviewSketch kind={key} playing={expanded} copy={sketchCopy} />
                      <p>{t(`services.examples.${key}.check`)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <ContactBand />
      </div>
    </PageLayout>
  );
};
export default ServicesPage;
