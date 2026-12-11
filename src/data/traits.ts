// Curated sets for prompts the country record does not store.
// Land area is compared with published totals: New Jersey about 22,600 km²,
// metropolitan France about 552,000 km². Borderline countries are left out.

import { COUNTRIES } from './countries.ts'

function setOf(label: string, ids: readonly string[]) {
  const known = new Set(COUNTRIES.map((country) => country.id))
  for (const id of ids) {
    if (!known.has(id)) throw new Error(`${label} lists an unknown country ${id}`)
  }
  return new Set(ids)
}

/** A star, the Southern Cross, or the Star of David is drawn on the flag. */
export const FLAG_STAR = setOf('star', [
  'USA', 'CHN', 'VNM', 'CUB', 'CHL', 'PAN', 'LBR', 'BRA', 'AUS', 'NZL', 'TUR', 'PAK', 'SGP', 'MYS',
  'MAR', 'DZA', 'TUN', 'JOR', 'SYR', 'ISR', 'GHA', 'BFA', 'CMR', 'CAF', 'COD', 'SOM', 'DJI', 'COM',
  'CPV', 'STP', 'MOZ', 'ZWE', 'MMR', 'PRK', 'PHL', 'HND', 'VEN', 'DMA', 'GRD', 'FSM', 'NRU', 'TUV',
  'MHL', 'SLB', 'PNG', 'WSM', 'AZE', 'UZB', 'TJK', 'TKM', 'ETH', 'SSD', 'GNB', 'SEN', 'TGO',
  'SVN', 'BIH',
])

/** Green and yellow both appear. Gold counts as yellow. */
export const FLAG_GREEN_YELLOW = setOf('green-yellow', [
  'BRA', 'JAM', 'SEN', 'MLI', 'GIN', 'CMR', 'COG', 'GAB', 'STP', 'BEN', 'TGO', 'GHA', 'BFA', 'LTU',
  'MMR', 'BOL', 'ETH', 'MRT', 'RWA', 'TZA', 'ZAF', 'ZWE', 'MOZ', 'GNB', 'CPV', 'GRD', 'VCT', 'GUY',
  'MUS', 'LKA',
])

/** An animal is drawn on the flag, including the coat of arms. */
export const FLAG_ANIMAL = setOf('animal', [
  'MEX', 'ALB', 'EGY', 'ZMB', 'KAZ', 'LKA', 'BTN', 'UGA', 'KIR', 'DMA', 'PNG', 'GTM', 'ECU', 'BOL',
  'PER', 'FJI', 'MDA', 'ESP', 'MNE', 'SRB', 'ARM', 'ZWE', 'COL', 'CHL', 'VEN',
])

/** The flag uses exactly two colors. An emblem in those same colors still counts. */
export const FLAG_TWO_COLORS = setOf('two-colors', [
  'POL', 'IDN', 'MCO', 'UKR', 'JPN', 'BGD', 'AUT', 'PER', 'CHE', 'TUR', 'TUN', 'PAK', 'NGA', 'SWE',
  'FIN', 'GRC', 'PLW', 'QAT', 'BHR', 'DNK', 'SGP', 'LVA', 'VAT', 'CAN',
])

/** The whole country is on islands. Australia is left out as a continental country. */
export const ISLAND = setOf('island', [
  'ATG', 'BHS', 'BHR', 'BRB', 'CPV', 'COM', 'CUB', 'CYP', 'DMA', 'DOM', 'FJI', 'GRD', 'HTI', 'ISL',
  'IDN', 'IRL', 'JAM', 'JPN', 'KIR', 'MDG', 'MDV', 'MLT', 'MHL', 'MUS', 'FSM', 'NRU', 'NZL', 'PLW',
  'PHL', 'KNA', 'LCA', 'VCT', 'WSM', 'STP', 'SYC', 'SGP', 'SLB', 'LKA', 'TON', 'TTO', 'TUV', 'GBR',
  'VUT', 'TWN', 'PNG',
])

/** The equator crosses the country. */
export const EQUATOR = setOf('equator', [
  'ECU', 'COL', 'BRA', 'STP', 'GAB', 'COG', 'COD', 'UGA', 'KEN', 'SOM', 'MDV', 'IDN', 'KIR',
])

