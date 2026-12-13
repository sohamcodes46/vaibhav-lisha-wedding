import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { parseUtcDate, getLocaleCode, formatNumericDate } from '../utils/dateUtils';

export function HeroCopy({ name1, name2, immediate = false, delaySeconds = 0 }) {
  const { t, language, details, data } = useWedding();
  const dt = parseUtcDate(data.date);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat(getLocaleCode(language), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
      timeZone: 'UTC',
    })
      .formatToParts(dt)
      .map(({ type, value }) => [type, value])
  );

  return (
    <motion.div
      className="fresco-hero-copy relative z-20 flex flex-col items-center text-center px-6 pointer-events-none"
      initial={{ opacity: immediate ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.8, delay: delaySeconds, ease: [0, 0, 0.2, 1] }}
    >
      <div className="hindu-invocation">
        <img
          src={data.hero.ganeshImage}
          width={160}
          height={160}
          alt=""
          aria-hidden="true"
        />
        <p lang="sa-Deva">{data.hero.invocation}</p>
      </div>

      <h1
        className="hindu-hero-names font-display text-foreground"
        aria-label={[name1, name2].join(details.joiner)}
      >
        <span className="hindu-hero-person">
          <span>{name1}</span>
          {details.parents?.groom && (
            <small className="hindu-parent-name font-body">{details.parents.groom}</small>
          )}
        </span>
        <span className="hindu-hero-ampersand">{data.ampersand}</span>
        <span className="hindu-hero-person">
          <span>{name2}</span>
          {details.parents?.bride && (
            <small className="hindu-parent-name font-body">{details.parents.bride}</small>
          )}
        </span>
      </h1>

      <p className="relative font-body text-[clamp(10px,1.25svh,12.5px)] tracking-[0.18em] uppercase text-foreground max-w-[270px] md:max-w-xs leading-relaxed">
        {t('hero.inviteLine1')}
        <br />
        {t('hero.inviteLine2')}
      </p>

      <div className="fresco-hero-date relative mt-6 mb-3 text-foreground flex flex-col items-center">
        <img
          src="./vrindavan/art/lotus-divider-v2.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-1/2 -translate-y-1/2 -rotate-[105deg] -left-[66px] w-[38px] max-w-none md:-left-[86px] md:w-[51px]"
        />
        <img
          src="./vrindavan/art/lotus-divider-v2.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-1/2 -translate-y-1/2 -scale-x-100 rotate-[105deg] -right-[66px] w-[38px] max-w-none md:-right-[86px] md:w-[51px]"
        />
        {language === 'gu' ? (
          <span className="font-display text-[clamp(22px,3.4svh,30px)] font-semibold tracking-[0.08em] leading-none my-2">
            {formatNumericDate(data.date)}
          </span>
        ) : (
          <>
            <span className="font-body text-[clamp(10.5px,1.35svh,13px)] tracking-[0.34em] uppercase opacity-85 pl-[0.34em]">
              {parts.month}
            </span>
            <span className="fresco-hero-day font-display leading-none mt-0.5">
              {parts.day}
            </span>
            <span className="font-body text-[clamp(10px,1.25svh,12px)] tracking-[0.32em] uppercase mt-0.5 opacity-80 pl-[0.32em]">
              {parts.weekday}
            </span>
            <span className="font-body text-[clamp(10.5px,1.35svh,13px)] tracking-[0.3em] uppercase mt-0 opacity-85 pl-[0.3em]">
              {parts.year}
            </span>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function HeroSection({ name1, name2, onStarted }) {
  const { t, data } = useWedding();
  const videoRef = useRef(null);
  const heroVideo = data.media?.heroVideo;
  const heroPoster = data.media?.heroPoster;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const tryPlay = () => {
      if (vid.paused) vid.play().catch(() => {});
    };
    const cleanup = () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
    window.addEventListener('pointerdown', tryPlay, { passive: true });
    window.addEventListener('keydown', tryPlay);
    vid.addEventListener('playing', cleanup, { once: true });
    tryPlay();
    return () => {
      cleanup();
      vid.removeEventListener('playing', cleanup);
    };
  }, []);

  const slowDown = () => {
    if (videoRef.current) videoRef.current.playbackRate = 0.5;
  };

  function scrollToNext() {
    const el =
      document.getElementById('our-story') ||
      document.querySelector('.fresco-hero')?.nextElementSibling;
    el?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section
      id="top"
      className="fresco-hero fresco-hindu-hero relative min-h-screen flex flex-col overflow-hidden"
    >
      <div className="fresco-hero-media absolute inset-0 overflow-hidden">
        {heroVideo ? (
          <video
            ref={videoRef}
            onLoadedMetadata={slowDown}
            onPlay={slowDown}
            onPlaying={onStarted}
            src={heroVideo}
            poster={heroPoster}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <img
            src={heroPoster}
            alt=""
            className="absolute inset-0 w-full h-full object-cover vrindavan-hero-art"
          />
        )}
      </div>

      <div className="fresco-hero-mist" aria-hidden="true" />

      {/* Keep names seamlessly visible once intro finishes */}
      <HeroCopy name1={name1} name2={name2} immediate />

      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex-1" />
        <motion.button
          type="button"
          onClick={scrollToNext}
          aria-label={t('hero.scroll')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, delay: 1.0, ease: 'easeOut' }}
          className="flex items-center justify-center cursor-pointer pb-8 bg-transparent border-0"
        >
          <span className="flex items-center justify-center w-11 h-11 rounded-full bg-background/85 border border-foreground/10 text-foreground/80 hover:text-foreground transition-colors">
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="w-5 h-5" />
            </motion.div>
          </span>
        </motion.button>
      </div>
    </section>
  );
}
