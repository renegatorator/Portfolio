import {
  faArrowDown,
  faArrowRight,
  faCheck,
  faChevronDown,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Trans, useTranslation } from 'next-i18next';
import { useEffect, useId, useRef, useState } from 'react';

import PageLayout from '@/components/layouts/PageLayout/PageLayout';
import CopyEmailAddress from '@/components/UI/CopyEmailAddress/CopyEmailAddress';
import InterfaceAssembly from '@/components/UI/InterfaceAssembly/InterfaceAssembly';
import ReviewSketch from '@/components/UI/ReviewSketch/ReviewSketch';
import { type InquiryTopicId, InquiryTopics } from '@/constants/inquiryTopics';
import { DEFAULT_LOCALE, Locale } from '@/constants/locales';
import {
  type DisplayCurrency,
  formatListedPrice,
  type PublicReviewPriceKey,
  publicReviewPricesEur,
  publicReviewPricesUsd,
} from '@/constants/publicPrices';
import { EmailAddresses } from '@/constants/rene';
import { legalNoticePath, Routes } from '@/constants/routes';
import { buildLocalisedUrl, buildServiceCatalogSchema, personId } from '@/constants/seo';
import { SITE_URL } from '@/constants/site';
import { getTranslationArray } from '@/utils/translations';

import classes from './ServicesPage.module.scss';

type StepCopy = { title: string; body: string };
type FaqCopy = { id: string; question: string; answer: string };

const reviewOrder = ['accessibility', 'performance', 'nextjs'] as const;
type ReviewId = (typeof reviewOrder)[number];

const reviewPriceKey: Record<ReviewId, PublicReviewPriceKey> = {
  accessibility: 'accessibilityAudit',
  performance: 'coreWebVitalsAudit',
  nextjs: 'nextJsAssessment',
};

const reviewTopic: Record<ReviewId, InquiryTopicId> = {
  accessibility: InquiryTopics.ACCESSIBILITY,
  performance: InquiryTopics.PERFORMANCE,
  nextjs: InquiryTopics.NEXTJS,
};

