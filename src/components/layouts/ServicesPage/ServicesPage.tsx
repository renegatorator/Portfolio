import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faCalendarCheck,
  faCode,
  faCodePullRequest,
  faGaugeHigh,
  faMagnifyingGlass,
  faUniversalAccess,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button } from '@mui/material';
import Head from 'next/head';
import Link from 'next/link';
import { Trans, useTranslation } from 'next-i18next';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import { DEFAULT_LOCALE, Locale } from '@/constants/locales';
import { EmailAddresses, reneKrajnc } from '@/constants/rene';
import { legalNoticePath, Routes } from '@/constants/routes';
import { buildLocalisedUrl, buildProfessionalServiceSchema } from '@/constants/seo';
import {
  formatProvisionalDollar,
  provisionalDollarPrices,
  serviceListPricesEur,
} from '@/constants/servicePrices';
import { SITE_URL } from '@/constants/site';
import { getTranslationArray } from '@/utils/translations';

import classes from './ServicesPage.module.scss';

type OfferCopy = {
  name: string;
  price: string;
  body: string;
  provides?: string;
};

type StepCopy = {
  title: string;
  body: string;
};

type FaqCopy = {
  question: string;
  answer: string;
};

// TODO: Case-study links stay hidden until an open-source audit with before-and-after findings exists.
// TODO: Do not publish a Lighthouse accessibility claim until it is measured and re-verified.
// TODO: Availability and start dates stay hidden until Rene confirms them.
// TODO: The accountant confirmation note stays hidden. Published VAT text is the net-price rule only.
// TODO: Payment methods stay hidden until Rene confirms them.
// TODO: The optional free recorded note stays hidden.

const leadIcons = [faUniversalAccess, faGaugeHigh, faCode];
const ongoingIcons = [faCodePullRequest, faCalendarCheck];

const splitPrice = (value: string) => {
  const separator = ' · ';
  const index = value.indexOf(separator);

  if (index === -1) {
    return { amount: value, detail: '' };
  }

  return {
    amount: value.slice(0, index),
    detail: value.slice(index + separator.length),
  };
};

const Price = ({ value }: { value: string }) => {
  const { amount, detail } = splitPrice(value);

  return (
    <p className={classes.price}>
      <span className={classes.amount}>{amount}</span>
      {detail ? <span className={classes.priceDetail}>{detail}</span> : null}
    </p>
  );
};

const OfferIcon = ({ icon }: { icon: IconDefinition }) => (
  <span className={classes.icon} aria-hidden="true">
    <FontAwesomeIcon icon={icon} />
  </span>
);

