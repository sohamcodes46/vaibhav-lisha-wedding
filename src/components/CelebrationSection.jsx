import React from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import { formatEventTime, getGoogleMapsUrl } from '../utils/dateUtils';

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

              <a
                href={getGoogleMapsUrl(data.venue)}
                target="_blank"
                rel="noopener noreferrer"
                className="fresco-celebration-map inline-block border border-background/70 px-6 py-3 font-body text-[11px] uppercase tracking-[0.24em] text-background transition-colors duration-300 hover:bg-background hover:text-olive md:px-8"
              >
                {t('events.openMaps')}
              </a>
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