/** A Mediterranean coastline. */
export const MEDITERRANEAN = setOf('mediterranean', [
  'ESP', 'FRA', 'MCO', 'ITA', 'MLT', 'SVN', 'HRV', 'BIH', 'MNE', 'ALB', 'GRC', 'TUR', 'CYP', 'SYR',
  'LBN', 'ISR', 'PSE', 'EGY', 'LBY', 'TUN', 'DZA', 'MAR',
])

/** Entirely south of the equator. Countries the line crosses are left out. */
export const SOUTHERN = setOf('southern', [
  'AGO', 'ARG', 'AUS', 'BOL', 'BWA', 'BDI', 'CHL', 'COM', 'SWZ', 'FJI', 'LSO', 'MDG', 'MWI', 'MUS',
  'MOZ', 'NAM', 'NRU', 'NZL', 'PNG', 'PRY', 'RWA', 'WSM', 'SYC', 'SLB', 'ZAF', 'TLS', 'TON', 'TUV',
  'URY', 'VUT', 'ZMB', 'ZWE',
])

/** Sovereign island states of the Caribbean. */
export const CARIBBEAN = setOf('caribbean', [
  'ATG', 'BHS', 'BRB', 'CUB', 'DMA', 'DOM', 'GRD', 'HTI', 'JAM', 'KNA', 'LCA', 'VCT', 'TTO',
])

/** Sovereign states of Southeast Asia, including Timor-Leste. */
export const SOUTHEAST_ASIA = setOf('southeast-asia', [
  'BRN', 'KHM', 'IDN', 'LAO', 'MYS', 'MMR', 'PHL', 'SGP', 'THA', 'VNM', 'TLS',
])

/** Land area clearly under New Jersey, about 22,600 km². Close calls are left out. */
export const SMALLER_THAN_NEW_JERSEY = setOf('smaller-than-nj', [
  'VAT', 'MCO', 'NRU', 'TUV', 'SMR', 'LIE', 'MHL', 'KNA', 'MDV', 'MLT', 'GRD', 'VCT', 'SYC', 'BRB',
  'ATG', 'AND', 'PLW', 'LCA', 'FSM', 'SGP', 'TON', 'DMA', 'BHR', 'KIR', 'STP', 'MUS', 'COM', 'WSM',
  'CPV', 'LUX', 'TTO', 'BRN', 'CYP', 'LBN', 'JAM', 'QAT', 'GMB', 'VUT', 'BHS', 'MNE', 'TLS', 'SWZ',
  'KWT', 'FJI', 'SVN', 'SLV',
])

/**
 * Ruled by the Mongol Empire or held as a vassal. Raids that were not kept are left out,
 * including Hungary, Poland, India, Vietnam, and Japan.
 */
export const MONGOL_EMPIRE = setOf('mongol-empire', [
  'MNG', 'CHN', 'PRK', 'KOR', 'KAZ', 'KGZ', 'UZB', 'TJK', 'TKM', 'AFG', 'RUS', 'UKR', 'IRN', 'IRQ',
  'AZE', 'ARM', 'GEO', 'BGR', 'TUR',
])

/** Land area clearly over metropolitan France, about 552,000 km². Close calls are left out. */
export const LARGER_THAN_FRANCE = setOf('larger-than-france', [
  'RUS', 'CAN', 'USA', 'CHN', 'BRA', 'AUS', 'IND', 'ARG', 'KAZ', 'DZA', 'COD', 'SAU', 'MEX', 'IDN',
  'SDN', 'LBY', 'IRN', 'MNG', 'PER', 'TCD', 'NER', 'AGO', 'MLI', 'ZAF', 'COL', 'ETH', 'BOL', 'MRT',
  'EGY', 'TZA', 'NGA', 'VEN', 'PAK', 'NAM', 'MOZ', 'TUR', 'CHL', 'ZMB', 'MMR', 'AFG', 'SOM', 'CAF',
  'UKR', 'MDG', 'BWA', 'KEN',
])