const Money = ({ priceKey }: { priceKey: PublicReviewPriceKey }) => {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || i18n.language || DEFAULT_LOCALE;
  const render = (currency: DisplayCurrency) =>
    formatListedPrice(
      locale,
      currency,
      currency === 'EUR' ? publicReviewPricesEur[priceKey] : publicReviewPricesUsd[priceKey],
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
  const detailId = useId();
  const heroRef = useRef<HTMLElement>(null);
  const [openReview, setOpenReview] = useState<ReviewId>('accessibility');
  const [hoveredReview, setHoveredReview] = useState<ReviewId | null>(null);
  const [openFaqs, setOpenFaqs] = useState<string[]>(['choose']);
  const steps = getTranslationArray<StepCopy>(t('services.process', { returnObjects: true }));
  const faqs = getTranslationArray<FaqCopy>(t('services.faq', { returnObjects: true }));
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
  const pageUrl = buildLocalisedUrl(baseUrl, locale, Routes.SERVICES);
  const schema = buildServiceCatalogSchema({
    pageUrl,
    providerId: personId(baseUrl),
    name: t('services.schema.catalog'),
    description: t('services.seo.description'),
    pricedOffers: reviewOrder.map((id) => ({
      name: t(`services.audits.${id}.title`),
      price: publicReviewPricesEur[reviewPriceKey[id]],
      priceCurrency: 'EUR' as const,
    })),
    unpricedServices: [
      { name: t('services.schema.team') },
      { name: t('services.schema.healthCheck') },
      { name: t('services.schema.implementation') },
      { name: t('services.schema.support') },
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

  return (
    <PageLayout route={Routes.SERVICES}>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </Head>
      <div className={`${classes.page} ${classes.pricing}`}>
        <header className={classes.hero} ref={heroRef}>
          <div className={classes.heroCopy}>
            <p className={classes.eyebrow}>{t('services.eyebrow')}</p>
            <h1>{t('services.h1')}</h1>
            <p className={classes.lead}>{t('services.lead')}</p>
            <div className={classes.heroActions}>
              <Link
                href={{ pathname: Routes.CONTACT, query: { service: InquiryTopics.TEAM } }}
                locale={router.locale}
                className={classes.primary}
              >
                {t('services.primaryCta')}
                <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </Link>
              <a className={`${classes.secondary} ${classes.down}`} href="#packages">
                {t('services.secondaryCta')}
                <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
              </a>
            </div>
          </div>
          <InterfaceAssembly pointerRoot={heroRef} />
        </header>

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
              <p className={classes.note}>{t('services.collaboration.supportNote')}</p>
              <Inquire service={InquiryTopics.MONTHLY_SUPPORT}>
                {t('services.collaboration.supportCta')}
              </Inquire>
            </article>
          </div>
        </section>

        <section className={classes.section} aria-labelledby="proof-title">
          <h2 id="proof-title">{t('services.proofTitle')}</h2>
          <p className={classes.proof}>{t('services.proofBody')}</p>
          <Link href="/#experience" locale={router.locale} className={classes.inquire}>
            {t('services.proofCta')}
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
        </section>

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
          <p className={classes.vat}>{t('services.vatNote')}</p>
          <p className={classes.quiet}>{t('services.audits.aiSupplement')}</p>

          <figure className={classes.sample}>
            <p className={classes.exampleBadge}>{t('services.example.kicker')}</p>
            <p className={classes.exampleTitle}>{t('services.example.title')}</p>
            <p className={classes.fieldSample}>
              <span>{t('services.example.fieldLabel')}</span>
              <span>{t('services.example.fieldValue')}</span>
              <span>{t('services.example.error')}</span>
            </p>
            <p className={classes.fixTitle}>
              <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
              {t('services.example.fixTitle')}
            </p>
            <p className={classes.fixBody}>{t('services.example.fixBody')}</p>
          </figure>

          <div className={classes.auditGrid}>
            {reviewOrder.map((id) => {
              const selected = openReview === id;
              return (
                <article key={id} className={classes.audit}>
                  <div
                    className={classes.auditSummary}
                    data-open={selected ? 'true' : 'false'}
                    onMouseEnter={() => setHoveredReview(id)}
                    onMouseLeave={() =>
                      setHoveredReview((current) => (current === id ? null : current))
                    }
                    onFocus={() => setHoveredReview(id)}
                    onBlur={(event) => {
                      const next = event.relatedTarget;
                      if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
                        setHoveredReview((current) => (current === id ? null : current));
                      }
                    }}
                  >
                    <div className={classes.sketchFrame}>
                      <ReviewSketch kind={id} playing={selected || hoveredReview === id} />
                    </div>
                    <h3>{t(`services.audits.${id}.title`)}</h3>
                    <p>{t(`services.audits.${id}.summary`)}</p>
                    <p className={classes.auditPrice}>
                      <span className={classes.priceAmount}>
                        <Money priceKey={reviewPriceKey[id]} />
                      </span>
                      <span>{t(`services.audits.${id}.days`)}</span>
                    </p>
                    <button
                      type="button"
                      className={classes.scopeButton}
                      aria-expanded={selected}
                      aria-controls={detailId}
                      onClick={() => setOpenReview(id)}
                    >
                      {t('services.scopeLabel')}
                      <span className="visually-hidden"> {t(`services.audits.${id}.title`)}</span>
                      <FontAwesomeIcon
                        icon={faChevronDown}
                        className={selected ? classes.chevronOpen : classes.chevron}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  {selected ? (
                    <div id={detailId} className={classes.auditDetail} role="region">
                      <h3>{t(`services.audits.${id}.title`)}</h3>
                      <p>{t(`services.audits.${id}.scope`)}</p>
                      <p>{t(`services.audits.${id}.inputs`)}</p>
                      <Inquire service={reviewTopic[id]}>{t(`services.audits.${id}.cta`)}</Inquire>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        <section className={classes.section} aria-labelledby="health-title">
          <h2 id="health-title">{t('services.health.title')}</h2>
          <p>{t('services.health.audience')}</p>
          <p className={classes.note}>{t('services.health.credit')}</p>
          <Inquire service={InquiryTopics.HEALTH_CHECK}>{t('services.health.cta')}</Inquire>
        </section>

        <section className={classes.section} aria-labelledby="implementation-title">
          <h2 id="implementation-title">{t('services.implementation.title')}</h2>
          <p>{t('services.implementation.blockBody')}</p>
          <ul>
            {getTranslationArray<string>(
              t('services.implementation.capabilities', { returnObjects: true }),
            ).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Inquire service={InquiryTopics.IMPLEMENTATION}>
            {t('services.implementation.blockCta')}
          </Inquire>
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
                      <FontAwesomeIcon
                        icon={faChevronDown}
                        className={open ? classes.chevronOpen : classes.chevron}
                        aria-hidden="true"
                      />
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
            <Link
              href={{ pathname: Routes.CONTACT, query: { service: InquiryTopics.TEAM } }}
              locale={router.locale}
              className={classes.primary}
            >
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
