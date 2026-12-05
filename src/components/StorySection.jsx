import React from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';

const STORY_PETALS = [
  { src: './vrindavan/assets/petalo-1.webp', left: '16%', top: '12px', size: 18, x: [0, 12, -8, 0], y: [0, 16, 30, 0], dur: 11 },
  { src: './vrindavan/assets/petalo-2.webp', left: '78%', top: '4px', size: 15, x: [0, -14, 10, 0], y: [0, 20, 36, 0], dur: 13 },
  { src: './vrindavan/assets/petalo-3.webp', left: '52%', top: '26px', size: 16, x: [0, 10, -10, 0], y: [0, 14, 24, 0], dur: 15 },
];

export function StorySection({ name1, name2 }) {
  const { t } = useWedding();
  const paragraphs = [t('story.p1'), t('story.p2'), t('story.p3'), t('story.p4')];

  return (
    <section
      id="our-story"
      className="fresco-story relative isolate px-6 overflow-hidden"
    >
      {/* Drifting lotus & blossom petals bridging the Yamuna mist into the clouds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 z-20 overflow-hidden">
        {STORY_PETALS.map((petal, idx) => (
          <motion.img
            key={idx}
            src={petal.src}
            alt=""
            style={{ left: petal.left, top: petal.top, width: petal.size }}
            animate={{
              x: petal.x,
              y: petal.y,
              rotate: [0, 18, -14, 0],
              opacity: [0.45, 0.85, 0.55, 0.45],
            }}
            transition={{ duration: petal.dur, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute select-none"
            draggable={false}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="fresco-story-clouds pointer-events-none flex justify-center"
      >
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2 }}
        >
          <motion.img
            src="./vrindavan/assets/nubes-impasto.webp"
            width={1920}
            height={640}
            alt=""
            animate={{ x: [0, 18, -12, 0], y: [0, -6, 4, 0], scale: [1, 1.015, 1.005, 1] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
            className="fresco-story-cloud-art select-none"
            draggable={false}
          />
        </motion.div>
      </div>

      <div className="max-w-xl md:max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="fresco-story-heading"
        >
          <h2 className="font-display text-5xl md:text-7xl text-foreground">
            {t('story.title')}
          </h2>
        </motion.div>

        <div className="fresco-story-paragraphs">
          {paragraphs.map((text, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 + idx * 0.08 }}
              className={`font-body text-[15px] md:text-[25px] leading-snug text-olive mx-auto ${
                idx === 1 ? 'max-w-[316px] md:max-w-[436px]' : 'max-w-[300px] md:max-w-[420px]'
              }`}
            >
              {text}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="fresco-story-signature flex justify-center"
        >
          <span className="font-hand inline-flex items-baseline justify-center text-[23px] md:text-[27px] leading-none text-olive">
            {name1}
            <span className="mx-4 md:mx-6">{t('story.and')}</span>
            {name2}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
