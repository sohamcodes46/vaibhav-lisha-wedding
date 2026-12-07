import React from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';

const PETAL_IMAGES = [
  './vrindavan/assets/petalo-1.webp',
  './vrindavan/assets/petalo-2.webp',
  './vrindavan/assets/petalo-3.webp',
  './vrindavan/art/peacock-feather-fall-v3.webp',
];

const FALLING_ITEMS = [
  { left: '12%', size: 22, fall: 16, sway: 3.2, delay: 0, src: 0 },
  { left: '24%', size: 18, fall: 19, sway: 2.6, delay: 4.5, src: 1 },
  { left: '36%', size: 18, fall: 17, sway: 3.8, delay: 8, src: 2 },
  { left: '50%', size: 20, fall: 20, sway: 3, delay: 2, src: 0 },
  { left: '64%', size: 30, fall: 16.5, sway: 3.4, delay: 10.5, src: 3 },
  { left: '76%', size: 24, fall: 19.5, sway: 2.8, delay: 6.5, src: 2 },
  { left: '88%', size: 18, fall: 17.5, sway: 3.6, delay: 12.5, src: 0 },
];

export function FamiliesSection() {
  const { t, language, data } = useWedding();
  const roster = data.familyRoster?.[language] || data.familyRoster?.en || [];
  const isEn = language === 'en';

  return (
    <section id="families" className="families-section px-6 overflow-hidden">
      <div className="mx-auto max-w-3xl text-center">
        <div className="relative left-1/2 w-[128vw] max-w-none -translate-x-1/2 md:left-0 md:mx-auto md:w-full md:max-w-[580px] md:-translate-x-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            {/* Softly feathered domed top backdrop behind peacock garland */}
            <div className="family-top-dome" aria-hidden="true" />

            {/* Expandable textured peacock-blue sheet with 3-slice gold lotus arch */}
            <div className="family-panel-sheet">
              {/* 3-part seamless expandable gold lotus arch frame */}
              <div className="family-frame-stack" aria-hidden="true">
                <img
                  src="./vrindavan/art/family-frame-top.png"
                  alt=""
                  className="block w-full h-auto shrink-0 select-none"
                />
                <div className="family-frame-mid flex-1 w-full" />
                <img
                  src="./vrindavan/art/family-frame-bot.png"
                  alt=""
                  className="block w-full h-auto shrink-0 select-none"
                />
              </div>

              {/* Family content growing smoothly inside the gold rails */}
              <div
                className={`relative z-10 flex flex-col items-center text-center pt-[28vw] pb-[22vw] md:pt-[132px] md:pb-[104px] ${
                  isEn ? 'px-[19.5%]' : 'px-[20.5%]'
                }`}
              >
                <p className="font-body text-[10px] md:text-sm text-background/80 tracking-[0.24em] uppercase">
                  {t('dress.cruiseDate')}
                </p>

                <h3
                  className={`title-on-olive font-display text-background leading-[1.15] mt-2 whitespace-nowrap ${language === 'gu'
                      ? 'text-[22px] sm:text-[25px] md:text-[30px]'
                      : 'text-[28px] sm:text-[32px] md:text-[40px]'
                    }`}
                >
                  {t('dress.cruiseTitle')} {t('dress.cruiseTitle2')}
                </h3>

                <h4 className="title-on-olive font-display text-[22px] md:text-[34px] text-[#f5e4ad] leading-none mt-3.5">
                  {t('dress.cruisePlace')}
                </h4>

                <p className="font-body text-[10px] md:text-xs text-background/80 tracking-[0.24em] uppercase mt-1.5">
                  {t('dress.cruisePlace2')}
                </p>

                <p
                  className={`font-body text-[12.5px] ${language === 'gu' || language === 'hi' ? 'md:text-[15px]' : 'md:text-[16px]'
                    } text-background/75 mt-3 leading-snug max-w-[230px] md:max-w-[270px] mx-auto`}
                >
                  {t('dress.cruiseNote')}
                </p>

                {roster.length > 0 && (
                  <div
                    className="w-full mt-5 pt-4 border-t border-[#e7d6a5]/30 space-y-4"
                    style={
                      isEn
                        ? { fontFamily: '"Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif' }
                        : undefined
                    }
                  >
                    {roster.map((group) => (
                      <div key={group.title} className="space-y-1.5">
                        <div className="flex items-center justify-center gap-2 text-[#f5e4ad]">
                          <span className="text-[9px] opacity-80" aria-hidden="true">❖</span>
                          <h5 className="font-display text-[11px] md:text-[13px] tracking-[0.14em] uppercase border-b border-[#e7d6a5]/45 pb-0.5">
                            {group.title}
                          </h5>
                          <span className="text-[9px] opacity-80" aria-hidden="true">❖</span>
                        </div>

                        {group.blocks.map((block, bIdx) => (
                          <div key={bIdx} className="space-y-1 pt-0.5">
                            {block.lead && (
                              <p
                                className={`text-[#fffaf0] font-medium ${
                                  isEn
                                    ? 'text-[9.5px] md:text-[10.5px] tracking-normal whitespace-nowrap'
                                    : 'font-body text-[10.5px] md:text-[12px]'
                                }`}
                              >
                                {block.lead}
                              </p>
                            )}

                            {block.cols && (
                              <div
                                className={`grid grid-cols-2 leading-[1.45] text-[#fffaf0]/95 ${
                                  isEn
                                    ? 'gap-x-1.5 md:gap-x-2.5 gap-y-1 tracking-[-0.01em]'
                                    : 'font-body gap-x-3 gap-y-1 text-[10px] md:text-[11.5px]'
                                }`}
                                style={
                                  isEn
                                    ? { fontSize: 'clamp(6px, 1.72vw, 8px)' }
                                    : undefined
                                }
                              >
                                {block.cols.map((person, pIdx) => (
                                  <span key={pIdx} className={`block ${isEn ? 'whitespace-nowrap' : ''}`}>
                                    {person}
                                  </span>
                                ))}
                              </div>
                            )}

                            {block.lines && (
                              <div
                                className={`space-y-0.5 leading-[1.45] text-[#fffaf0]/95 ${
                                  isEn
                                    ? 'text-[8.5px] md:text-[10px] tracking-normal'
                                    : 'font-body text-[10px] md:text-[11.5px]'
                                }`}
                              >
                                {block.lines.map((line, lIdx) => (
                                  <p key={lIdx} className={isEn ? 'whitespace-nowrap' : ''}>
                                    {line}
                                  </p>
                                ))}
                              </div>
                            )}

                            {block.trail && (
                              <p
                                className={`leading-[1.45] text-[#fffaf0]/95 pt-0.5 ${
                                  isEn
                                    ? 'text-[8.5px] md:text-[10px] tracking-normal whitespace-nowrap'
                                    : 'font-body text-[10px] md:text-[11.5px]'
                                }`}
                              >
                                {block.trail}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Peacock-feather & flute crown sitting cleanly above the gold lotus arch */}
            <img
              src="./vrindavan/art/peacock-garland-v3.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="family-top-feathers pointer-events-none"
            />

            {/* Falling real petals & peacock feather */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
            >
              {FALLING_ITEMS.map((item, idx) => (
                <div
                  key={idx}
                  className="feather-fall absolute top-0"
                  style={{
                    left: item.left,
                    animationDuration: `${item.fall}s`,
                    animationDelay: `${item.delay}s`,
                  }}
                >
                  <img
                    src={PETAL_IMAGES[item.src]}
                    alt=""
                    className="feather-sway block select-none"
                    style={{
                      width: item.size,
                      animationDuration: `${item.sway}s`,
                      animationDelay: `${item.delay * 0.7}s`,
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Bottom peacock valance centered cleanly along the bottom border */}
            <img
              src="./vrindavan/art/family-peacock-transition-v7.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="family-bottom-feathers pointer-events-none select-none"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
