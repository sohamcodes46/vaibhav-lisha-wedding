import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import { HeroCopy } from './HeroSection';

export function IntroEnvelope({ onEnter, onStartMusic }) {
  const { data, details } = useWedding();
  const videoRef = useRef(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [showHeroCopy, setShowHeroCopy] = useState(false);

  const introVideo = data.media?.introVideo;
  const introPoster = data.media?.introPoster;
  const introOpenImage = data.media?.introOpenImage;
  const [name1, name2] = details.names;

  useEffect(() => {
    if (!introVideo) {
      const id = setTimeout(onEnter, 1000);
      return () => clearTimeout(id);
    }

    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback: if strict power-saving blocks autoplay, tapping opens/advances
      });
    }
  }, [introVideo, onEnter]);

  function handleTapFallback() {
    onStartMusic?.();
    if (introVideo && videoRef.current && videoRef.current.paused) {
      videoRef.current.play().catch(onEnter);
    }
  }

  return (
    <>
      <motion.div
        role="presentation"
        className="hindu-envelope"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, pointerEvents: 'none' }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        onClick={handleTapFallback}
      >
        <img
          src={!introVideo && introOpenImage ? introOpenImage : introPoster}
          alt=""
          draggable={false}
        />

        {introVideo && (
          <video
            ref={videoRef}
            src={introVideo}
            poster={introPoster}
            style={{ opacity: videoPlaying ? 1 : 0 }}
            autoPlay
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
            onError={onEnter}
          />
        )}
      </motion.div>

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
