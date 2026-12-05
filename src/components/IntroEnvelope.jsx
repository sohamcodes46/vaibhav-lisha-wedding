import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import { HeroCopy } from './HeroSection';

export function IntroEnvelope({ onEnter, onStartMusic }) {
  const { t, data, details } = useWedding();
  const videoRef = useRef(null);
  const [opened, setOpened] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [showHeroCopy, setShowHeroCopy] = useState(false);

  const introVideo = data.media?.introVideo;
  const introPoster = data.media?.introPoster;
  const introOpenImage = data.media?.introOpenImage;
  const [name1, name2] = details.names;

  useEffect(() => {
    if (!opened || introVideo) return;
    const id = setTimeout(onEnter, 1000);
    return () => clearTimeout(id);
  }, [opened, introVideo, onEnter]);

  function handleOpen() {
    if (opened) return;
    setOpened(true);
    onStartMusic?.();
    if (introVideo && videoRef.current) {
      videoRef.current.play().catch(onEnter);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        disabled={opened}
        aria-label={t('envelope.open')}
        className="hindu-envelope"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, pointerEvents: 'none' }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        onClick={handleOpen}
      >
        <img
          src={opened && !introVideo && introOpenImage ? introOpenImage : introPoster}
          alt=""
          draggable={false}
        />

        {introVideo && (
          <video
            ref={videoRef}
            src={introVideo}
            poster={introPoster}
            style={{ opacity: videoPlaying ? 1 : 0 }}
            muted
            playsInline
            preload="auto"
            onTimeUpdate={({ currentTarget }) => {
              if (currentTarget.currentTime > 0.05) setVideoPlaying(true);
              if (
                Number.isFinite(currentTarget.duration) &&
                currentTarget.currentTime >= Math.max(0, currentTarget.duration - 3.2)
              ) {
                setShowHeroCopy(true);
              }
            }}
            onEnded={onEnter}
            onError={() => {
              if (opened) onEnter();
            }}
          />
        )}

        {!opened && (
          <span className="hindu-envelope-label">{t('envelope.open')}</span>
        )}
      </motion.button>

      {showHeroCopy && (
        <motion.div
          className="intro-hero-copy fresco-hindu-hero"
          aria-hidden="true"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        >
          <HeroCopy name1={name1} name2={name2} delaySeconds={0} />
        </motion.div>
      )}
    </>
  );
}
