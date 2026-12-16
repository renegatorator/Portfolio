import {
  faArrowDown,
  faArrowRight,
  faCheck,
  faGaugeHigh,
  faUniversalAccess,
} from '@fortawesome/free-solid-svg-icons';
import { faCode } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Trans, useTranslation } from 'next-i18next';
import { useEffect, useId, useState } from 'react';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import CopyEmailAddress from '@/components/UI/CopyEmailAddress/CopyEmailAddress';
import { type InquiryTopicId, InquiryTopics } from '@/constants/inquiryTopics';
import { DEFAULT_LOCALE, Locale } from '@/constants/locales';
import { EmailAddresses, reneKrajnc } from '@/constants/rene';
import { legalNoticePath, Routes } from '@/constants/routes';
import { buildLocalisedUrl, buildProfessionalServiceSchema } from '@/constants/seo';
import {
  type DisplayCurrency,
  formatListedPrice,
  serviceListPricesEur,
  serviceListPricesUsd,
  type ServicePriceKey,
} from '@/constants/servicePrices';
import { SITE_URL } from '@/constants/site';
import { getTranslationArray } from '@/utils/translations';

import classes from './ServicesPage.module.scss';

type StepCopy = { title: string; body: string };
type FaqCopy = { id: string; question: string; answer: string };

const auditIcons = {
  accessibility: faUniversalAccess,
  performance: faGaugeHigh,
  nextjs: faCode,
} as const;

const Money = ({ priceKey }: { priceKey: ServicePriceKey }) => {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || i18n.language || DEFAULT_LOCALE;
  const render = (currency: DisplayCurrency) =>
    formatListedPrice(
      locale,
      currency,
      currency === 'EUR' ? serviceListPricesEur[priceKey] : serviceListPricesUsd[priceKey],
    );

  return (
    <span className={classes.money}>
      <span className={classes.eur}>{render('EUR')}</span>
      <span className={classes.usd}>{render('USD')}</span>
    </span>
  );
};

const Inquire = ({ service, children }: { service: InquiryTopicId; children: string }) => {
  const router = useRouter();

  return (
    <Link
      href={{ pathname: Routes.CONTACT, query: { service } }}
      locale={router.locale}
      className={classes.inquire}
    >
      {children}
      <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
    </Link>
  );
};

