import {
  faArrowDown,
  faArrowRight,
  faCode,
  faEnvelope,
  faGlobe,
  faLayerGroup,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

import KineticName from '@/components/studio/KineticName/KineticName';
import PortraitFrame from '@/components/studio/PortraitFrame/PortraitFrame';
import StudioButton from '@/components/studio/StudioButton/StudioButton';
import StudioEyebrow from '@/components/studio/StudioEyebrow/StudioEyebrow';
import StudioShell from '@/components/studio/StudioShell/StudioShell';
import { InquiryTopics } from '@/constants/inquiryTopics';
import { reneKrajnc } from '@/constants/rene';
import { Routes } from '@/constants/routes';

import classes from './HeroSection.module.scss';

type HeroSectionProps = {
  experienceYears: number;
};

const nameParts = reneKrajnc.split(' ');
const givenName = nameParts[0] ?? reneKrajnc;
const familyName = nameParts.slice(1).join(' ') || reneKrajnc;

const HeroSection = ({ experienceYears }: HeroSectionProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className={classes.heroSection}>
      <StudioShell
        copy={
          <>
            <StudioEyebrow>{t('consultant')}</StudioEyebrow>
            <KineticName givenName={givenName} familyName={familyName} />
            <p className={classes.headline} data-enter="lead">
              {t('role')}
            </p>
            <p className={classes.support} data-enter="detail">
              {t('hero.support')}
            </p>
            <div className={classes.actions}>
              <StudioButton
                href={`${Routes.CONTACT}?service=${InquiryTopics.TEAM}`}
                locale={router.locale}
                icon={faEnvelope}
                animate
              >
                {t('hero.cta.contact')}
              </StudioButton>
              <StudioButton
                href={Routes.SERVICES}
                locale={router.locale}
                variant="secondary"
                sheen={false}
                icon={faArrowRight}
                animate
                delayMs={80}
              >
                {t('hero.cta.services')}
              </StudioButton>
            </div>
          </>
        }
        portrait={
          <PortraitFrame
            src="/images/rene-profile.jpg"
            alt={t('hero.portraitAlt')}
            width={708}
            height={593}
            priority
            fetchPriority="high"
            decoding="sync"
          />
        }
      />
      <ul className={classes.proof} data-enter="proof">
        <li>
          <FontAwesomeIcon icon={faLayerGroup} aria-hidden="true" />
          <a className={classes.experienceLink} href="#experience">
            {t('hero.proof.years', { count: experienceYears })}
            <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
          </a>
        </li>
        <li>
          <FontAwesomeIcon icon={faGlobe} aria-hidden="true" />
          {t('hero.proof.collaboration')}
        </li>
        <li>
          <FontAwesomeIcon icon={faCode} aria-hidden="true" />
          {t('hero.stack')}
        </li>
      </ul>
    </section>
  );
};

export default HeroSection;
