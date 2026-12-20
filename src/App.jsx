import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import { AmbientFlutePlayer } from './utils/audio';
import { assetUrl, resolveConfigAssets } from './utils/assetUrl';
import { IntroEnvelope } from './components/IntroEnvelope';
import { HeroSection } from './components/HeroSection';
import {
  AutoScrollButton,
  LanguageSwitcher,
  MusicButton,
} from './components/FloatingControls';

const StorySection = lazy(() =>
  import('./components/StorySection').then((m) => ({ default: m.StorySection }))
);
const CelebrationSection = lazy(() =>
  import('./components/CelebrationSection').then((m) => ({ default: m.CelebrationSection }))
);
const ScheduleSection = lazy(() =>
  import('./components/ScheduleSection').then((m) => ({ default: m.ScheduleSection }))
);
const FamiliesSection = lazy(() =>
  import('./components/FamiliesSection').then((m) => ({ default: m.FamiliesSection }))
);
const VenuesSection = lazy(() =>
  import('./components/VenuesSection').then((m) => ({ default: m.VenuesSection }))
);
const FooterSection = lazy(() =>
  import('./components/FooterSection').then((m) => ({ default: m.FooterSection }))
);

function InvitationContent() {
  const { data, details } = useWedding();
  const { sections, features } = data;
  const [entered, setEntered] = useState(!sections.intro);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [heroStarted, setHeroStarted] = useState(false);
  const audioRef = useRef(null);
  const synthRef = useRef(null);
  const userToggledMusicRef = useRef(false);

  const [name1, name2] = details.names;

  useEffect(() => {
    if (entered) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [entered]);

  useEffect(() => {
    return () => {
      synthRef.current?.pause();
    };
  }, []);

  const startMusic = useCallback(() => {
    if (!features.music) return;
    if (data.media?.music && audioRef.current) {
      if (!audioRef.current.paused) {
        setMusicPlaying(true);
        return;
      }
      audioRef.current.volume = 0.5;
      audioRef.current
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
      return;
    }
    if (!synthRef.current) synthRef.current = new AmbientFlutePlayer();
    synthRef.current
      .start()
      .then(() => setMusicPlaying(true))
      .catch(() => setMusicPlaying(false));
  }, [features.music, data.media?.music]);

  useEffect(() => {
    if (!features.music || userToggledMusicRef.current) return;
    startMusic();
  }, [features.music, startMusic]);

  useEffect(() => {
    if (!features.music || musicPlaying || userToggledMusicRef.current) return;
    const onFirstGesture = (e) => {
      if (userToggledMusicRef.current) return;
      if (e.target instanceof Element && e.target.closest('button, a')) return;
      startMusic();
    };
    window.addEventListener('touchstart', onFirstGesture, { passive: true });
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('click', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onFirstGesture);
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('click', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [features.music, musicPlaying, startMusic]);

  function toggleMusic() {
    userToggledMusicRef.current = true;
    if (data.media?.music && audioRef.current) {
      if (audioRef.current.paused) {
        startMusic();
      } else {
        audioRef.current.pause();
        setMusicPlaying(false);
      }
      return;
    }
    if (!synthRef.current) synthRef.current = new AmbientFlutePlayer();
    if (musicPlaying) {
      synthRef.current.pause();
      setMusicPlaying(false);
    } else {
      startMusic();
    }
  }

  return (
    <>
      {entered && (
        <main className="bg-background text-foreground overflow-x-hidden">
          {features.languageSwitch && <LanguageSwitcher />}
          {sections.hero && (
            <HeroSection
              name1={name1}
              name2={name2}
              onStarted={() => setHeroStarted(true)}
            />
          )}
          <Suspense fallback={null}>
            {sections.story && <StorySection name1={name1} name2={name2} />}
            {sections.celebration && <CelebrationSection />}
            {sections.schedule && <ScheduleSection />}
            {sections.families && <FamiliesSection />}
            {sections.venues && <VenuesSection />}
            {sections.footer && <FooterSection name1={name1} name2={name2} />}
          </Suspense>
        </main>
      )}

      <AnimatePresence>
        {!entered && (
          <IntroEnvelope
            key="envelope"
            onEnter={() => setEntered(true)}
            onStartMusic={startMusic}
          />
        )}
      </AnimatePresence>

      {features.music && data.media?.music && (
        <audio
          ref={audioRef}
          src={data.media.music}
          preload="auto"
          loop
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
        />
      )}

      {entered && (
        <>
          {features.music && (
            <MusicButton isMuted={!musicPlaying} onToggle={toggleMusic} />
          )}
          {features.autoScroll && (
            <AutoScrollButton
              autoStartWhen={heroStarted || !sections.hero || !data.media?.heroVideo}
            />
          )}
        </>
      )}
    </>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 768);
  const isFramed = new URLSearchParams(window.location.search).has('invitation-frame');

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    fetch(assetUrl('wedding.json'), { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load wedding.json');
        return res.json();
      })
      .then((cfg) => {
        const resolved = resolveConfigAssets(cfg);
        const inviteEvents = document.documentElement.dataset.inviteEvents;
        if (inviteEvents && inviteEvents !== 'all') {
          const allowed = new Set(
            inviteEvents
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          );
          resolved.events = (resolved.events || []).filter((ev) => allowed.has(ev.id));
          if (!resolved.events.some((ev) => (ev.dayOffset ?? 0) === 0)) {
            resolved.sections = { ...resolved.sections, celebration: false };
          }
        }
        document.title = resolved.meta?.title || `${resolved.names.join(' & ')} Wedding`;
        setData(resolved);
      })
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center font-body text-foreground">
        Unable to load invitation configuration. Please refresh.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8ef] text-[#174967] font-body text-sm tracking-[0.2em] uppercase">
        Loading…
      </div>
    );
  }

  if (isDesktop && !isFramed) {
    const url = new URL(window.location.href);
    url.searchParams.set('invitation-frame', '1');
    return (
      <div className="desktop-invitation-shell">
        <iframe
          className="desktop-invitation-frame"
          src={url.href}
          title={
            data.copy?.[data.languages?.[0]?.code || 'en']?.['app.frameTitle'] ||
            'Wedding Invitation'
          }
          allow="autoplay"
        />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <WeddingProvider data={data}>
        <InvitationContent />
      </WeddingProvider>
    </MotionConfig>
  );
}