const ServicesPage = () => {
  const { i18n, t } = useTranslation();
  const router = useRouter();
  const locale = (i18n.resolvedLanguage || i18n.language || DEFAULT_LOCALE) as Locale;
  const currencyName = useId();
  const [openFaqs, setOpenFaqs] = useState<string[]>(['choose']);
  const points = getTranslationArray<string>(t('services.health.points', { returnObjects: true }));
  const steps = getTranslationArray<StepCopy>(t('services.process', { returnObjects: true }));
  const faqs = getTranslationArray<FaqCopy>(t('services.faq', { returnObjects: true }));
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

  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.replace('#', '');
      if (id.startsWith('faq-')) {
        const faqId = id.slice(4);
        setOpenFaqs((current) => (current.includes(faqId) ? current : [...current, faqId]));
      }
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  const toggleFaq = (id: string) => {
    setOpenFaqs((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const audits = [
    {
      id: 'accessibility' as const,
      priceKey: 'accessibilityAudit' as const,
      service: InquiryTopics.ACCESSIBILITY,
    },
    {
      id: 'performance' as const,
      priceKey: 'coreWebVitalsAudit' as const,
      service: InquiryTopics.PERFORMANCE,
    },
    {
      id: 'nextjs' as const,
      priceKey: 'nextJsAssessment' as const,
      service: InquiryTopics.NEXTJS,
    },
  ];

  return (
    <PageLayout route={Routes.SERVICES}>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </Head>
      <div className={`${classes.page} ${classes.pricing}`}>
        <header className={classes.hero}>
          <div className={classes.heroCopy}>
            <p className={classes.eyebrow}>{t('services.eyebrow')}</p>
            <h1>
              <Trans
                i18nKey="services.h1"
                components={{ accent: <span className={classes.accent} /> }}
              />
            </h1>
            <p className={classes.lead}>{t('services.lead')}</p>
            <div className={classes.heroActions}>
              <a className={classes.primary} href="#packages">
                {t('services.primaryCta')}
                <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
              </a>
              <a className={classes.secondary} href="#collaboration">
                {t('services.secondaryCta')}
                <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
              </a>
            </div>
          </div>

          <figure className={classes.example}>
            <div className={classes.exampleHead}>
              <p className={classes.exampleBadge}>{t('services.example.kicker')}</p>
              <p className={classes.exampleMeta}>{t('services.example.meta')}</p>
            </div>
            <p className={classes.exampleTitle}>{t('services.example.title')}</p>
            <div className={classes.diagram} aria-hidden="true">
              <div className={classes.diagramNode}>
                <span className={classes.diagramLabel}>{t('services.example.fieldLabel')}</span>
                <span className={classes.diagramValue}>{t('services.example.fieldValue')}</span>
              </div>
              <span className={classes.diagramLink} />
              <p className={classes.diagramNote}>{t('services.example.error')}</p>
            </div>
            <div className={classes.resolution}>
              <p className={classes.fixTitle}>
                <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                {t('services.example.fixTitle')}
              </p>
              <p className={classes.fixBody}>{t('services.example.fixBody')}</p>
            </div>
            <figcaption className={classes.exampleCaption}>
              {t('services.example.caption')}
            </figcaption>
          </figure>
        </header>

        <section className={classes.section} id="packages" aria-labelledby="packages-title">
          <div className={classes.sectionHead}>
            <h2 id="packages-title">{t('services.packagesTitle')}</h2>
            <fieldset className={classes.currency}>
              <legend id={currencyName} className="visually-hidden">
                {t('services.currencyName')}
              </legend>
              <input
                id="currency-eur"
                className="visually-hidden"
                type="radio"
                name="display-currency"
                defaultChecked
              />
              <label htmlFor="currency-eur">EUR</label>
              <input
                id="currency-usd"
                className={`visually-hidden ${classes.currencyUsd}`}
                type="radio"
                name="display-currency"
              />
              <label htmlFor="currency-usd">USD</label>
            </fieldset>
          </div>

          <article className={classes.featured}>
            <div>
              <h3>{t('services.health.title')}</h3>
              <p>{t('services.health.audience')}</p>
              <ul>
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <div className={classes.featuredPrice}>
              <p className={classes.priceLabel}>{t('services.health.regularLabel')}</p>
              <p className={classes.priceLarge}>
                <Money priceKey="healthCheck" />
              </p>
              <p className={classes.introPrice}>
                {t('services.health.introLabel')} <Money priceKey="healthCheckIntro" />
              </p>
              <p className={classes.delivery}>{t('services.health.delivery')}</p>
              <Inquire service={InquiryTopics.HEALTH_CHECK}>{t('services.health.cta')}</Inquire>
            </div>
            <p className={classes.credit}>{t('services.health.credit')}</p>
            <details className={classes.scope}>
              <summary>{t('services.health.scopeTitle')}</summary>
              <div>
                <p>{t('services.health.scope')}</p>
                <p>{t('services.health.findings')}</p>
              </div>
            </details>
          </article>

          <div className={classes.auditGrid}>
            {audits.map((audit) => (
              <article key={audit.id} className={classes.audit}>
                <FontAwesomeIcon icon={auditIcons[audit.id]} aria-hidden="true" />
                <h3>{t(`services.audits.${audit.id}.title`)}</h3>
                <p>{t(`services.audits.${audit.id}.summary`)}</p>
                <p className={classes.auditPrice}>
                  <Money priceKey={audit.priceKey} />
                  <span>{t(`services.audits.${audit.id}.days`)}</span>
                </p>
                <details className={classes.scope}>
                  <summary>
                    {t('services.scopeLabel')}
                    <span className="visually-hidden">
                      {' '}
                      {t(`services.audits.${audit.id}.title`)}
                    </span>
                  </summary>
                  <div>
                    <p>{t(`services.audits.${audit.id}.scope`)}</p>
                    <p>{t(`services.audits.${audit.id}.inputs`)}</p>
                    {audit.id === 'nextjs' ? (
                      <p>
                        {t('services.audits.nextjs.migration')}{' '}
                        <Money priceKey="nextMigrationFrom" />.
                      </p>
                    ) : null}
                    <Inquire service={audit.service}>
                      {t(`services.audits.${audit.id}.cta`)}
                    </Inquire>
                  </div>
                </details>
              </article>
            ))}
          </div>
          <p className={classes.vat}>{t('services.vatNote')}</p>
        </section>

        <section
          className={classes.section}
          id="collaboration"
          aria-labelledby="collaboration-title"
        >
          <h2 id="collaboration-title">{t('services.collaboration.title')}</h2>
          <div className={classes.split}>
            <article className={classes.panel}>
              <h3>{t('services.collaboration.teamTitle')}</h3>
              <p>{t('services.collaboration.teamBody')}</p>
              <Inquire service={InquiryTopics.TEAM}>{t('services.collaboration.teamCta')}</Inquire>
            </article>
            <article className={classes.panel}>
              <h3>{t('services.collaboration.supportTitle')}</h3>
              <p>{t('services.collaboration.supportBody')}</p>
              <div className={classes.tier}>
                <span>{t('services.collaboration.hours12')}</span>
                <Money priceKey="careMonthly" />
              </div>
              <div className={classes.tier}>
                <span>{t('services.collaboration.hours24')}</span>
                <Money priceKey="careExtended" />
              </div>
              <p className={classes.note}>{t('services.collaboration.supportNote')}</p>
              <details className={classes.scope}>
                <summary>{t('services.collaboration.supportMore')}</summary>
                <p>{t('services.collaboration.supportDetail')}</p>
              </details>
              <Inquire service={InquiryTopics.MONTHLY_SUPPORT}>
                {t('services.collaboration.supportCta')}
              </Inquire>
            </article>
          </div>
        </section>

        <section className={classes.section} aria-labelledby="implementation-title">
          <h2 id="implementation-title">{t('services.implementation.title')}</h2>
          <article className={classes.sprint}>
            <div>
              <h3>{t('services.implementation.blockTitle')}</h3>
              <p>{t('services.implementation.blockBody')}</p>
            </div>
            <div className={classes.sprintPrice}>
              <p className={classes.priceLarge}>
                <Money priceKey="fixSprint" />
              </p>
              <Inquire service={InquiryTopics.IMPLEMENTATION}>
                {t('services.implementation.blockCta')}
              </Inquire>
            </div>
          </article>

          <div className={classes.bundleBlock} id="bundles">
            <h3>{t('services.implementation.bundleTitle')}</h3>
            <div className={classes.bundleList}>
              <p>
                <span>{t('services.implementation.bundleA11y')}</span>
                <Money priceKey="accessibilityBundle" />
              </p>
              <p>
                <span>{t('services.implementation.bundlePerf')}</span>
                <Money priceKey="coreWebVitalsBundle" />
              </p>
            </div>
          </div>

          <details className={classes.rowDisclosure}>
            <summary>{t('services.implementation.extrasTitle')}</summary>
            <ul className={classes.extras}>
              <li>
                <span>{t('services.implementation.languages')}</span>
                <Money priceKey="localization" />
              </li>
              <li>
                <span>{t('services.implementation.refactor')}</span>
                <span>
                  <Money priceKey="refactoringHourly" />
                  {t('services.implementation.perHour')}
                </span>
              </li>
              <li>
                <span>{t('services.implementation.seo')}</span>
                <Money priceKey="technicalSeo" />
              </li>
            </ul>
          </details>
          <p className={classes.note}>
            {t('services.implementation.aiNote')}{' '}
            <a className="text-link" href="#faq-ai">
              {t('services.implementation.aiLink')}
            </a>
          </p>
        </section>

        <section className={classes.section} aria-labelledby="process-title">
          <h2 id="process-title">{t('services.processTitle')}</h2>
          <ol className={classes.steps}>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={classes.section} aria-labelledby="proof-title">
          <h2 id="proof-title">{t('services.proofTitle')}</h2>
          <p className={classes.proof}>{t('services.proofBody')}</p>
          <Link href="/#experience" locale={router.locale} className={classes.inquire}>
            {t('services.proofCta')}
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
        </section>

        <section className={classes.faqSection} aria-labelledby="faq-title">
          <h2 id="faq-title">{t('services.faqTitle')}</h2>
          <div className={classes.faqList}>
            {faqs.map((item) => {
              const open = openFaqs.includes(item.id);
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id} className={classes.faqItem} id={`faq-${item.id}`}>
                  <h3 id={`faq-heading-${item.id}`}>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggleFaq(item.id)}
                    >
                      {item.question}
                      <span aria-hidden="true">{open ? '–' : '+'}</span>
                    </button>
                  </h3>
                  {open ? (
                    <div id={panelId} role="region" aria-labelledby={`faq-heading-${item.id}`}>
                      <p>
                        {item.id === 'payment' || item.id === 'contract' ? (
                          <Trans
                            i18nKey={`services.faqAnswer.${item.id}`}
                            components={{
                              termsLink: <Link href={Routes.TERMS} className="text-link" />,
                              legalLink: (
                                <Link href={legalNoticePath(locale)} className="text-link" />
                              ),
                            }}
                          />
                        ) : (
                          item.answer
                        )}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className={classes.closing} aria-labelledby="services-cta">
          <h2 id="services-cta">{t('services.ctaTitle')}</h2>
          <p>{t('services.ctaBody')}</p>
          <div className={classes.closingActions}>
            <Link href={Routes.CONTACT} locale={router.locale} className={classes.primary}>
              {t('services.ctaButton')}
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </Link>
            <CopyEmailAddress address={EmailAddresses.INFO} compact />
          </div>
        </section>
      </div>
    </PageLayout>
  );
};

export default ServicesPage;
