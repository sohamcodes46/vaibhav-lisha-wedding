import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import {
  formatEventDate,
  formatEventTimeRange,
  getEventLabel,
  getEventVenue,
  getGoogleMapsUrl,
} from '../utils/dateUtils';

const PEACOCK_PIN_URL = './vrindavan/art/peacock-map-pin-v5.webp';

function VenueLeafletMap({ events, selectedId, onSelect, language }) {
  const { t } = useWedding();
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !mapElRef.current) return;

    const map = L.map(mapElRef.current, {
      scrollWheelZoom: false,
      attributionControl: true,
      zoomControl: false,
    });
    mapInstanceRef.current = map;

    L.control
      .zoom({
        position: 'bottomleft',
        zoomInTitle: t('maps.zoomIn'),
        zoomOutTitle: t('maps.zoomOut'),
      })
      .addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Group events by unique venue coordinate so pins don't stack directly on top of one another
    const venueGroups = new Map();
    events.forEach((ev) => {
      const key = ev.coordinates.join(',');
      if (!venueGroups.has(key)) venueGroups.set(key, []);
      venueGroups.get(key).push(ev);
    });

    const bounds = L.latLngBounds(events.map((e) => e.coordinates));
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(bounds, { padding: [44, 52], maxZoom: 14 });
    };

    const markers = markersRef.current;
    venueGroups.forEach((groupEvents) => {
      const primary = groupEvents[0];
      const labels = groupEvents.map((e) => getEventLabel(e, language)).join(' · ');
      const icon = L.icon({
        iconUrl: PEACOCK_PIN_URL,
        iconSize: [38, 44],
        iconAnchor: [19, 42],
        popupAnchor: [0, -38],
        className: 'peacock-venue-marker',
      });

      const popupEl = document.createElement('div');
      popupEl.className = 'venue-map-popup';
      const titleEl = document.createElement('strong');
      titleEl.textContent = getEventVenue(primary, language);
      const eventsEl = document.createElement('span');
      eventsEl.textContent = labels;
      popupEl.append(titleEl, eventsEl);

      const marker = L.marker(primary.coordinates, {
        icon,
        title: `${primary.venue} · ${labels}`,
        alt: primary.venue,
        keyboard: true,
      })
        .addTo(map)
        .bindPopup(popupEl, { closeButton: false, autoPan: false });

      marker.on('click', () => onSelectRef.current(primary.id));
      groupEvents.forEach((ev) => markers.set(ev.id, marker));
    });

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(mapElRef.current);

    return () => {
      ro.disconnect();
      markers.clear();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [events, language, visible, t]);

  useEffect(() => {
    const selectedMarker = markersRef.current.get(selectedId);
    const seen = new Set();
    markersRef.current.forEach((marker) => {
      if (seen.has(marker)) return;
      seen.add(marker);
      const isSelected = marker === selectedMarker;
      const el = marker.getElement();
      el?.classList.toggle('venue-marker-selected', isSelected);
      marker.setZIndexOffset(isSelected ? 500 : 0);
      if (isSelected) {
        marker.openPopup();
        mapInstanceRef.current?.panTo(marker.getLatLng(), { animate: true });
      } else {
        marker.closePopup();
      }
    });
  }, [selectedId, language, visible]);

  return (
    <div
      className="themed-venue-map"
      ref={mapElRef}
      role="region"
      aria-label={t('maps.region')}
    />
  );
}

export function VenuesSection() {
  const { t, language, data } = useWedding();
  const [selectedId, setSelectedId] = useState(data.events[0].id);
  const selected = data.events.find((e) => e.id === selectedId) || data.events[0];

  return (
    <section
      id="venues"
      className="hindu-venues px-6 text-center"
      aria-labelledby="venues-title"
    >
      <motion.div
        className="hindu-venues-inner"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="hindu-map-card">
          <img
            className="venue-painted-border"
            src="./vrindavan/art/venue-frame-v4.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
          />

          <h2 id="venues-title" className="font-display text-[34px] md:text-5xl leading-tight">
            {t('maps.title')}
          </h2>
          <p className="hindu-map-intro font-body">{t('maps.subtitle')}</p>

          <VenueLeafletMap
            events={data.events}
            selectedId={selectedId}
            onSelect={setSelectedId}
            language={language}
          />

          <nav className="venue-event-chips" aria-label={t('maps.label')}>
            {data.events.map((ev) => (
              <button
                key={ev.id}
                type="button"
                aria-pressed={selectedId === ev.id}
                onClick={() => setSelectedId(ev.id)}
              >
                {getEventLabel(ev, language)}
              </button>
            ))}
          </nav>

          <div className="hindu-map-details" aria-live="polite">
            <h3 className="font-display">
              <img
                className="venue-title-pin"
                src={PEACOCK_PIN_URL}
                alt=""
                aria-hidden="true"
              />
              {getEventVenue(selected, language)}
            </h3>
            <p>{selected.address}</p>
            <p>
              {formatEventDate(selected, data.date, language, { weekday: 'long' })} ·{' '}
              {formatEventTimeRange(selected, language)}
            </p>
          </div>

          <div className="hindu-map-actions">
            <a
              href={getGoogleMapsUrl(selected)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('maps.open')}
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
