/**
 * Service area map (Leaflet + OpenStreetMap).
 * The library JS loads only when the footer approaches the viewport,
 * so the map does not affect first-screen performance.
 */
// CSS is static: with inlineStylesheets: 'always' it is inlined into the page (~3.5 KB gzip),
// while a dynamic CSS import would point to a file Astro does not put in dist/.
import 'leaflet/dist/leaflet.css';
import { serviceArea, areaPoints } from '../data/service-area';

const ACCENT = '#F47B20';

async function mountMap(el: HTMLElement) {
  // Page language from <html lang>: town labels on the map use the same language
  const lang = document.documentElement.lang === 'ru' ? 'ru' : 'uk';
  const { default: L } = await import('leaflet');

  // On touch screens one-finger dragging would "eat" page scrolling,
  // so there the map is moved with the +/− buttons. The mouse wheel does not touch the map either.
  const coarse = matchMedia('(pointer: coarse)').matches;

  const map = L.map(el, {
    scrollWheelZoom: false,
    dragging: !coarse,
    zoomSnap: 0.25,
    attributionControl: true,
    zoomControl: false,
  });
  // Zoom buttons in the bottom-left corner: it is empty outside the area there, and town labels are not covered
  L.control
    .zoom({ position: 'bottomleft', zoomInTitle: el.dataset.zoomIn ?? '+', zoomOutTitle: el.dataset.zoomOut ?? '−' })
    .addTo(map);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 16,
    minZoom: 8,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  const area = L.geoJSON(serviceArea as unknown as GeoJSON.Feature, {
    style: {
      color: ACCENT,
      weight: 2,
      opacity: 0.95,
      fillColor: ACCENT,
      fillOpacity: 0.14,
      lineJoin: 'round',
    },
    interactive: false,
  });

  // Set the view (centre + zoom) first, and only then add vector layers:
  // without a view the Leaflet renderer crashes with "Cannot read properties of undefined (reading 'min')"
  // Larger padding on the right: town labels sit to the right of the dots
  const fit = () => map.fitBounds(area.getBounds(), { paddingTopLeft: [16, 28], paddingBottomRight: [72, 16] });
  fit();
  area.addTo(map);

  for (const p of areaPoints) {
    L.circleMarker(p.latlng, {
      radius: p.main ? 6 : 4,
      color: '#10100E',
      weight: 2,
      fillColor: ACCENT,
      fillOpacity: 1,
      interactive: false,
    })
      .bindTooltip(p.name[lang], {
        permanent: true,
        direction: p.dir ?? 'right',
        offset: { left: [-6, 0], top: [0, -6], bottom: [0, 6], right: [6, 0] }[p.dir ?? 'right'] as [number, number],
        className: p.main ? 'map-label map-label--main' : 'map-label',
      })
      .addTo(map);
  }

  // Column width differs between phone and desktop, so adjust the zoom
  new ResizeObserver(() => {
    map.invalidateSize();
    fit();
  }).observe(el);

  el.setAttribute('data-ready', '');
}

export function initAreaMap() {
  const el = document.querySelector<HTMLElement>('[data-area-map]');
  if (!el) return;

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      mountMap(el).catch((err) => {
        console.error('[area-map]', err);
        el.setAttribute('data-failed', '');
      });
    },
    { rootMargin: '400px 0px' },
  );
  io.observe(el);
}
