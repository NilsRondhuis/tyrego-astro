/**
 * Service area: polygon for the footer map and for JSON-LD (areaServed → GeoShape).
 *
 * APPROXIMATE borders: Kyiv + Brovary, Boryspil, Irpin, Bucha, Vyshneve, Obukhiv.
 * How to adjust:
 *   1. Open https://geojson.io and paste the serviceArea object below (JSON tab).
 *   2. Drag the vertices with the mouse.
 *   3. Copy the new coordinates array back here.
 * GeoJSON point format: [longitude, latitude]. The first and last points are identical.
 */
export const serviceArea = {
  type: 'Feature',
  properties: { name: 'Зона виїзду' },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [30.13, 50.56], // beyond Bucha
        [30.27, 50.62],
        [30.45, 50.62], // north of Kyiv
        [30.62, 50.6],
        [30.78, 50.57],
        [30.9, 50.53], // beyond Brovary
        [30.98, 50.44],
        [31.04, 50.35], // beyond Boryspil
        [30.97, 50.27],
        [30.82, 50.2],
        [30.72, 50.1], // Obukhiv
        [30.58, 50.06],
        [30.5, 50.14],
        [30.42, 50.27],
        [30.3, 50.34], // beyond Vyshneve
        [30.18, 50.42],
        [30.13, 50.5],
        [30.13, 50.56],
      ],
    ],
  },
} as const;

/** Towns labelled on the map. [latitude, longitude] is the Leaflet format. */
export const areaPoints: {
  /** Name in both languages; the map uses the one matching <html lang> */
  name: { uk: string; ru: string };
  latlng: [number, number];
  main?: boolean;
  /** label side, if neighbours overlap */
  dir?: 'left' | 'right' | 'top' | 'bottom';
}[] = [
  { name: { uk: 'Київ', ru: 'Киев' }, latlng: [50.4501, 30.5234], main: true },
  { name: { uk: 'Бровари', ru: 'Бровары' }, latlng: [50.511, 30.79] },
  { name: { uk: 'Бориспіль', ru: 'Борисполь' }, latlng: [50.352, 30.955] },
  { name: { uk: 'Ірпінь', ru: 'Ирпень' }, latlng: [50.521, 30.25] },
  { name: { uk: 'Буча', ru: 'Буча' }, latlng: [50.549, 30.221], dir: 'top' },
  { name: { uk: 'Вишневе', ru: 'Вишнёвое' }, latlng: [50.389, 30.37] },
  { name: { uk: 'Обухів', ru: 'Обухов' }, latlng: [50.107, 30.62] },
];

/** Polygon in schema.org GeoShape format: "lat lng lat lng ...", first point = last point. */
export const geoShapePolygon = serviceArea.geometry.coordinates[0].map(([lng, lat]) => `${lat} ${lng}`).join(' ');
