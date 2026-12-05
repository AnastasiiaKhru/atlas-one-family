export interface Country {
  /** ISO 3166-1 alpha-2. The flag file uses this same code. */
  id: string
  name: string
  lat: number
  lon: number
}

export const COUNTRIES: Country[] = [
  { id: 'ca', name: 'Canada', lat: 56.13, lon: -106.35 },
  { id: 'us', name: 'United States', lat: 39.83, lon: -98.58 },
  { id: 'mx', name: 'Mexico', lat: 23.63, lon: -102.55 },
  { id: 'br', name: 'Brazil', lat: -14.24, lon: -51.93 },
  { id: 'ar', name: 'Argentina', lat: -38.42, lon: -63.62 },
  { id: 'co', name: 'Colombia', lat: 4.57, lon: -74.30 },
  { id: 'cl', name: 'Chile', lat: -35.68, lon: -71.54 },
  { id: 'pe', name: 'Peru', lat: -9.19, lon: -75.02 },
  { id: 've', name: 'Venezuela', lat: 6.42, lon: -66.59 },
  { id: 'ec', name: 'Ecuador', lat: -1.83, lon: -78.18 },
  { id: 'uy', name: 'Uruguay', lat: -32.52, lon: -55.77 },
  { id: 'py', name: 'Paraguay', lat: -23.44, lon: -58.44 },
  { id: 'bo', name: 'Bolivia', lat: -16.29, lon: -63.59 },
  { id: 'gb', name: 'United Kingdom', lat: 55.38, lon: -3.44 },
  { id: 'fr', name: 'France', lat: 46.60, lon: 2.30 },
  { id: 'de', name: 'Germany', lat: 51.16, lon: 10.45 },
  { id: 'it', name: 'Italy', lat: 42.83, lon: 12.57 },
  { id: 'es', name: 'Spain', lat: 40.46, lon: -3.75 },
  { id: 'pt', name: 'Portugal', lat: 39.40, lon: -8.22 },
  { id: 'nl', name: 'Netherlands', lat: 52.13, lon: 5.29 },
  { id: 'be', name: 'Belgium', lat: 50.50, lon: 4.47 },
  { id: 'pl', name: 'Poland', lat: 51.92, lon: 19.15 },
  { id: 'ua', name: 'Ukraine', lat: 49.00, lon: 31.40 },
  { id: 'ro', name: 'Romania', lat: 45.94, lon: 24.97 },
  { id: 'gr', name: 'Greece', lat: 39.07, lon: 21.82 },
  { id: 'se', name: 'Sweden', lat: 62.00, lon: 15.00 },
  { id: 'no', name: 'Norway', lat: 64.00, lon: 12.00 },
  { id: 'fi', name: 'Finland', lat: 64.00, lon: 26.00 },
  { id: 'ch', name: 'Switzerland', lat: 46.82, lon: 8.23 },
  { id: 'at', name: 'Austria', lat: 47.52, lon: 14.55 },
  { id: 'ie', name: 'Ireland', lat: 53.14, lon: -7.69 },
  { id: 'cz', name: 'Czechia', lat: 49.82, lon: 15.47 },
  { id: 'hu', name: 'Hungary', lat: 47.16, lon: 19.50 },
  { id: 'rs', name: 'Serbia', lat: 44.02, lon: 21.01 },
  { id: 'al', name: 'Albania', lat: 41.15, lon: 20.17 },
  { id: 'dk', name: 'Denmark', lat: 56.26, lon: 9.50 },
  { id: 'hr', name: 'Croatia', lat: 45.10, lon: 15.20 },
  { id: 'bg', name: 'Bulgaria', lat: 42.73, lon: 25.49 },
  { id: 'sk', name: 'Slovakia', lat: 48.67, lon: 19.70 },
  { id: 'si', name: 'Slovenia', lat: 46.15, lon: 14.99 },
  { id: 'lt', name: 'Lithuania', lat: 55.17, lon: 23.88 },
  { id: 'lv', name: 'Latvia', lat: 56.88, lon: 24.60 },
  { id: 'ee', name: 'Estonia', lat: 58.60, lon: 25.01 },
  { id: 'jp', name: 'Japan', lat: 36.20, lon: 138.25 },
  { id: 'kr', name: 'South Korea', lat: 36.40, lon: 127.80 },
  { id: 'ph', name: 'Philippines', lat: 14.60, lon: 121.00 },
  { id: 'id', name: 'Indonesia', lat: -1.00, lon: 113.50 },
  { id: 'th', name: 'Thailand', lat: 15.87, lon: 100.99 },
  { id: 'vn', name: 'Vietnam', lat: 14.06, lon: 108.28 },
  { id: 'my', name: 'Malaysia', lat: 4.21, lon: 101.98 },
  { id: 'sg', name: 'Singapore', lat: 1.35, lon: 103.82 },
  { id: 'pk', name: 'Pakistan', lat: 30.38, lon: 69.35 },
  { id: 'bd', name: 'Bangladesh', lat: 23.68, lon: 90.36 },
  { id: 'np', name: 'Nepal', lat: 28.39, lon: 84.12 },
  { id: 'lk', name: 'Sri Lanka', lat: 7.87, lon: 80.77 },
  { id: 'tw', name: 'Taiwan', lat: 23.70, lon: 120.96 },
  { id: 'kh', name: 'Cambodia', lat: 12.57, lon: 104.99 },
  { id: 'mn', name: 'Mongolia', lat: 46.86, lon: 103.85 },
  { id: 'la', name: 'Laos', lat: 19.86, lon: 102.50 },
  { id: 'mv', name: 'Maldives', lat: 4.17, lon: 73.51 },
  { id: 'ae', name: 'United Arab Emirates', lat: 24.00, lon: 54.00 },
  { id: 'sa', name: 'Saudi Arabia', lat: 24.00, lon: 45.00 },
  { id: 'qa', name: 'Qatar', lat: 25.35, lon: 51.18 },
  { id: 'kw', name: 'Kuwait', lat: 29.31, lon: 47.48 },
  { id: 'bh', name: 'Bahrain', lat: 26.07, lon: 50.56 },
  { id: 'om', name: 'Oman', lat: 21.47, lon: 55.98 },
  { id: 'tr', name: 'Türkiye', lat: 39.06, lon: 35.24 },
  { id: 'il', name: 'Israel', lat: 31.40, lon: 34.80 },
  { id: 'lb', name: 'Lebanon', lat: 33.85, lon: 35.86 },
  { id: 'iq', name: 'Iraq', lat: 33.22, lon: 43.68 },
  { id: 'za', name: 'South Africa', lat: -30.56, lon: 22.94 },
  { id: 'ng', name: 'Nigeria', lat: 9.08, lon: 8.68 },
  { id: 'ke', name: 'Kenya', lat: 0.02, lon: 37.91 },
  { id: 'eg', name: 'Egypt', lat: 26.82, lon: 30.80 },
  { id: 'ma', name: 'Morocco', lat: 31.79, lon: -7.09 },
  { id: 'gh', name: 'Ghana', lat: 7.95, lon: -1.02 },
  { id: 'tz', name: 'Tanzania', lat: -6.37, lon: 34.89 },
  { id: 'ug', name: 'Uganda', lat: 1.37, lon: 32.29 },
  { id: 'dz', name: 'Algeria', lat: 28.03, lon: 1.66 },
  { id: 'tn', name: 'Tunisia', lat: 33.89, lon: 9.54 },
  { id: 'et', name: 'Ethiopia', lat: 9.15, lon: 40.49 },
  { id: 'sn', name: 'Senegal', lat: 14.50, lon: -14.45 },
  { id: 'cm', name: 'Cameroon', lat: 7.37, lon: 12.35 },
  { id: 'ci', name: "Côte d'Ivoire", lat: 7.54, lon: -5.55 },
  { id: 'zm', name: 'Zambia', lat: -13.13, lon: 27.85 },
  { id: 'zw', name: 'Zimbabwe', lat: -19.02, lon: 29.15 },
  { id: 'rw', name: 'Rwanda', lat: -1.94, lon: 29.87 },
  { id: 'au', name: 'Australia', lat: -25.27, lon: 133.78 },
  { id: 'nz', name: 'New Zealand', lat: -38.70, lon: 176.10 },
  { id: 'fj', name: 'Fiji', lat: -17.80, lon: 178.00 },
  { id: 'pg', name: 'Papua New Guinea', lat: -6.31, lon: 143.96 },
  { id: 'ws', name: 'Samoa', lat: -13.85, lon: -171.75 },
  { id: 'gt', name: 'Guatemala', lat: 15.78, lon: -90.23 },
  { id: 'cr', name: 'Costa Rica', lat: 9.75, lon: -83.75 },
  { id: 'pa', name: 'Panama', lat: 8.54, lon: -80.78 },
  { id: 'sv', name: 'El Salvador', lat: 13.79, lon: -88.90 },
  { id: 'hn', name: 'Honduras', lat: 14.75, lon: -86.24 },
  { id: 'ni', name: 'Nicaragua', lat: 12.87, lon: -85.21 },
  { id: 'do', name: 'Dominican Republic', lat: 18.74, lon: -70.16 },
  { id: 'jm', name: 'Jamaica', lat: 18.11, lon: -77.30 },
  { id: 'tt', name: 'Trinidad and Tobago', lat: 10.69, lon: -61.22 },
  { id: 'bs', name: 'Bahamas', lat: 25.03, lon: -77.40 },
  { id: 'bb', name: 'Barbados', lat: 13.19, lon: -59.54 },
  { id: 'ht', name: 'Haiti', lat: 18.97, lon: -72.29 },

]

