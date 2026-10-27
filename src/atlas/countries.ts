export interface Country {
  id: string
  name: string
  lat: number
  lon: number
}

export const COUNTRIES: Country[] = [
  { id: 'ca', name: 'Canada', lat: 56.1, lon: -106.3 },
  { id: 'us', name: 'United States', lat: 39.8, lon: -98.6 },
  { id: 'gb', name: 'United Kingdom', lat: 54.0, lon: -2.5 },
  { id: 'de', name: 'Germany', lat: 51.2, lon: 10.4 },
  { id: 'fr', name: 'France', lat: 46.2, lon: 2.2 },
  { id: 'it', name: 'Italy', lat: 42.8, lon: 12.5 },
  { id: 'br', name: 'Brazil', lat: -14.2, lon: -51.9 },
  { id: 'mx', name: 'Mexico', lat: 23.6, lon: -102.5 },
  { id: 'tr', name: 'Turkey', lat: 39.0, lon: 35.2 },
  { id: 'jp', name: 'Japan', lat: 36.2, lon: 138.3 },
  { id: 'kr', name: 'South Korea', lat: 36.4, lon: 127.8 },
  { id: 'ph', name: 'Philippines', lat: 14.6, lon: 121.0 },
  { id: 'id', name: 'Indonesia', lat: -1.0, lon: 113.5 },
  { id: 'in', name: 'India', lat: 22.0, lon: 79.0 },
  { id: 'au', name: 'Australia', lat: -25.3, lon: 133.8 },
  { id: 'es', name: 'Spain', lat: 40.2, lon: -3.7 },
  { id: 'pt', name: 'Portugal', lat: 39.4, lon: -8.2 },
  { id: 'nl', name: 'Netherlands', lat: 52.1, lon: 5.3 },
  { id: 'be', name: 'Belgium', lat: 50.5, lon: 4.5 },
  { id: 'se', name: 'Sweden', lat: 62.0, lon: 15.0 },
  { id: 'no', name: 'Norway', lat: 64.0, lon: 12.0 },
  { id: 'pl', name: 'Poland', lat: 52.0, lon: 19.4 },
  { id: 'ua', name: 'Ukraine', lat: 49.0, lon: 31.4 },
  { id: 'gr', name: 'Greece', lat: 39.1, lon: 22.0 },
  { id: 'eg', name: 'Egypt', lat: 26.8, lon: 30.8 },
  { id: 'ma', name: 'Morocco', lat: 31.8, lon: -7.1 },
  { id: 'ng', name: 'Nigeria', lat: 9.1, lon: 8.7 },
  { id: 'za', name: 'South Africa', lat: -30.6, lon: 22.9 },
  { id: 'ke', name: 'Kenya', lat: 0.2, lon: 37.9 },
  { id: 'ae', name: 'United Arab Emirates', lat: 24.0, lon: 54.0 },
  { id: 'sa', name: 'Saudi Arabia', lat: 24.0, lon: 45.0 },
  { id: 'il', name: 'Israel', lat: 31.0, lon: 35.0 },
  { id: 'cn', name: 'China', lat: 35.9, lon: 104.2 },
  { id: 'th', name: 'Thailand', lat: 15.9, lon: 100.9 },
  { id: 'vn', name: 'Vietnam', lat: 14.1, lon: 108.3 },
  { id: 'my', name: 'Malaysia', lat: 4.2, lon: 101.9 },
  { id: 'sg', name: 'Singapore', lat: 1.35, lon: 103.82 },
  { id: 'nz', name: 'New Zealand', lat: -38.7, lon: 176.1 },
  { id: 'ar', name: 'Argentina', lat: -38.4, lon: -63.6 },
  { id: 'co', name: 'Colombia', lat: 4.6, lon: -74.3 },
  { id: 'cl', name: 'Chile', lat: -35.7, lon: -71.5 },
  { id: 'pe', name: 'Peru', lat: -9.2, lon: -75.0 },
  { id: 'ie', name: 'Ireland', lat: 53.1, lon: -8.0 },
  { id: 'ch', name: 'Switzerland', lat: 46.8, lon: 8.2 },
  { id: 'at', name: 'Austria', lat: 47.5, lon: 14.5 },
  { id: 'ro', name: 'Romania', lat: 45.9, lon: 24.9 },
  { id: 'cz', name: 'Czechia', lat: 49.8, lon: 15.5 },
  { id: 'fi', name: 'Finland', lat: 64.0, lon: 26.0 },
  { id: 'dk', name: 'Denmark', lat: 56.2, lon: 9.5 },
  { id: 'is', name: 'Iceland', lat: 64.9, lon: -19.0 },
]

export const COUNTRY_BY_ID = new Map(COUNTRIES.map((country) => [country.id, country]))

export function countryName(id: string): string {
  return COUNTRY_BY_ID.get(id)?.name ?? id
}
