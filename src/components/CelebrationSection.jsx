import React from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import { formatEventTime } from '../utils/dateUtils';

export function CelebrationSection() {
  const { t, language, data } = useWedding();

  return (
    <>
      <section
        className="fresco-celebration-backdrop relative isolate overflow-x-clip"
        style={{
          '--celebration-texture': 'url("./vrindavan/art/wedding-navy-v3.webp")',
        }}
      >
        {/* Top Kund painting with fade effect at BOTH top and bottom */}
        <div className="relative px-6 overflow-x-clip">
          <img
            src="./vrindavan/art/kund-bright-v3.webp"
            width={1536}
            height={1024}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="fresco-garden-art pointer-events-none relative left-1/2 -translate-x-1/2 block w-[122vw] max-w-none md:w-[104vw]"
          />
        </div>

        <section
          id="celebration"
          className="fresco-celebration text-center text-background"
        >
          <div className="fresco-celebration-copy">
            <motion.header
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-display text-5xl md:text-7xl text-background">
                {t('events.title')}
              </h2>
              <p className="fresco-celebration-subtitle font-body uppercase text-background/70">
                {t('events.celebrationSubtitle')}
              </p>
            </motion.header>

            <motion.div
              className="fresco-celebration-details"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h3 className="font-display text-[24px] md:text-[48px] text-background leading-tight">
                {t('events.weddingName1')}
              </h3>
              <p className="fresco-celebration-venue font-body uppercase text-background/80">
                {t('events.weddingName2')}
              </p>
              <p className="fresco-celebration-description font-body text-background/70">
                {t('events.weddingDetail')}
              </p>

              <div className="fresco-celebration-date">
                <p className="font-body text-xs md:text-base text-background/70 italic tracking-wide">
                  {t('events.weddingDate')}
                </p>
                <p className="font-display text-[17px] md:text-[26px] text-background">
                  {formatEventTime(data.schedule.times.weddingCeremony, language)}
                </p>
              </div>

              <div className="fresco-celebration-map mx-auto max-w-[340px] border-t border-background/25 pt-4 text-center font-body text-background/85">
                <p className="text-[11px] md:text-xs uppercase tracking-[0.2em] text-[#f5e4ad]">
                  {t('events.inviteeLabel')}
                </p>
                <p className="mt-1.5 text-[11px] md:text-[13px] leading-relaxed tracking-wide">
                  {t('events.inviteeAddress1')}
                  <br />
                  {t('events.inviteeAddress2')}
                </p>
                <p className="mt-1 text-[11.5px] md:text-[13.5px] tracking-[0.12em] text-background">
                  <a
                    href="tel:+919898214642"
                    className="hover:underline underline-offset-2"
                  >
                    9898214642
                  </a>
                  {' / '}
                  <a
                    href="tel:+919712715650"
                    className="hover:underline underline-offset-2"
                  >
                    9712715650
                  </a>
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </section>

      {/* Bottom Keshi Ghat painting with fade effect at BOTH top and bottom */}
      <div className="relative -mt-[125px] overflow-x-clip md:-mt-[175px]">
        <img
          src="./vrindavan/art/keshi-ghat-bright-v3.webp"
          width={1774}
          height={887}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="fresco-after-wedding-art pointer-events-none relative left-1/2 -translate-x-1/2 block w-[112vw] max-w-none md:w-[100vw]"
        />
      </div>
    </>
  );
}