const ServicesPage = () => {
  const { i18n, t } = useTranslation();
  const locale = (i18n.resolvedLanguage || i18n.language || DEFAULT_LOCALE) as Locale;
  const dollars = {
    accessibilityBundle: formatProvisionalDollar(
      locale,
      provisionalDollarPrices.accessibilityBundle,
    ),
    coreWebVitalsBundle: formatProvisionalDollar(
      locale,
      provisionalDollarPrices.coreWebVitalsBundle,
    ),
    nextMigrationFrom: formatProvisionalDollar(locale, provisionalDollarPrices.nextMigrationFrom),
  };
  const keywords = getTranslationArray<string>(t('services.keywords', { returnObjects: true }));
  const leads = getTranslationArray<OfferCopy>(t('services.leads', { returnObjects: true })).map(
    (offer) => ({
      ...offer,
      body: offer.body.replace('{{nextMigrationFrom}}', dollars.nextMigrationFrom),
    }),
  );
  const ongoing = getTranslationArray<OfferCopy>(t('services.ongoing', { returnObjects: true }));
  const addons = getTranslationArray<string>(t('services.addons', { returnObjects: true }));
  const steps = getTranslationArray<StepCopy>(t('services.process', { returnObjects: true }));
  const faqs = getTranslationArray<FaqCopy>(t('services.faq', { returnObjects: true }));
  const inline = {
    homeLink: <Link href={Routes.LANDING_PAGE} className={classes.inlineLink} />,
    termsLink: <Link href={Routes.TERMS} className={classes.inlineLink} />,
    legalLink: <Link href={legalNoticePath(locale)} className={classes.inlineLink} />,
  };
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
  const pageUrl = buildLocalisedUrl(baseUrl, locale, Routes.SERVICES);
  const schema = buildProfessionalServiceSchema({
    pageUrl,
    name: `${reneKrajnc} s.p.`,
    description: t('services.seo.description'),
    email: EmailAddresses.INFO,
    offers: [
      { name: t('services.schema.healthCheck'), price: serviceListPricesEur.healthCheck },
      {
        name: t('services.schema.accessibilityAudit'),
        price: serviceListPricesEur.accessibilityAudit,
      },
      {
        name: t('services.schema.coreWebVitalsAudit'),
        price: serviceListPricesEur.coreWebVitalsAudit,
      },
      { name: t('services.schema.nextJsAssessment'), price: serviceListPricesEur.nextJsAssessment },
      { name: t('services.schema.fixSprint'), price: serviceListPricesEur.fixSprint },
      { name: t('services.schema.careMonthly'), price: serviceListPricesEur.careMonthly },
      {
        name: t('services.schema.accessibilityBundle'),
        price: serviceListPricesEur.accessibilityBundle,
      },
      {
        name: t('services.schema.coreWebVitalsBundle'),
        price: serviceListPricesEur.coreWebVitalsBundle,
      },
    ],
  });

  return (
    <PageLayout route={Routes.SERVICES}>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </Head>
      <div className={classes.shell}>
        <header className={classes.header}>
          <h1 className={classes.title}>{t('services.h1')}</h1>
          {keywords.length > 0 ? (
            <ul className={classes.keywords}>
              {keywords.map((keyword) => (
                <li key={keyword}>{keyword}</li>
              ))}
            </ul>
          ) : null}
          <p className={classes.intro}>{t('services.intro')}</p>
          <p className={classes.note}>{t('services.priceNote')}</p>
          <div className={classes.actions}>
            <Button component={Link} href={Routes.CONTACT} variant="contained">
              {t('services.book')}
            </Button>
            <Button component="a" href="#packages" variant="outlined">
              {t('services.seePackages')}
            </Button>
          </div>
        </header>

        <section className={classes.section} aria-labelledby="services-health">
          <article className={classes.featured}>
            <div className={classes.offerHead}>
              <OfferIcon icon={faMagnifyingGlass} />
              <div className={classes.offerCopy}>
                <h2 id="services-health" className={classes.sectionTitle}>
                  {t('services.health.title')}
                </h2>
                <Price value={t('services.health.price')} />
              </div>
            </div>
            <p className={classes.body}>{t('services.health.body')}</p>
            <p className={classes.provides}>{t('services.health.provides')}</p>
          </article>
        </section>

        <section className={classes.section} id="packages" aria-labelledby="services-leads">
          <h2 id="services-leads" className={classes.sectionTitle}>
            {t('services.leadTitle')}
          </h2>
          <div className={classes.offers}>
            {leads.map((offer, index) => (
              <article key={offer.name} className={classes.offer}>
                <div className={classes.offerHead}>
                  {leadIcons[index] ? <OfferIcon icon={leadIcons[index]} /> : null}
                  <div className={classes.offerCopy}>
                    <h3>{offer.name}</h3>
                    <Price value={offer.price} />
                  </div>
                </div>
                <p className={classes.body}>{offer.body}</p>
                {offer.provides ? <p className={classes.provides}>{offer.provides}</p> : null}
              </article>
            ))}
          </div>
        </section>

        <section className={classes.section} aria-labelledby="services-ongoing">
          <h2 id="services-ongoing" className={classes.sectionTitle}>
            {t('services.ongoingTitle')}
          </h2>
          <div className={`${classes.offers} ${classes.pair}`}>
            {ongoing.map((offer, index) => (
              <article key={offer.name} className={classes.offer}>
                <div className={classes.offerHead}>
                  {ongoingIcons[index] ? <OfferIcon icon={ongoingIcons[index]} /> : null}
                  <div className={classes.offerCopy}>
                    <h3>{offer.name}</h3>
                    <Price value={offer.price} />
                  </div>
                </div>
                <p className={classes.body}>{offer.body}</p>
              </article>
            ))}
          </div>
          <p className={classes.bundle}>{t('services.bundles', dollars)}</p>
          <h3 className={classes.subheading}>{t('services.addonsTitle')}</h3>
          <ul className={classes.addons}>
            {addons.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className={classes.section} aria-labelledby="services-process">
          <h2 id="services-process" className={classes.sectionTitle}>
            {t('services.processTitle')}
          </h2>
          <ol className={classes.steps}>
            {steps.map((step, index) => (
              <li key={step.title} className={classes.step}>
                <span className={classes.stepIndex} aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={classes.section} aria-labelledby="services-proof">
          <h2 id="services-proof" className={classes.sectionTitle}>
            {t('services.proofTitle')}
          </h2>
          <div className={classes.proof}>
            <p>
              <Trans i18nKey="services.proofYears" components={inline} />
            </p>
            <p>{t('services.proofNoLogos')}</p>
          </div>
        </section>

        <section className={classes.section} aria-labelledby="services-faq">
          <h2 id="services-faq" className={classes.sectionTitle}>
            {t('services.faqTitle')}
          </h2>
          <div className={classes.faq}>
            {faqs.map((item, index) => (
              <details key={item.question} className={classes.faqItem}>
                <summary className={classes.question}>{item.question}</summary>
                <p className={classes.answer}>
                  <Trans i18nKey={`services.faq.${index}.answer`} components={inline} />
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className={classes.cta} aria-labelledby="services-cta">
          <h2 id="services-cta" className={classes.sectionTitle}>
            {t('services.ctaTitle')}
          </h2>
          <p>{t('services.ctaBody')}</p>
          <p>
            <Link href={Routes.CONTACT} className={classes.inlineLink}>
              {t('services.ctaWrite')}
            </Link>{' '}
            {t('services.ctaOrEmail')}{' '}
            <a className={classes.inlineLink} href={`mailto:${EmailAddresses.INFO}`}>
              {EmailAddresses.INFO}
            </a>
            .
          </p>
        </section>
      </div>
    </PageLayout>
  );
};

export default ServicesPage;
