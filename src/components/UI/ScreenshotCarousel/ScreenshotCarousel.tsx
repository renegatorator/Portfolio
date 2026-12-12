import { Typography } from '@mui/material';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useRef } from 'react';

import { Screenshot } from '@/constants/projects';
import { useBreakpoint } from '@/utils/hooks/useBreakpoint';

import classes from './ScreenshotCarousel.module.scss';
import ScreenshotLightbox from './ScreenshotLightbox';
import { useScreenshotCarousel } from './useScreenshotCarousel';

interface ScreenshotCarouselProps {
  screenshots: Screenshot[];
  initialIndex?: number;
  urlBase?: string;
}

const ScreenshotCarousel = ({
  screenshots,
  initialIndex = 0,
  urlBase = 'app.renekrajnc.com',
}: ScreenshotCarouselProps) => {
  const { t } = useTranslation();
  const total = screenshots.length;
  const isXs = useBreakpoint('xs');

  const {
    currentIndex,
    lightboxIndex,
    openLightbox,
    closeLightbox,
    handleManualGoTo,
    lightboxPrev,
    lightboxNext,
    handleLightboxKeyDown,
  } = useScreenshotCarousel({ total, initialIndex });
  const slideButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (total === 0) return null;

  const lightboxScreenshot = lightboxIndex !== null ? screenshots[lightboxIndex] : null;

  const handleCarouselKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (lightboxIndex !== null) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    const nextIndex = (currentIndex + direction + total) % total;
    const moved = handleManualGoTo(nextIndex);
    const focusedSlide = slideButtonRefs.current.some((button) => button === event.target);
    if (moved && focusedSlide) {
      window.requestAnimationFrame(() => {
        slideButtonRefs.current[nextIndex]?.focus();
      });
    }
  };

  const handleLightboxClose = () => {
    const index = lightboxIndex;
    closeLightbox();
    if (index === null) return;
    window.setTimeout(() => {
      slideButtonRefs.current[index]?.focus();
    }, 0);
  };

  return (
    <div
      className={classes.carousel}
      role="region"
      aria-label={t('projects.page.carousel.galleryLabel')}
      aria-live="off"
      onKeyDown={handleCarouselKeyDown}
    >
      <div className={classes.viewport}>
        <div
          className={classes.track}
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          aria-atomic="true"
        >
          {screenshots.map((screenshot, idx) => (
            <div
              key={screenshot.src}
              className={classes.slide}
              aria-hidden={idx !== currentIndex}
              aria-label={`${screenshot.caption} — ${t('projects.page.carousel.slideLabel', { current: idx + 1, total })}`}
            >
              <button
                type="button"
                ref={(node) => {
                  slideButtonRefs.current[idx] = node;
                }}
                className={classes.frame}
                onClick={() => openLightbox(idx)}
                aria-label={t('projects.page.carousel.openLightboxLabel', {
                  caption: screenshot.caption,
                })}
                tabIndex={idx === currentIndex ? 0 : -1}
              >
                <div className={classes.browserBar}>
                  <div className={classes.dots}>
                    <span className={`${classes.dot} ${classes.red}`} />
                    <span className={`${classes.dot} ${classes.yellow}`} />
                    <span className={`${classes.dot} ${classes.green}`} />
                  </div>
                  <div className={classes.urlBar}>
                    <span className={classes.urlText}>{urlBase}</span>
                  </div>
                </div>
                <div className={classes.screenshotWrapper}>
                  <Image
                    key={screenshot.src}
                    src={screenshot.src}
                    alt={screenshot.alt}
                    fill
                    style={{ objectFit: 'cover', objectPosition: 'top center' }}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 960px"
                    loading={idx === initialIndex ? 'eager' : 'lazy'}
                  />
                  {screenshot.subtitle && (
                    <div className={classes.slideOverlay}>
                      <Typography
                        variant="caption"
                        component="span"
                        className={classes.overlayCaptionTitle}
                      >
                        {screenshot.caption}
                      </Typography>
                      <Typography
                        variant="caption"
                        component="span"
                        className={classes.overlayCaptionSubtitle}
                      >
                        {screenshot.subtitle}
                      </Typography>
                    </div>
                  )}
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={classes.progressBar} aria-hidden="true">
        <div
          className={classes.progressFill}
          style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
        />
      </div>

      {isXs ? (
        <div className={classes.dotRow} aria-label={t('projects.page.carousel.navigationLabel')}>
          {screenshots.map((screenshot, idx) => (
            <button
              key={screenshot.src}
              type="button"
              aria-current={idx === currentIndex ? true : undefined}
              aria-label={`${t('projects.page.carousel.goToLabel', { index: idx + 1 })}: ${screenshot.caption}`}
              className={`${classes.dotBtn} ${idx === currentIndex ? classes.dotActive : ''}`}
              onClick={() => handleManualGoTo(idx)}
            />
          ))}
        </div>
      ) : (
        <div
          className={classes.thumbStrip}
          aria-label={t('projects.page.carousel.navigationLabel')}
        >
          {screenshots.map((screenshot, idx) => (
            <button
              key={screenshot.src}
              type="button"
              aria-current={idx === currentIndex ? true : undefined}
              aria-label={`${t('projects.page.carousel.goToLabel', { index: idx + 1 })}: ${screenshot.caption}`}
              className={`${classes.thumb} ${idx === currentIndex ? classes.thumbActive : ''}`}
              onClick={() => handleManualGoTo(idx)}
            >
              <Image
                src={screenshot.src}
                alt=""
                fill
                sizes="72px"
                style={{ objectFit: 'cover', objectPosition: 'top center' }}
              />
            </button>
          ))}
        </div>
      )}

      <ScreenshotLightbox
        screenshot={lightboxScreenshot}
        total={total}
        onClose={handleLightboxClose}
        onPrev={lightboxPrev}
        onNext={lightboxNext}
        onKeyDown={handleLightboxKeyDown}
      />
    </div>
  );
};

export default ScreenshotCarousel;