export const COUNTRY_BY_ID = new Map(COUNTRIES.map((country) => [country.id, country]))

export const REGIONS: { name: string; ids: string[] }[] = [
  { name: 'North America', ids: ['ca', 'us', 'mx'] },
  { name: 'South America', ids: ['br', 'ar', 'co', 'cl', 'pe', 've', 'ec', 'uy', 'py', 'bo'] },
  { name: 'Europe', ids: ['gb', 'fr', 'de', 'it', 'es', 'pt', 'nl', 'be', 'pl', 'ua', 'ro', 'gr', 'se', 'no', 'fi', 'ch', 'at', 'ie', 'cz', 'hu', 'rs', 'al', 'dk', 'hr', 'bg', 'sk', 'si', 'lt', 'lv', 'ee'] },
  { name: 'Asia', ids: ['jp', 'kr', 'ph', 'id', 'th', 'vn', 'my', 'sg', 'pk', 'bd', 'np', 'lk', 'tw', 'kh', 'mn', 'la', 'mv'] },
  { name: 'Middle East', ids: ['ae', 'sa', 'qa', 'kw', 'bh', 'om', 'tr', 'il', 'lb', 'iq'] },
  { name: 'Africa', ids: ['za', 'ng', 'ke', 'eg', 'ma', 'gh', 'tz', 'ug', 'dz', 'tn', 'et', 'sn', 'cm', 'ci', 'zm', 'zw', 'rw'] },
  { name: 'Oceania', ids: ['au', 'nz', 'fj', 'pg', 'ws'] },
  { name: 'Central America & Caribbean', ids: ['gt', 'cr', 'pa', 'sv', 'hn', 'ni', 'do', 'jm', 'tt', 'bs', 'bb', 'ht'] },
]

export function countryRegions(): { name: string; countries: Country[] }[] {
  return REGIONS.map((region) => ({
    name: region.name,
    countries: region.ids.map((id) => {
      const country = COUNTRY_BY_ID.get(id)
      if (!country) throw new Error(`Missing country ${id}`)
      return country
    }),
  }))
}

export function countryName(id: string): string {
  return COUNTRY_BY_ID.get(id)?.name ?? id
}
