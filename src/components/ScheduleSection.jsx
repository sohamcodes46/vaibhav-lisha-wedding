import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import {
  parseUtcDate,
  formatEventDate,
  formatEventTimeRange,
  getEventLabel,
} from '../utils/dateUtils';
import { assetUrl } from '../utils/assetUrl';

function HeartIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function BeatingHeart({ className, heartClassName }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const styles = getComputedStyle(document.documentElement);
    const primary = `hsl(${styles.getPropertyValue('--primary').trim()})`;
    const rose = `hsl(${styles.getPropertyValue('--rose-beat').trim()})`;

    let ready = true;
    let lastDelta = null;
    let rafId = 0;

    const pulse = () => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { transform: 'scale(1)', color: primary },
          { transform: 'scale(1.35)', color: rose, offset: 0.4 },
          { transform: 'scale(1)', color: primary },
        ],
        { duration: 750, easing: 'ease-out' }
      );
    };

    const check = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const delta = rect.top + rect.height / 2 - window.innerHeight / 2;
      const crossed =
        lastDelta !== null &&
        ((lastDelta > 0 && delta <= 0) || (lastDelta < 0 && delta >= 0));
      lastDelta = delta;

      if (Math.abs(delta) < 20 || crossed) {
        if (ready) {
          ready = false;
          pulse();
        }
      } else if (Math.abs(delta) > 80) {
        ready = true;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(check);
    };

    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('touchmove', onScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('touchmove', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={ref} className={`heart-beat ${className ?? ''}`}>
      <HeartIcon className={heartClassName} />
    </div>
  );
}

function CheckMarkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="absolute -top-[5px] -right-[5px] w-[24px] h-[24px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]"
    >
      <path
        d="M4.5 12.5L9.5 17.5L20 5.5"
        stroke="#eab308"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FamilyChecklist({ t, guestType }) {
  const isCouple = guestType === 'couple';
  return (
    <div className="mt-6 mb-10 flex items-center justify-center gap-6 sm:gap-8 text-[15px] sm:text-base font-body font-medium text-foreground">
      <div className="inline-flex items-center gap-2">
        <span
          className="relative inline-flex items-center justify-center w-[18px] h-[18px] border-2 border-[#174967] rounded-[2px] bg-transparent shrink-0"
          aria-hidden="true"
        >
          {isCouple && <CheckMarkIcon />}
        </span>
        <span>{t('program.mrMrs')}</span>
      </div>
      <div className="inline-flex items-center gap-2">
        <span
          className="relative inline-flex items-center justify-center w-[18px] h-[18px] border-2 border-[#174967] rounded-[2px] bg-transparent shrink-0"
          aria-hidden="true"
        >
          {!isCouple && <CheckMarkIcon />}
        </span>
        <span>{t('program.withFamily')}</span>
      </div>
    </div>
  );
}

function DayTimeline({ dayNumber, events, baseDate, language, t, guestType }) {
  const timelineRef = useRef(null);
  const heartRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const updateHeart = () => {
      rafId = 0;
      const line = timelineRef.current?.querySelector('.hindu-timeline-line');
      if (!line || !heartRef.current) return;
      const rect = line.getBoundingClientRect();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const offset = reduced
        ? 0
        : Math.max(0, Math.min(rect.height, window.innerHeight * 0.5 - rect.top));
      heartRef.current.style.top = `${line.offsetTop + offset}px`;
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(updateHeart);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    if (timelineRef.current) ro.observe(timelineRef.current);
    updateHeart();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div className="mb-8 last:mb-0">
      <div className="flex items-center justify-center mb-6">
        <div className="relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16">
          <BeatingHeart
            className="absolute inset-0"
            heartClassName="absolute inset-0 translate-y-[2px] w-full h-full"
          />
          <span className="relative font-display text-xl md:text-2xl text-primary-foreground pt-1">
            {dayNumber}
          </span>
        </div>
      </div>

      <div className="hindu-timeline" ref={timelineRef}>
        <div className="hindu-timeline-line" aria-hidden="true" />
        <div ref={heartRef} className="timeline-scroll-heart" aria-hidden="true">
          <HeartIcon className="w-full h-full" />
        </div>

        {events.map((ev, idx) => (
          <motion.div
            key={ev.id}
            className={
              idx % 2 === 0
                ? 'hindu-timeline-row'
                : 'hindu-timeline-row hindu-timeline-reverse'
            }
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 + idx * 0.06 }}
          >
            <div className="hindu-timeline-copy font-body">
              <h3 className="hindu-timeline-name font-display">
                {getEventLabel(ev, language)}
              </h3>
              <div className="hindu-timeline-date">
                <span>{formatEventDate(ev, baseDate, language)}</span>
                <span>
                  {formatEventTimeRange(ev, language)}
                  {language === 'gu' && ev.timeNoteGu ? ` · ${ev.timeNoteGu}` : ''}
                </span>
              </div>
            </div>

            <img
              src={ev.image}
              alt=""
              aria-hidden="true"
              width={112}
              height={112}
              loading="lazy"
              className="hindu-timeline-art"
            />
          </motion.div>
        ))}
      </div>

      <FamilyChecklist t={t} guestType={guestType} />
    </div>
  );
}

