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
            <img
              src="./vrindavan/art/closing-without-bell-v3.webp"
              width={1024}
              height={1536}
              alt=""
              aria-hidden="true"
              className="w-full h-auto pointer-events-none select-none"
            />
            <TempleBell />
            <div className="absolute left-[28%] right-[28%] top-[46%] -translate-y-1/2 flex flex-col items-center text-center pointer-events-none">
              <p className="font-display text-[31px] md:text-[43px] text-foreground leading-none whitespace-nowrap">
                {name1}
              </p>
              <p className="font-display text-[17px] md:text-[21px] text-foreground/50 italic leading-none my-[4px] md:my-[6px]">
                {data.ampersand}
              </p>
              <p className="font-display text-[31px] md:text-[43px] text-foreground leading-none whitespace-nowrap">
                {name2}
              </p>
              <p className="text-[13px] md:text-[16px] text-foreground/70 font-body tracking-wide mt-4 md:mt-5 whitespace-nowrap">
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
