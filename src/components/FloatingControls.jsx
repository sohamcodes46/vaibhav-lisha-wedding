import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Pause } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

export function LanguageSwitcher() {
  const { language, setLanguage, data } = useWedding();
  return (
    <div className="fixed top-4 right-4 z-50 flex gap-1 rounded-full border border-foreground/20 bg-background/95 backdrop-blur-sm px-1 py-1 shadow-sm">
      {data.languages.map((lang) => (
        <button
          key={lang.code}
          type="button"
          onClick={() => setLanguage(lang.code)}
          lang={lang.code}
          aria-pressed={language === lang.code}
          className={`px-3 py-1 rounded-full text-xs font-body tracking-widest uppercase transition-colors cursor-pointer ${
            language === lang.code ? 'bg-[#174967] text-[#fffaf0]' : 'text-[#174967]/75 hover:text-[#174967]'
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}

export function MusicButton({ isMuted, onToggle }) {
  const { t } = useWedding();
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 1.1 }}
      onClick={onToggle}
      className="hindu-music-button fixed z-40 w-12 h-12 rounded-full bg-secondary/92 backdrop-blur-sm border border-muted/45 shadow-lg flex items-center justify-center hover:bg-secondary hover:scale-110 transition-all duration-300 cursor-pointer"
      aria-label={t(isMuted ? 'music.play' : 'music.pause')}
      title={t(isMuted ? 'music.play' : 'music.pause')}
    >
      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
    </motion.button>
  );
}

const SCROLL_MODES = [
  { label: '1x', rate: 1 },
  { label: '2x', rate: 2 },
  { label: null, rate: 0 },
  { label: '-0.5x', rate: -0.5 },
];
const PAUSED_INDEX = 2;
const PX_PER_SEC = 54;

export function AutoScrollButton({ autoStartWhen = false }) {
  const { t } = useWedding();
  const [modeIdx, setModeIdx] = useState(-1);
  const userInteractedRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const cancelAuto = (e) => {
      if (e.target instanceof Element && e.target.closest('.hindu-auto-scroll')) return;
      userInteractedRef.current = true;
      clearTimeout(timerRef.current);
      setModeIdx(-1);
    };
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    events.forEach((ev) => window.addEventListener(ev, cancelAuto, { passive: true }));
    return () => events.forEach((ev) => window.removeEventListener(ev, cancelAuto));
  }, []);

  useEffect(() => {
    if (
      !autoStartWhen ||
      userInteractedRef.current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    timerRef.current = setTimeout(() => {
      if (!userInteractedRef.current) setModeIdx(0);
    }, 3000);
    return () => clearTimeout(timerRef.current);
  }, [autoStartWhen]);

  const current = SCROLL_MODES[modeIdx] ?? SCROLL_MODES[PAUSED_INDEX];
  const nextIdx = (modeIdx + 1) % SCROLL_MODES.length;
  const next = SCROLL_MODES[nextIdx];

  useEffect(() => {
    if (!current.rate) return;
    let lastTs;
    let carry = 0;
    let rafId;

    function tick(ts) {
      const dt = lastTs === undefined ? 0 : Math.min(ts - lastTs, 64);
      lastTs = ts;
      carry += (dt * current.rate * PX_PER_SEC) / 1000;
      const step = Math.trunc(carry);
      carry -= step;

      if (step) {
        const doc = document.scrollingElement;
        const maxTop = Math.max(0, doc.scrollHeight - doc.clientHeight);
        const nextTop = Math.max(0, Math.min(maxTop, doc.scrollTop + step));
        window.scrollTo({ top: nextTop, behavior: 'instant' });
        if (current.rate > 0 ? nextTop >= maxTop : nextTop <= 0) {
          setModeIdx(PAUSED_INDEX);
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [current.rate]);

  const ariaLabel = [
    t('scroll.mode'),
    current.label ?? t('scroll.paused'),
    t('scroll.next'),
    next.label ?? t('scroll.paused'),
  ].join(' · ');

  return (
    <button
      type="button"
      className="hindu-auto-scroll"
      aria-label={ariaLabel}
      title={ariaLabel}
      onClick={() => {
        userInteractedRef.current = true;
        clearTimeout(timerRef.current);
        setModeIdx(nextIdx);
      }}
    >
      {current.label ?? <Pause size={18} aria-hidden="true" />}
    </button>
  );
}