export function ScheduleSection() {
  const { t, language, data } = useWedding();
  const guestType =
    typeof document !== 'undefined' && document.documentElement.dataset.inviteGuest === 'couple'
      ? 'couple'
      : 'family';

  const dayOffsets = [...new Set((data.events ?? []).map((ev) => ev.dayOffset ?? 0))].sort(
    (a, b) => a - b
  );
  const dayGroups = (dayOffsets.length ? dayOffsets : [0]).map((offset) => ({
    offset,
    dayNumber: parseUtcDate(data.date, offset).getUTCDate(),
    events: (data.events ?? []).filter((ev) => (ev.dayOffset ?? 0) === offset),
  }));

  return (
    <section
      id="celebrations"
      className="relative pt-[72px] pb-12 md:pt-[96px] md:pb-16 px-6 overflow-hidden"
    >
      {!data.sections?.celebration && (
        <div className="-mx-6 -mt-[72px] md:-mt-[96px] mb-6 overflow-x-clip">
          <img
            src="./vrindavan/art/keshi-ghat-bright-v3.webp"
            width={1774}
            height={887}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none relative left-1/2 -translate-x-1/2 block w-[112vw] max-w-none md:w-[100vw]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, transparent 20%, black 38%, black 84%, transparent 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, transparent 20%, black 38%, black 84%, transparent 100%)',
            }}
          />
        </div>
      )}

      <motion.div
        className="text-center mb-10"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="font-display text-5xl md:text-7xl text-foreground mb-2">
          {t('program.sectionTitle')}
        </h2>
        <p className="font-body text-[15px] md:text-base leading-relaxed tracking-wide text-foreground/60 italic max-w-[300px] mx-auto mt-4">
          {t('program.sectionIntro')}
        </p>
      </motion.div>

      {dayGroups.map((group) => (
        <DayTimeline
          key={group.offset}
          dayNumber={group.dayNumber}
          events={group.events}
          baseDate={data.date}
          language={language}
          t={t}
          guestType={guestType}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mt-14 md:mt-16 mx-auto max-w-[380px] md:max-w-[460px] border-t-2 border-[#174967]/30 pt-5 pb-3 px-5 text-center"
      >
        <p className="font-display text-xl md:text-2xl text-foreground/85 tracking-wide mb-5">
          {t('program.compliments')}
        </p>
        <div className="flex items-center justify-center gap-6 sm:gap-8 md:gap-10 flex-wrap">
          <img
            src={assetUrl('/vrindavan/assets/logo-udbhav.png')}
            alt="Udbhav Foundation"
            loading="lazy"
            className="h-14 sm:h-16 md:h-20 w-auto object-contain"
          />
          <img
            src={assetUrl('/vrindavan/assets/logo-davat.png')}
            alt="Davat Beverages Limited"
            loading="lazy"
            className="h-14 sm:h-16 md:h-20 w-auto object-contain"
          />
          <img
            src={assetUrl('/vrindavan/assets/logo-dream-pet.png')}
            alt="Dream Pet"
            loading="lazy"
            className="h-9 sm:h-11 md:h-12 w-auto object-contain"
          />
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="program-note-highlight mt-3 mx-auto max-w-[380px] md:max-w-[460px] border-y-2 border-[#174967]/30 py-3.5 px-5 text-center text-[16px] sm:text-[18px] md:text-[21px] font-bold tracking-wide text-[#174967]"
      >
        {t('program.note')}
      </motion.p>
    </section>
  );
}
