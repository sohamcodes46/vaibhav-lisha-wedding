import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getLocaleCode, formatNumericDate } from '../utils/dateUtils';

const WeddingContext = createContext(null);

function getInitialLanguage(data) {
  const supported = new Set((data.languages || []).map((l) => l.code));
  if (typeof window !== 'undefined') {
    const queryLang = new URLSearchParams(window.location.search).get('lang');
    if (queryLang && supported.has(queryLang)) return queryLang;

    const docDefault = document.documentElement.dataset.defaultLang;
    if (docDefault && supported.has(docDefault)) return docDefault;

    if (/(?:^|\/)guj?(?:\/|$)/.test(window.location.pathname) && supported.has('gu')) {
      return 'gu';
    }
  }
  return data.languages?.[0]?.code || 'en';
}

export function WeddingProvider({ data, children }) {
  const [language, setLanguage] = useState(() => getInitialLanguage(data));

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const localized = data.localized?.[language] || {};

  const details = {
    names: localized.names || data.names,
    parents: localized.parents || data.parents,
    venueName: localized.venueName || data.venue.name,
    venueCity: localized.venueCity || data.venue.city,
    venueRegion: localized.venueRegion || data.venue.region,
    joiner: localized.joiner || data.joiner || ' & ',
  };

  const formatDateFull = useCallback(
    (dateStr) => {
      if (language === 'gu') return formatNumericDate(dateStr);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const locale = getLocaleCode(language);
      return dt.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
    },
    [language]
  );

  const formatDateDay = useCallback(
    (dateStr) => {
      if (language === 'gu') return formatNumericDate(dateStr);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const locale = getLocaleCode(language);
      return dt.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
    },
    [language]
  );

  const t = useCallback(
    (key) => {
      const dict = data.copy?.[language] || data.copy?.en || {};
      let str = dict[key] ?? data.copy?.en?.[key] ?? key;
      const couple = details.names.join(details.joiner);
      const weddingFull = formatDateFull(data.date);
      const weddingDay = formatDateDay(data.date);
      const replyByDate = data.rsvp?.replyBy ? formatDateDay(data.rsvp.replyBy) : '';

      return str
        .replaceAll('{couple}', couple)
        .replaceAll('{venueName}', details.venueName)
        .replaceAll('{venueCity}', details.venueCity)
        .replaceAll('{venueRegion}', details.venueRegion)
        .replaceAll('{date}', weddingDay)
        .replaceAll('{weddingFull}', weddingFull)
        .replaceAll('{weddingDay}', weddingDay)
        .replaceAll('{replyByDate}', replyByDate);
    },
    [data, language, details, formatDateFull, formatDateDay]
  );

  return (
    <WeddingContext.Provider
      value={{
        data,
        language,
        setLanguage,
        details,
        t,
        formatDateFull,
        formatDateDay,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWedding must be used inside WeddingProvider');
  return ctx;
}
