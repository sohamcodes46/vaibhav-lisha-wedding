export function parseUtcDate(dateStr, offsetDays = 0) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + offsetDays));
}

export function getLocaleCode(language) {
  if (language === 'gu') return 'gu-IN';
  if (language === 'hi') return 'hi-IN';
  return 'en-IN';
}

export function formatEventDate(event, baseDateStr, language, options = {}) {
  const dt = parseUtcDate(baseDateStr, event.dayOffset || 0);
  return dt.toLocaleDateString(getLocaleCode(language), {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    ...options,
  });
}

export function formatEventTime(time24, language) {
  const [hh, mm] = time24.split(':').map(Number);
  const dt = new Date(Date.UTC(2027, 0, 1, hh, mm));
  return dt.toLocaleTimeString(getLocaleCode(language), {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
}

export function formatEventTimeRange(event, language) {
  const start = formatEventTime(event.time, language);
  if (!event.endTime) return start;
  const end = formatEventTime(event.endTime, language);
  return `${start} – ${end}`;
}

export function getEventLabel(event, language) {
  if (language === 'gu') return event.labelGu || event.label;
  if (language === 'hi') return event.labelHi || event.label;
  return event.label;
}

export function getEventVenue(event, language) {
  if (language === 'gu') return event.venueGu || event.venue;
  if (language === 'hi') return event.venueHi || event.venue;
  return event.venue;
}

export function getGoogleMapsUrl({ venue, address, mapQuery, mapUrl }) {
  if (mapUrl) return mapUrl;
  const q = mapQuery || `${venue}, ${address}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
