import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { playTempleBell } from '../utils/audio';

function TempleBell() {
  const { t } = useWedding();
  const btnRef = useRef(null);
  const animRef = useRef(null);
  const audioCtxRef = useRef(null);
  const lastTapRef = useRef(0);
  const [rings, setRings] = useState(0);
  const [soundState, setSoundState] = useState('idle');

  useEffect(() => {
    return () => {
      animRef.current?.cancel();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const ring = (e) => {
    e.stopPropagation();
    if (performance.now() - lastTapRef.current < 180) return;
    lastTapRef.current = performance.now();
    setRings((c) => c + 1);

    const el = btnRef.current;
    if (el) {
      const currentTransform = getComputedStyle(el).transform;
      animRef.current?.cancel();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      animRef.current = el.animate(
        reduced
          ? [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }]
          : [
              { transform: currentTransform },
              { transform: 'rotate(25deg)' },
              { transform: 'rotate(-21deg)' },
              { transform: 'rotate(16deg)' },
              { transform: 'rotate(-11deg)' },
              { transform: 'rotate(7deg)' },
              { transform: 'rotate(-4deg)' },
              { transform: 'rotate(1deg)' },
              { transform: 'rotate(0deg)' },
            ],
        { duration: reduced ? 250 : 3000, easing: 'ease-in-out' }
      );
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      setSoundState('unavailable');
      return;
    }
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      playTempleBell(audioCtxRef.current)
        .then(() => setSoundState('running'))
        .catch(() => setSoundState('unavailable'));
    } catch {
      setSoundState('unavailable');
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className="temple-bell"
      aria-label={t('bell.ring')}
      title={t('bell.hint')}
      data-rings={rings}
      data-sound-state={soundState}
      onClick={ring}
    >
      <img
        src="./vrindavan/art/temple-bell-v3.webp"
        alt=""
        draggable={false}
      />
      <span className="bell-hint" aria-hidden="true">
        {t('bell.hint')}
      </span>
      {soundState === 'unavailable' && (
        <span className="sr-only" role="status">
          {t('bell.unavailable')}
        </span>
      )}
    </button>
  );
}

export function FooterSection({ name1, name2 }) {
  const { data, formatDateDay } = useWedding();
  const weddingDay = formatDateDay(data.date);

  return (
    <footer className="invitation-footer pb-8 pt-2 text-center">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="w-[115%] -ml-[7.5%] md:w-full md:ml-0">
          <div className="relative mx-auto md:max-w-[860px]">
            <div
              aria-hidden="true"
              className="absolute left-[19.5%] right-[19.5%] top-[10.5%] bottom-[17%] overflow-hidden pointer-events-none select-none z-0"
            >
              <img
                src="./vrindavan/art/closing-couple-bg.jpg"
                alt=""
                className="w-full h-full object-cover object-bottom"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#fff5df]/20 via-transparent to-[#2e1e0a]/10 shadow-[inset_0_0_32px_rgba(64,42,14,0.24)]" />
            </div>
            <img
              src="./vrindavan/art/closing-without-bell-v3.webp"
              width={1024}
              height={1536}
              alt=""
              aria-hidden="true"
              className="relative z-10 w-full h-auto pointer-events-none select-none brightness-[0.94] contrast-[0.97] saturate-[0.86]"
            />
            <TempleBell />
            <div className="footer-couple-text absolute z-20 left-[26%] right-[26%] top-[34.5%] md:top-[35%] -translate-y-1/2 flex flex-col items-center text-center pointer-events-none">
              <p className="font-display text-[29px] md:text-[43px] text-foreground leading-none whitespace-nowrap drop-shadow-[0_1px_10px_rgba(255,250,240,0.9)]">
                {name1}
              </p>
              <p className="font-display text-[16px] md:text-[21px] text-foreground/65 italic leading-none my-[3px] md:my-[6px] drop-shadow-[0_1px_8px_rgba(255,250,240,0.9)]">
                {data.ampersand}
              </p>
              <p className="font-display text-[29px] md:text-[43px] text-foreground leading-none whitespace-nowrap drop-shadow-[0_1px_10px_rgba(255,250,240,0.9)]">
                {name2}
              </p>
              <p className="text-[12px] md:text-[16px] text-foreground/80 font-body tracking-wide mt-2.5 md:mt-4 whitespace-nowrap drop-shadow-[0_1px_8px_rgba(255,250,240,0.9)]">
                {weddingDay}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 px-6 flex flex-col items-center gap-2.5 font-body text-foreground/75">
          <p className="text-xs md:text-sm tracking-[0.18em] uppercase text-[#174967]">
            Design by{' '}
            <a
              href="https://vector-scale.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4 hover:text-[#103c57] transition-colors"
            >
              Vector Scale
            </a>
          </p>
          <a
            href="https://wa.me/919824969453"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#174967]/35 bg-[#fffaf0] px-4 py-1.5 text-xs tracking-wide text-[#174967] hover:bg-[#174967] hover:text-[#fffaf0] transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Inquire for Custom Creation</span>
          </a>
        </div>
      </motion.div>
    </footer>
  );
}
