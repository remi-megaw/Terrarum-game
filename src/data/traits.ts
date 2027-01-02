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

/** 2025 Global Peace Index, ranks 1 through 50. Tied ranks inside that range count. */
export const PEACE_TOP_50 = setOf('peace-top-50', [
  'ISL', 'IRL', 'NZL', 'AUT', 'CHE', 'SGP', 'PRT', 'DNK', 'SVN', 'FIN', 'CZE', 'JPN', 'MYS', 'NLD',
  'CAN', 'BEL', 'HUN', 'AUS', 'HRV', 'DEU', 'BTN', 'LVA', 'LTU', 'EST', 'ESP', 'MUS', 'QAT', 'SVK',
  'BGR', 'GBR', 'KWT', 'NOR', 'ITA', 'MNE', 'SWE', 'POL', 'MNG', 'ROU', 'VNM', 'TWN', 'KOR', 'OMN',
  'BWA', 'TLS', 'GRC', 'ARG', 'LAO', 'URY', 'IDN', 'NAM',
])

/**
 * A Holocene volcano on the country's own land, erupted within the last 12,000 years.
 * A volcano only on a distant overseas territory does not count.
 */
export const ACTIVE_VOLCANO = setOf('active-volcano', [
  'DZA', 'ARG', 'ARM', 'AUS', 'AZE', 'BOL', 'MMR', 'CPV', 'CMR', 'CAN', 'TCD', 'CHL', 'CHN', 'COL',
  'CRI', 'DJI', 'DMA', 'COD', 'ECU', 'SLV', 'GNQ', 'ERI', 'ETH', 'FJI', 'GEO', 'DEU', 'GRC', 'GRD',
  'GTM', 'HND', 'ISL', 'IND', 'IDN', 'IRN', 'ITA', 'JPN', 'JOR', 'KEN', 'MEX', 'MNG', 'NZL', 'NIC',
  'NER', 'PRK', 'NOR', 'PAN', 'PNG', 'PER', 'PHL', 'PRT', 'RUS', 'RWA', 'KNA', 'LCA', 'VCT', 'WSM',
  'SAU', 'SLB', 'KOR', 'ESP', 'SDN', 'SYR', 'TWN', 'TZA', 'TON', 'TUR', 'UGA', 'COM', 'USA', 'VUT',
  'VNM', 'YEM',
])

/**
 * Association football is the most popular sport.
 * Left out when cricket, rugby, baseball, basketball, American football, Australian football,
 * ice hockey, Gaelic games, archery, or wrestling is the clearer favorite.
 */
export const FOOTBALL = setOf('football', [
  'AFG', 'ALB', 'DZA', 'AND', 'AGO', 'ARG', 'ARM', 'AUT', 'AZE', 'BHR', 'BRB', 'BLR', 'BEL', 'BLZ',
  'BEN', 'BOL', 'BIH', 'BWA', 'BRA', 'BRN', 'BGR', 'BFA', 'BDI', 'CPV', 'KHM', 'CMR', 'CAF', 'TCD', 'CIV',
  'CHL', 'CHN', 'COL', 'COM', 'COG', 'COD', 'CRI', 'HRV', 'CYP', 'CZE', 'DNK', 'DJI', 'DMA', 'TLS',
  'ECU', 'EGY', 'SLV', 'GNQ', 'ERI', 'SWZ', 'ETH', 'FRA', 'GAB', 'GMB', 'GEO', 'DEU', 'GHA', 'GRC', 'GRD',
  'GTM', 'GIN', 'GNB', 'HTI', 'HND', 'HUN', 'ISL', 'IDN', 'IRN', 'IRQ', 'ISR', 'ITA', 'JAM', 'JOR', 'KAZ',
  'KEN', 'KIR', 'PRK', 'KOR', 'KWT', 'KGZ', 'LAO', 'LBN', 'LSO', 'LBR', 'LBY', 'LIE', 'LUX', 'MDG',
  'MWI', 'MYS', 'MDV', 'MLI', 'MLT', 'MRT', 'MUS', 'MEX', 'FSM', 'MDA', 'MCO', 'MNE', 'MAR', 'MOZ',
  'MMR', 'NAM', 'NPL', 'NLD', 'NER', 'NGA', 'MKD', 'NOR', 'OMN', 'PLW', 'PSE', 'PNG', 'PRY', 'PER', 'POL',
  'PRT', 'QAT', 'ROU', 'RUS', 'RWA', 'KNA', 'LCA', 'VCT', 'SMR', 'STP', 'SAU', 'SEN', 'SRB', 'SYC',
  'SLE', 'SGP', 'SVK', 'SVN', 'SLB', 'SOM', 'ZAF', 'SSD', 'ESP', 'SDN', 'SUR', 'SWE', 'CHE', 'SYR',
  'TJK', 'TZA', 'THA', 'TGO', 'TUN', 'TUR', 'TKM', 'TUV', 'UGA', 'UKR', 'ARE', 'GBR', 'UNK', 'URY', 'UZB',
  'VUT', 'VNM', 'YEM', 'ZMB', 'ZWE',
])

/** Home to a Seven Wonder of the Ancient World or the 2007 New Seven Wonders. */
export const SEVEN_WONDERS = setOf('seven-wonders', [
  'EGY', 'CHN', 'ITA', 'IND', 'BRA', 'PER', 'MEX', 'GRC', 'JOR', 'TUR', 'IRQ',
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

/**
 * The country's own Olympic team has won a Summer Games gold. Winter medals do not count.
 * Golds won for a former country, such as the Soviet Union or Yugoslavia, are not given to its successors.
 * Hong Kong and Puerto Rico are not countries in this set.
 */
export const SUMMER_GOLD = setOf('summer-gold', [
  'DZA', 'ARG', 'ARM', 'AUS', 'AUT', 'AZE', 'BHS', 'BHR', 'BLR', 'BEL', 'BWA', 'BRA', 'BGR', 'BDI',
  'CMR', 'CAN', 'CHL', 'CHN', 'TWN', 'COL', 'CRI', 'HRV', 'CUB', 'CZE', 'DNK', 'DMA', 'DOM', 'ECU',
  'EGY', 'EST', 'ETH', 'FJI', 'FIN', 'FRA', 'GEO', 'DEU', 'GBR', 'GRC', 'GRD', 'GTM', 'HUN', 'IND',
  'IDN', 'IRN', 'IRL', 'ISR', 'ITA', 'CIV', 'JAM', 'JPN', 'JOR', 'KAZ', 'KEN', 'PRK', 'KOR', 'UNK',
  'LVA', 'LTU', 'LUX', 'MEX', 'MNG', 'MAR', 'MOZ', 'NLD', 'NZL', 'NGA', 'NOR', 'PAK', 'PAN', 'PER',
  'PHL', 'POL', 'PRT', 'QAT', 'ROU', 'RUS', 'LCA', 'SRB', 'SGP', 'SVK', 'SVN', 'ZAF', 'ESP', 'SUR',
  'SWE', 'CHE', 'SYR', 'TJK', 'THA', 'TTO', 'TUN', 'TUR', 'UGA', 'UKR', 'ARE', 'USA', 'URY', 'UZB',
  'VEN', 'VNM', 'ZWE',
])

/** Road traffic keeps left. Territories are not listed separately from the country that governs them. */
export const DRIVES_LEFT = setOf('drives-left', [
  'ATG', 'AUS', 'BHS', 'BGD', 'BRB', 'BTN', 'BWA', 'BRN', 'CYP', 'DMA', 'SWZ', 'FJI', 'GRD', 'GUY',
  'IND', 'IDN', 'IRL', 'JAM', 'JPN', 'KEN', 'KIR', 'LSO', 'MWI', 'MYS', 'MDV', 'MLT', 'MUS', 'MOZ',
  'NAM', 'NRU', 'NPL', 'NZL', 'PAK', 'PNG', 'KNA', 'LCA', 'VCT', 'WSM', 'SYC', 'SGP', 'SLB', 'ZAF',
  'LKA', 'SUR', 'TZA', 'THA', 'TLS', 'TON', 'TTO', 'TUV', 'UGA', 'GBR', 'ZMB', 'ZWE',
])

/**
 * No red, white, or blue anywhere on the flag, emblems included. Maroon counts as red.
 * Bhutan’s dragon is white, and Mauritania added red bands in 2017, so Jamaica is the only one.
 */
export const FLAG_NO_RED_WHITE_BLUE = setOf('flag-no-red-white-blue', ['JAM'])

/**
 * More than one standard civil time. Daylight saving is not a second zone.
 * Unofficial local times are left out, so China and Ukraine are not included.
 * Overseas territory is included, so France, the United Kingdom, Denmark, and the Netherlands are.
 */
export const MULTIPLE_TIME_ZONES = setOf('multiple-time-zones', [
  'RUS', 'FRA', 'USA', 'GBR', 'AUS', 'CAN', 'BRA', 'MEX', 'DNK', 'CHL', 'IDN', 'KIR', 'NZL', 'NLD',
  'ESP', 'FSM', 'PRT', 'COD', 'ECU', 'MNG', 'PNG',
])

/**
 * The English country name changed in 1950 or later. A colonial name replaced at independence counts.
 * A change of state title that left the country name in place does not. Iran (1935) and Thailand (1949)
 * are before this line.
 */
export const RENAMED_SINCE_1950 = setOf('renamed-since-1950', [
  'BEN', 'BFA', 'LKA', 'MMR', 'SWZ', 'MKD', 'COD', 'KHM', 'WSM', 'TUR', 'CPV', 'CIV',
  'GHA', 'MWI', 'ZMB', 'BWA', 'LSO', 'BGD', 'BLZ', 'GNB', 'DJI', 'KIR', 'TUV', 'VUT', 'ZWE', 'NAM',
  'TLS', 'MLI', 'CAF', 'GUY', 'TZA',
])

/**
 * A current or former head of state or government was assassinated in 1900 or later.
 * Judicial executions are left out. Colonial governors are left out. Leaders of unrecognized
 * breakaway governments are left out.
 */
export const ASSASSINATED_LEADER = setOf('assassinated-leader', [
  'ITA', 'USA', 'SRB', 'BGR', 'IRN', 'PRT', 'EGY', 'RUS', 'DOM', 'ESP', 'SLV', 'MEX', 'GRC', 'HTI',
  'AFG', 'JPN', 'IRL', 'POL', 'FRA', 'PER', 'ROU', 'AUT', 'BOL', 'MMR', 'YEM', 'SYR', 'VEN', 'JOR',
  'PAK', 'PAN', 'NIC', 'GTM', 'IRQ', 'LKA', 'ETH', 'BDI', 'TGO', 'VNM', 'BTN', 'NGA', 'ZAF', 'SOM',
  'MDG', 'SAU', 'TCD', 'KHM', 'BGD', 'COG', 'COM', 'GNB', 'KOR', 'LBR', 'SWE', 'BFA', 'DZA', 'RWA',
  'ISR', 'NER', 'ARM', 'COD', 'NPL', 'LBY', 'UKR', 'LBN', 'IND', 'GRD', 'PLW',
])

/** Land area clearly over metropolitan France, about 552,000 km². Close calls are left out. */
export const LARGER_THAN_FRANCE = setOf('larger-than-france', [
  'RUS', 'CAN', 'USA', 'CHN', 'BRA', 'AUS', 'IND', 'ARG', 'KAZ', 'DZA', 'COD', 'SAU', 'MEX', 'IDN',
  'SDN', 'LBY', 'IRN', 'MNG', 'PER', 'TCD', 'NER', 'AGO', 'MLI', 'ZAF', 'COL', 'ETH', 'BOL', 'MRT',
  'EGY', 'TZA', 'NGA', 'VEN', 'PAK', 'NAM', 'MOZ', 'TUR', 'CHL', 'ZMB', 'MMR', 'AFG', 'SOM', 'CAF',
  'UKR', 'MDG', 'BWA', 'KEN',
])

/**
 * A coast on the Atlantic, including the Caribbean, the Gulf of Mexico, and the North Sea.
 * A coast on only the Mediterranean, the Baltic, or the Black Sea does not count.
 */
export const ATLANTIC = setOf('atlantic', [
  'AGO', 'ATG', 'ARG', 'BHS', 'BRB', 'BEL', 'BLZ', 'BEN', 'BRA', 'CMR', 'CAN', 'CPV', 'COL', 'CRI',
  'CUB', 'COD', 'DNK', 'DMA', 'DOM', 'GNQ', 'FRA', 'GAB', 'GMB', 'DEU', 'GHA', 'GRD', 'GTM', 'GIN',
  'GNB', 'GUY', 'HTI', 'HND', 'ISL', 'IRL', 'CIV', 'JAM', 'LBR', 'MRT', 'MEX', 'MAR', 'NAM', 'NLD',
  'NIC', 'NGA', 'NOR', 'PAN', 'PRT', 'COG', 'KNA', 'LCA', 'VCT', 'STP', 'SEN', 'SLE', 'ZAF', 'ESP',
  'SUR', 'TGO', 'TTO', 'GBR', 'USA', 'URY', 'VEN',
])

/** Readable words on the national flag, including a motto in the coat of arms. */
export const FLAG_WORDS = setOf('flag-words', [
  'AFG', 'AND', 'BLZ', 'BRA', 'BRN', 'CRI', 'DOM', 'EGY', 'SLV', 'GNQ', 'GTM', 'HTI', 'IRN', 'IRQ',
  'MLT', 'NIC', 'PRY', 'SMR', 'SAU', 'ESP', 'VEN',
])

/** A monarch is the head of state in 2026. Commonwealth realms count. Barbados does not. */
export const MONARCHY = setOf('monarchy', [
  'AND', 'ATG', 'AUS', 'BHS', 'BHR', 'BEL', 'BLZ', 'BTN', 'BRN', 'KHM', 'CAN', 'DNK', 'SWZ', 'GRD',
  'JAM', 'JPN', 'JOR', 'KWT', 'LSO', 'LIE', 'LUX', 'MYS', 'MCO', 'MAR', 'NLD', 'NZL', 'NOR', 'OMN',
  'PNG', 'QAT', 'KNA', 'LCA', 'VCT', 'SAU', 'SLB', 'ESP', 'SWE', 'THA', 'TON', 'TUV', 'ARE', 'GBR',
  'VAT',
])

/** No white anywhere on the national flag, including the emblem. */
export const FLAG_NO_WHITE = setOf('flag-no-white', [
  'ALB', 'AGO', 'ARM', 'BHS', 'BGD', 'BRB', 'BEL', 'BEN', 'BOL', 'BFA', 'CMR', 'TCD', 'CHN', 'COL',
  'COG', 'COD', 'ERI', 'ETH', 'GAB', 'DEU', 'GHA', 'GRD', 'GIN', 'GNB', 'JAM', 'KAZ', 'KGZ', 'LIE',
  'LTU', 'MKD', 'MWI', 'MLI', 'MRT', 'MUS', 'MDA', 'MNG', 'MNE', 'MAR', 'PLW', 'ROU', 'RWA', 'VCT',
  'STP', 'SEN', 'LKA', 'SWE', 'TZA', 'UKR', 'VUT', 'VNM', 'ZMB',
])

/**
 * Four or more colors on the national flag, emblem included.
 * Two shades of one color count once. Gold counts as yellow. Maroon counts as red.
 * Afghanistan’s current flag is black and white, so it is left out.
 */
export const FLAG_OVER_THREE_COLORS = setOf('flag-over-three', [
  'AND', 'ATG', 'AZE', 'BLZ', 'BRA', 'BRN', 'CAF', 'CPV', 'COM', 'CRI', 'HRV', 'DJI', 'DMA', 'DOM',
  'TLS', 'ECU', 'EGY', 'SLV', 'GNQ', 'ERI', 'SWZ', 'ETH', 'FJI', 'GMB', 'GHA', 'GTM', 'GNB', 'GUY',
  'HTI', 'IND', 'IRQ', 'JOR', 'KEN', 'KIR', 'KOR', 'KWT', 'LSO', 'LBY', 'MYS', 'MUS', 'MEX',
  'MDA', 'MNE', 'MOZ', 'MMR', 'NAM', 'NIC', 'PSE', 'PNG', 'PRY', 'PHL', 'KNA', 'LCA', 'STP', 'SMR',
  'SYC', 'SVN', 'SLB', 'ZAF', 'SSD', 'ESP', 'LKA', 'SDN', 'SUR', 'SYR', 'TJK', 'TZA', 'TGO',
  'TKM', 'TUV', 'UGA', 'ARE', 'UZB', 'VUT', 'VEN', 'ZMB', 'ZWE',
])

/** A gold medal at the Winter Olympics, through Milano Cortina 2026. */
export const WINTER_GOLD = setOf('winter-gold', [
  'AUS', 'AUT', 'BLR', 'BEL', 'BRA', 'BGR', 'CAN', 'CHN', 'HRV', 'CZE', 'EST', 'FIN', 'FRA', 'DEU',
  'GBR', 'HUN', 'ITA', 'JPN', 'KAZ', 'LVA', 'LIE', 'NLD', 'NZL', 'NOR', 'POL', 'RUS', 'SVK', 'SVN',
  'KOR', 'ESP', 'SWE', 'CHE', 'UKR', 'USA', 'UZB',
])

/**
 * A named desert on the country’s own land.
 * Sand dunes only nicknamed deserts, and polar ice, are left out.
 */
export const DESERT = setOf('desert', [
  'AFG', 'DZA', 'AGO', 'ARG', 'AUS', 'BWA', 'TCD', 'CHL', 'CHN', 'COL', 'DJI', 'EGY', 'ERI', 'ETH',
  'IND', 'IDN', 'IRN', 'IRQ', 'ISR', 'JOR', 'KAZ', 'KEN', 'KWT', 'LBY', 'MLI', 'MRT', 'MEX', 'MNG',
  'MAR', 'NAM', 'NER', 'OMN', 'PAK', 'PSE', 'PER', 'QAT', 'RUS', 'SAU', 'SEN', 'SOM', 'ZAF', 'ESP',
  'SDN', 'SYR', 'TUN', 'TUR', 'TKM', 'UKR', 'ARE', 'USA', 'UZB', 'VEN', 'YEM',
])

/** Head of state or head of government in office in December 2026. Governors-general are left out. */
export const FEMALE_LEADER = setOf('female-leader', [
  'BRB', 'BIH', 'BGR', 'CRI', 'DNK', 'DMA', 'EST', 'ISL', 'IND', 'IRL', 'ITA', 'JPN', 'UNK', 'LIE',
  'MLT', 'MHL', 'MEX', 'MDA', 'MAR', 'NAM', 'MKD', 'PER', 'SVN', 'SUR', 'TZA', 'TTO', 'TUN', 'VAT',
  'VEN', 'COD',
])

/** A union republic that became a sovereign state when the Soviet Union dissolved in 1991. */
export const SOVIET_INDEPENDENCE = setOf('soviet-independence', [
  'ARM', 'AZE', 'BLR', 'EST', 'GEO', 'KAZ', 'KGZ', 'LVA', 'LTU', 'MDA', 'RUS', 'TJK', 'TKM', 'UKR',
  'UZB',
])

/**
 * World Bank low-income or lower-middle-income economies for the current fiscal year.
 * There is no official "third world" list. Upper-middle-income countries are left out.
 */
export const DEVELOPING_INCOME = setOf('developing-income', [
  'AFG', 'BFA', 'BDI', 'CAF', 'TCD', 'COD', 'ERI', 'ETH', 'GMB', 'GNB', 'PRK', 'LBR', 'MDG', 'MWI',
  'MLI', 'MOZ', 'NER', 'RWA', 'SLE', 'SOM', 'SSD', 'SDN', 'SYR', 'UGA', 'YEM',
  'AGO', 'BGD', 'BEN', 'BTN', 'BOL', 'KHM', 'CMR', 'COM', 'COG', 'CIV', 'DJI', 'EGY', 'SWZ', 'GHA',
  'GIN', 'HTI', 'HND', 'IND', 'KEN', 'KIR', 'KGZ', 'LAO', 'LBN', 'LSO', 'MRT', 'MAR', 'MMR', 'NAM',
  'NPL', 'NIC', 'NGA', 'PAK', 'PNG', 'STP', 'SEN', 'SLB', 'TJK', 'TZA', 'TLS', 'TGO', 'TUN', 'UZB',
  'VUT', 'VEN', 'PSE', 'ZMB', 'ZWE',
])

/**
 * Any vertical stripe or vertical band on the national flag, including a hoist band
 * beside horizontal stripes. An emblem on the band still counts.
 * A cross, a saltire, or a triangle is not a stripe.
 */
export const FLAG_VERTICAL = setOf('flag-vertical', [
  'DZA', 'AND', 'BHR', 'BRB', 'BLR', 'BEL', 'BEN', 'CMR', 'CAN', 'CAF', 'TCD', 'CIV', 'FRA', 'GTM',
  'GIN', 'GNB', 'IRL', 'ITA', 'KAZ', 'MDG', 'MLI', 'MLT', 'MEX', 'MDA', 'MNG', 'NGA', 'OMN', 'PAK',
  'PER', 'PRT', 'QAT', 'ROU', 'SEN', 'LKA', 'VCT', 'TKM', 'ARE', 'VAT', 'ZMB',
])

/**
 * The common Middle East: the Arabian Peninsula, the Levant, Egypt, Iran, and Turkey.
 * Cyprus and the Caucasus are left out.
 */
export const MIDDLE_EAST = setOf('middle-east', [
  'BHR', 'EGY', 'IRN', 'IRQ', 'ISR', 'JOR', 'KWT', 'LBN', 'OMN', 'PSE', 'QAT', 'SAU', 'SYR', 'TUR',
  'ARE', 'YEM',
])

/**
 * Countries World Population Review lists as bordering two or more of the five oceans in 2026.
 * The Southern Ocean is included. A sea counts for its ocean.
 */
export const TWO_OCEANS = setOf('two-oceans', [
  'ARG', 'AUS', 'CAN', 'CHL', 'COL', 'CRI', 'EGY', 'GTM', 'HND', 'ISL', 'IDN', 'ISR', 'MYS', 'MEX',
  'NIC', 'NOR', 'PAN', 'RUS', 'ZAF', 'THA', 'TLS', 'USA',
])

/**
 * Common leopard, Panthera pardus, extant and resident in the wild (IUCN 2025).
 * Snow leopards and clouded leopards do not count. Possibly extant and possibly extinct countries are left out.
 */
export const COMMON_LEOPARD = setOf('common-leopard', [
  'AFG', 'AGO', 'ARM', 'AZE', 'BGD', 'BEN', 'BTN', 'BWA', 'BFA', 'BDI', 'CMR', 'CAF', 'TCD', 'CHN',
  'COG', 'COD', 'CIV', 'DJI', 'EGY', 'GNQ', 'ERI', 'SWZ', 'ETH', 'GAB', 'GEO', 'GHA', 'GIN', 'GNB',
  'IND', 'IDN', 'IRN', 'IRQ', 'KEN', 'LBR', 'MWI', 'MYS', 'MOZ', 'MMR', 'NAM', 'NPL', 'NER', 'NGA',
  'OMN', 'PAK', 'RUS', 'RWA', 'SEN', 'SOM', 'ZAF', 'SSD', 'LKA', 'SDN', 'TZA', 'THA', 'TKM', 'TUR',
  'UGA', 'YEM', 'ZMB', 'ZWE',
])

/** The national capital stands on an island. Equatorial Guinea’s capital moved inland in 2026. */
export const CAPITAL_ON_ISLAND = setOf('capital-on-island', [
  ...[
    'ATG', 'BHS', 'BHR', 'BRB', 'CPV', 'COM', 'CUB', 'CYP', 'DMA', 'DOM', 'FJI', 'GRD', 'HTI', 'ISL',
    'IDN', 'IRL', 'JAM', 'JPN', 'KIR', 'MDG', 'MDV', 'MLT', 'MHL', 'MUS', 'FSM', 'NRU', 'NZL', 'PLW',
    'PHL', 'KNA', 'LCA', 'VCT', 'WSM', 'STP', 'SYC', 'SGP', 'SLB', 'LKA', 'TON', 'TTO', 'TUV', 'GBR',
    'VUT', 'TWN', 'PNG',
  ],
  'DNK', 'SWE', 'GMB', 'ARE', 'TLS',
])

/**
 * A summit inside the borders, counting a peak on the border, exceeds 5,000 meters.
 * Venezuela’s highest peak and Indonesia’s Puncak Jaya fall short.
 */
export const PEAK_OVER_5000 = setOf('peak-over-5000', [
  'AFG', 'ARG', 'BTN', 'BOL', 'CAN', 'CHL', 'CHN', 'COL', 'COD', 'ECU', 'GEO', 'IND', 'IRN', 'KAZ',
  'KEN', 'KGZ', 'MEX', 'MMR', 'NPL', 'PAK', 'PER', 'RUS', 'TJK', 'TZA', 'TUR', 'UGA', 'USA',
])

/**
 * Won a men’s FIFA World Cup finals match through 2026, in regular or extra time.
 * Qualifiers do not count. A penalty shoot-out is a draw, not a win.
 * England, Scotland, Wales, and Northern Ireland count for the United Kingdom.
 * East Germany counts for Germany, the Soviet Union for Russia, and Yugoslavia for Serbia.
 */
export const WORLD_CUP_WIN = setOf('world-cup-win', [
  'DZA', 'ARG', 'AUS', 'AUT', 'BEL', 'BIH', 'BRA', 'BGR', 'CMR', 'CAN', 'CHL', 'COL', 'COD', 'CRI',
  'CIV', 'HRV', 'CUB', 'CZE', 'DNK', 'ECU', 'EGY', 'FRA', 'DEU', 'GHA', 'GRC', 'HUN', 'IRN', 'IRL',
  'ITA', 'JAM', 'JPN', 'MEX', 'MAR', 'NLD', 'NGA', 'PRK', 'NOR', 'PRY', 'PER', 'POL', 'PRT', 'ROU',
  'RUS', 'SAU', 'SEN', 'SRB', 'SVK', 'SVN', 'ZAF', 'KOR', 'ESP', 'SWE', 'CHE', 'TUN', 'TUR', 'UKR',
  'GBR', 'USA', 'URY',
])

export const ONGOING_CONFLICT = setOf('ongoing-conflict', [
  'RUS', 'UKR', 'ISR', 'PSE', 'IRN',
  'AFG', 'SYR', 'IRQ', 'SDN', 'YEM', 'LBN',
  'SOM', 'PAK', 'MMR', 'ETH', 'NGA', 'HTI', 'COD',
  'LBY', 'SSD', 'COL', 'MLI', 'NER', 'CAF', 'MOZ',
  'BFA',
])

/**
 * Breeding populations in the wild. Zoos do not count, and vagrants that only
 * wash ashore do not count. A colony on territory the game does not list
 * separately counts for the country that governs it.
 */
export const WILD_PENGUINS = setOf('wild-penguins', [
  'ARG', 'AUS', 'CHL', 'ECU', 'FRA', 'GBR', 'NAM', 'NZL', 'NOR', 'PER', 'ZAF',
])

/**
 * A glacier that still exists, not seasonal snow. Venezuela and Slovenia are
 * left out because their last glaciers lost that status. Germany still has
 * glaciers in the Bavarian Alps. Greenland counts for Denmark, South Georgia
 * for the United Kingdom, and Heard Island for Australia.
 */
export const HAS_GLACIER = setOf('glacier', [
  'AFG', 'ALB', 'ARG', 'AUS', 'AUT', 'AZE', 'BTN', 'BOL', 'CAN', 'CHL', 'CHN', 'COL', 'DNK', 'ECU',
  'FRA', 'DEU', 'GBR', 'GEO', 'IND', 'IDN', 'IRN', 'ISL', 'ITA', 'JPN', 'KAZ', 'KEN', 'KGZ', 'MEX',
  'MNG', 'MNE', 'MMR', 'NPL', 'NZL', 'NOR', 'PAK', 'PER', 'RUS', 'ESP', 'SWE', 'CHE', 'TJK', 'TZA',
  'TUR', 'UGA', 'USA', 'UZB',
])

/**
 * At least one Taco Bell open in December 2026. Closed markets and announced
 * locations do not count. Guam and Puerto Rico count for the United States.
 */
export const TACO_BELL = setOf('taco-bell', [
  'AUS', 'BIH', 'BRA', 'CAN', 'CHL', 'CHN', 'COL', 'CRI', 'CYP', 'DEU', 'DOM', 'ESP', 'FIN', 'GBR',
  'GRC', 'GTM', 'IDN', 'IND', 'IRL', 'JPN', 'KOR', 'KWT', 'LKA', 'MDA', 'MYS', 'NLD', 'NZL', 'PAN',
  'PER', 'PHL', 'POL', 'PRT', 'ROU', 'SAU', 'SLV', 'SRB', 'SWE', 'THA', 'USA',
])

/**
 * Exactly two colors on the national flag. White counts. A color in an emblem
 * or coat of arms counts, and shades of one color count as one. Malta’s George
 * Cross and the Vatican arms add another color. Peru’s national flag is the
 * plain red-and-white triband.
 */
export const FLAG_EXACTLY_TWO = setOf('flag-exactly-two', [
  'ALB', 'AUT', 'BGD', 'BHR', 'CAN', 'CHE', 'CHN', 'DNK', 'FIN', 'FSM', 'GEO', 'GRC', 'HND', 'IDN',
  'ISR', 'JPN', 'KAZ', 'KGZ', 'LVA', 'MAR', 'MCO', 'MKD', 'NGA', 'PAK', 'PER', 'PLW', 'POL', 'QAT',
  'SAU', 'SGP', 'SOM', 'SWE', 'TON', 'TUN', 'TUR', 'UKR', 'VNM',
])

/**
 * Licence to Locate filming countries for official Eon Bond films.
 * A territory counts for the country that governs it. England, Scotland,
 * Wales, and Northern Ireland count for the United Kingdom.
 */
export const BOND_FILMED = setOf('bond-filmed', [
  'GBR', 'ITA', 'USA', 'CHE', 'JAM', 'AUT', 'FRA', 'TUR', 'BHS', 'JPN', 'ESP', 'MAR', 'MEX', 'CZE',
  'THA', 'GRC', 'PRT', 'DEU', 'IND', 'CHN', 'EGY', 'BRA', 'PAN', 'NOR', 'MCO', 'CHL', 'ISL', 'NLD',
  'RUS', 'CAN', 'GTM', 'AZE', 'VAT', 'DNK',
])

/**
 * Individual Nobel Peace Prize laureates, by nationality rather than birthplace.
 * Organizations do not count. Austria-Hungary counts for Austria, North Vietnam
 * for Vietnam, and Soviet laureates for Russia.
 */
export const NOBEL_PEACE = setOf('nobel-peace', [
  'ARG', 'AUT', 'BEL', 'BGD', 'BLR', 'CAN', 'CHE', 'CHN', 'COD', 'COL', 'CRI', 'DEU', 'DNK', 'EGY',
  'ETH', 'FIN', 'FRA', 'GBR', 'GHA', 'GTM', 'IND', 'IRL', 'IRN', 'IRQ', 'ISR', 'ITA', 'JPN', 'KEN',
  'KOR', 'LBR', 'MEX', 'MMR', 'NLD', 'NOR', 'PAK', 'PHL', 'POL', 'PSE', 'RUS', 'SWE', 'TLS', 'USA',
  'VEN', 'VNM', 'YEM', 'ZAF',
])

/**
 * The 50 most polluted countries in the IQAir 2025 World Air Quality Report,
 * population-weighted annual PM2.5. Countries with no 2025 measurement are left out.
 */
export const AIR_QUALITY_WORST_50 = setOf('air-quality-50', [
  'ARE', 'ARM', 'BGD', 'BHR', 'BIH', 'CHN', 'CMR', 'COD', 'DJI', 'EGY', 'ETH', 'GHA', 'GIN', 'GMB',
  'IDN', 'IND', 'IRN', 'IRQ', 'KAZ', 'KHM', 'KGZ', 'KWT', 'LAO', 'LBY', 'LKA', 'MKD', 'MMR', 'MNG',
  'MEX', 'NGA', 'NPL', 'PAK', 'PER', 'PHL', 'QAT', 'RWA', 'SAU', 'SEN', 'SRB', 'SWZ', 'SYR', 'TCD',
  'THA', 'TJK', 'TUR', 'UGA', 'UZB', 'VNM', 'ZMB', 'ZWE',
])

/**
 * A natural lake that turns pink from salt, algae, or minerals.
 * Salt works built as ponds, including Torrevieja and Aigues-Mortes, are left out.
 */
export const PINK_LAKE = setOf('pink-lake', [
  'AUS', 'AZE', 'BOL', 'CAN', 'IND', 'IRN', 'KAZ', 'MEX', 'ROU', 'RUS', 'SEN', 'TUR', 'TZA', 'UKR', 'USA',
])

/**
 * Modern countries whose land was administered by the Ottoman Empire or was a
 * long-term vassal. A campaign that did not hold the land is left out.
 */
export const OTTOMAN_EMPIRE = setOf('ottoman', [
  'ALB', 'ARM', 'BGR', 'BIH', 'HRV', 'CYP', 'DZA', 'EGY', 'ERI', 'GEO', 'GRC', 'HUN', 'IRQ', 'ISR',
  'JOR', 'KWT', 'LBN', 'LBY', 'MDA', 'MNE', 'MKD', 'PSE', 'QAT', 'ROU', 'SAU', 'SRB', 'SDN', 'SSD',
  'SYR', 'TUN', 'TUR', 'UKR', 'UNK', 'YEM',
])

/**
 * The 51 United Nations members of 1945, under their current names.
 * Czechoslovakia counts for Czechia and Slovakia. Yugoslavia counts for each
 * successor state the UN library lists. The Soviet Union counts for Russia.
 * Belarus and Ukraine signed on their own.
 */
export const UN_FOUNDING = setOf('un-founding', [
  'ARG', 'AUS', 'BEL', 'BIH', 'BLR', 'BOL', 'BRA', 'CAN', 'CHL', 'CHN', 'COL', 'CRI', 'CUB', 'CZE',
  'DNK', 'DOM', 'ECU', 'EGY', 'ETH', 'FRA', 'GBR', 'GRC', 'GTM', 'HND', 'HRV', 'HTI', 'IND', 'IRN',
  'IRQ', 'LBN', 'LBR', 'LUX', 'MEX', 'MKD', 'MNE', 'NIC', 'NLD', 'NOR', 'NZL', 'PAN', 'PER', 'PHL',
  'POL', 'PRY', 'RUS', 'SAU', 'SLV', 'SRB', 'SVK', 'SVN', 'SYR', 'TUR', 'UKR', 'URY', 'USA', 'VEN',
  'ZAF',
])

/**
 * Communist Crimes’ country list. Short-lived governments are included.
 * Tibet is not a separate country in the game.
 */
export const COMMUNIST_GOVERNMENT = setOf('communist', [
  'AGO', 'ALB', 'ARM', 'AZE', 'BGR', 'BIH', 'BLR', 'CHN', 'COL', 'CUB', 'CZE', 'DEU', 'ESP', 'EST',
  'ETH', 'FIN', 'GEO', 'GRC', 'HRV', 'HUN', 'KAZ', 'KGZ', 'KHM', 'LAO', 'LTU', 'LVA', 'MDA', 'MKD',
  'MNE', 'MNG', 'MOZ', 'NIC', 'NPL', 'PER', 'POL', 'PRK', 'ROU', 'RUS', 'SRB', 'SVK', 'SVN', 'TJK',
  'TKM', 'UKR', 'UZB', 'VNM',
])

/**
 * Countries with coral reefs in the 2001 World Atlas of Coral Reefs.
 * Overseas territory counts for the country that governs it.
 */
export const CORAL_REEF = setOf('coral-reef', [
  'ARE', 'ATG', 'AUS', 'BGD', 'BHR', 'BHS', 'BLZ', 'BRA', 'BRB', 'BRN', 'CHN', 'COL', 'COM', 'CRI',
  'CUB', 'DJI', 'DMA', 'DOM', 'ECU', 'EGY', 'ERI', 'FJI', 'FRA', 'FSM', 'GBR', 'GRD', 'HND', 'HTI',
  'IDN', 'IND', 'IRN', 'ISR', 'JAM', 'JOR', 'JPN', 'KEN', 'KHM', 'KIR', 'KNA', 'KWT', 'LCA', 'LKA',
  'MDG', 'MDV', 'MEX', 'MHL', 'MMR', 'MOZ', 'MUS', 'MYS', 'NIC', 'NLD', 'NRU', 'NZL', 'OMN', 'PAN',
  'PHL', 'PLW', 'PNG', 'QAT', 'SAU', 'SDN', 'SGP', 'SLB', 'SOM', 'SYC', 'THA', 'TON', 'TTO', 'TUV',
  'TWN', 'TZA', 'USA', 'VCT', 'VEN', 'VNM', 'VUT', 'WSM', 'YEM',
])

/** A Miss Universe titleholder from 1952 through 2026. A dethroned winner still counts. */
export const MISS_UNIVERSE = setOf('miss-universe', [
  'AGO', 'ARG', 'AUS', 'BRA', 'BWA', 'CAN', 'CHL', 'COL', 'DEU', 'DNK', 'DOM', 'ESP', 'FIN', 'FRA',
  'GRC', 'IND', 'ISR', 'JPN', 'LBN', 'MEX', 'NAM', 'NIC', 'NLD', 'NOR', 'NZL', 'PAN', 'PER', 'PHL',
  'RUS', 'SWE', 'THA', 'TTO', 'USA', 'VEN', 'ZAF',
])

/**
 * Venture’s Star Wars filming list. A territory counts for the country that governs it.
 */
export const STAR_WARS_FILMED = setOf('star-wars', [
  'AUS', 'BOL', 'CHE', 'ESP', 'GBR', 'GTM', 'HRV', 'IRL', 'ISL', 'ITA', 'JOR', 'MDV', 'NOR', 'THA',
  'TUN', 'USA',
])

/**
 * UNESCO List of World Heritage in Danger, as published after the 2026 committee.
 * Serbia is the State Party for the Medieval Monuments in Kosovo. Kosovo is also
 * an answer, because those monuments stand there. The Old City of Jerusalem is
 * listed on its own and is not counted as Israel or Jordan.
 */
export const HERITAGE_IN_DANGER = setOf('heritage-in-danger', [
  'AFG', 'BOL', 'CAF', 'CIV', 'COD', 'FSM', 'GIN', 'HND', 'IDN', 'IRQ', 'KEN', 'LBN', 'LBY', 'MEX',
  'MLI', 'NER', 'PAN', 'PER', 'PSE', 'ROU', 'SLB', 'SRB', 'SSD', 'SUR', 'SYR', 'TZA', 'UKR', 'UNK',
  'USA', 'UZB', 'VEN', 'YEM',
])

/**
 * No permanent natural river. Seasonal wadis and streams that dry up do not count.
 * A river that forms the border counts, so Liechtenstein is left out.
 * Oman is left out because streams in Dhofar run through the year.
 */
export const NO_PERMANENT_RIVER = setOf('no-river', [
  'ARE', 'BHR', 'DJI', 'KIR', 'KWT', 'LBY', 'MCO', 'MDV', 'MHL', 'MLT', 'NRU', 'QAT', 'SAU', 'TON',
  'TUV', 'VAT', 'YEM',
])

/**
 * A sun or a moon drawn on the national flag, including one inside the coat of arms.
 * A disc counts when the country identifies it as a sun or a moon.
 * India's wheel, South Korea's taegeuk, and a plain civil flag with no arms do not count.
 */
export const FLAG_SUN_OR_MOON = setOf('flag-sun-moon', [
  'ARG', 'ATG', 'AZE', 'BGD', 'BOL', 'BRN', 'COM', 'CRI', 'DZA', 'ECU', 'HRV', 'JPN', 'KAZ', 'KGZ',
  'KIR', 'LAO', 'LBY', 'MDV', 'MKD', 'MNG', 'MRT', 'MWI', 'MYS', 'NAM', 'NER', 'NPL', 'PAK',
  'PHL', 'PLW', 'RWA', 'SGP', 'TKM', 'TUN', 'TUR', 'TWN', 'URY', 'UZB',
])

/**
 * Hosted a Eurovision Song Contest that was held, through 2026.
 * The cancelled 2020 contest does not count. Zagreb 1990 counts for Croatia.
 * The United Kingdom's 2023 contest counts for the United Kingdom.
 * Bulgaria is left out because the 2027 contest has not been held.
 */
export const EUROVISION_HOST = setOf('eurovision-host', [
  'AUT', 'AZE', 'BEL', 'CHE', 'DEU', 'DNK', 'ESP', 'EST', 'FIN', 'FRA', 'GBR', 'GRC', 'HRV', 'IRL',
  'ISR', 'ITA', 'LUX', 'LVA', 'NLD', 'NOR', 'PRT', 'RUS', 'SRB', 'SWE', 'TUR', 'UKR',
])

/**
 * A native monkey species. Apes, lemurs, and other primates that are not monkeys do not count.
 * An introduced population does not count. French Guiana counts for France.
 */
export const NATIVE_MONKEY = setOf('native-monkey', [
  'AFG', 'AGO', 'ARG', 'BDI', 'BEN', 'BFA', 'BGD', 'BLZ', 'BOL', 'BRA', 'BRN', 'BTN', 'BWA', 'CAF',
  'CHN', 'CIV', 'CMR', 'COD', 'COG', 'COL', 'CRI', 'DJI', 'DZA', 'ECU', 'ERI', 'ETH', 'FRA', 'GAB',
  'GHA', 'GIN', 'GMB', 'GNB', 'GNQ', 'GTM', 'GUY', 'HND', 'IDN', 'IND', 'JPN', 'KEN', 'KHM', 'LAO',
  'LBR', 'LKA', 'LSO', 'MAR', 'MEX', 'MLI', 'MMR', 'MOZ', 'MRT', 'MWI', 'MYS', 'NAM', 'NER', 'NGA',
  'NIC', 'NPL', 'PAK', 'PAN', 'PER', 'PHL', 'PRY', 'RWA', 'SAU', 'SDN', 'SEN', 'SGP', 'SLE',
  'SLV', 'SOM', 'SSD', 'SUR', 'SWZ', 'TCD', 'TGO', 'THA', 'TLS', 'TTO', 'TWN', 'TZA', 'UGA', 'VEN',
  'VNM', 'YEM', 'ZAF', 'ZMB', 'ZWE',
])

/**
 * A national legal age below 18 to buy or be served at least one kind of alcoholic drink,
 * without needing a parent or a meal. A country with no legal age is left out.
 * Cyprus is left out because the purchase age is 18. Morocco and Equatorial Guinea are
 * left out because published ages disagree. Antigua and Barbuda is left out because the
 * 2018 licensing amendment sets 18.
 */
export const DRINKING_AGE_UNDER_18 = setOf('drinking-age', [
  'AUT', 'BEL', 'CAF', 'CHE', 'CUB', 'DEU', 'DMA', 'DNK', 'GMB', 'GRD', 'LCA', 'LIE', 'LUX', 'MLT',
  'SMR', 'STP', 'VCT',
])

/**
 * A coastline on the Indian Ocean, including the Red Sea, the Persian Gulf,
 * the Arabian Sea, and the Bay of Bengal. Singapore’s strait counts.
 * Réunion and Mayotte count for France. The British Indian Ocean Territory counts
 * for the United Kingdom. Kenya is included.
 */
export const INDIAN_OCEAN = setOf('indian-ocean', [
  'ARE', 'AUS', 'BGD', 'BHR', 'COM', 'DJI', 'EGY', 'ERI', 'FRA', 'GBR', 'IDN', 'IND', 'IRN', 'IRQ',
  'ISR', 'JOR', 'KEN', 'KWT', 'LKA', 'MDG', 'MDV', 'MMR', 'MOZ', 'MYS', 'OMN', 'PAK', 'QAT', 'SAU',
  'SDN', 'SGP', 'SOM', 'SYC', 'THA', 'TLS', 'TZA', 'YEM', 'ZAF',
])

/**
 * A completed building taller than 300 meters, from the December 2026 country table
 * of buildings 300 meters and taller. Chile is left out because Gran Torre Costanera
 * is exactly 300 meters. Hong Kong counts for China. Taiwan is included.
 */
export const BUILDING_OVER_300 = setOf('building-over-300', [
  'ARE', 'AUS', 'CAN', 'CHN', 'EGY', 'GBR', 'IDN', 'IND', 'ISR', 'JPN', 'KAZ', 'KOR', 'KWT', 'MEX',
  'MYS', 'PHL', 'POL', 'PRK', 'QAT', 'RUS', 'SAU', 'THA', 'TUR', 'TWN', 'USA', 'VNM',
])

/**
 * A wild elephant population, from World Population Review’s 2026 wild-only counts.
 * A remnant population counts, including Senegal. Zoo elephants do not.
 * Togo is included because the 2024 count still lists wild elephants.
 */
export const WILD_ELEPHANT = setOf('wild-elephant', [
  'AGO', 'BEN', 'BFA', 'BGD', 'BTN', 'BWA', 'CAF', 'CHN', 'CIV', 'CMR', 'COD', 'COG', 'ERI', 'ETH',
  'GAB', 'GHA', 'GIN', 'GNB', 'GNQ', 'IDN', 'IND', 'KEN', 'KHM', 'LAO', 'LBR', 'LKA', 'MLI', 'MMR',
  'MOZ', 'MWI', 'MYS', 'NAM', 'NER', 'NGA', 'NPL', 'RWA', 'SDN', 'SEN', 'SLE', 'SSD', 'SWZ', 'TCD',
  'TGO', 'THA', 'TZA', 'UGA', 'VNM', 'ZAF', 'ZMB', 'ZWE',
])

/**
 * The English display name has three syllables. The word The is ignored.
 * Australia, Israel, and Somalia count as three. Ireland and Laos do not.
 * Cambodia, North Korea, and South Korea count as four.
 */
export const THREE_SYLLABLES = setOf('three-syllables', [
  'AGO', 'AND', 'AUS', 'AUT', 'BDI', 'BGD', 'BHS', 'BLR', 'BRB', 'CAN', 'CHE', 'CMR', 'COM', 'CPV',
  'CZE', 'DEU', 'DJI', 'ECU', 'GMB', 'GRD', 'GUY', 'HND', 'HRV', 'HUN', 'IND', 'ISR', 'ITA', 'JAM',
  'KGZ', 'LBN', 'LBY', 'LCA', 'LIE', 'LKA', 'LSO', 'LUX', 'LVA', 'MAR', 'MCO', 'MDA', 'MEX', 'MUS',
  'MWI', 'MYS', 'NLD', 'NZL', 'PAK', 'PAN', 'PHL', 'PRT', 'PRY', 'PSE', 'SEN', 'SGP', 'SOM', 'SRB',
  'SSD', 'SUR', 'SYR', 'TUN', 'TUR', 'TUV', 'UGA', 'UNK', 'URY', 'WSM', 'ZMB', 'ZWE',
])

/**
 * A country used as a filming location for a Christopher Nolan feature, through The Odyssey.
 * Hong Kong counts for China. Scotland counts for the United Kingdom.
 * Studio work in a country counts. A story setting that was not filmed there does not.
 */
export const NOLAN_FILMED = setOf('nolan-filmed', [
  'CAN', 'CHE', 'CHN', 'DNK', 'EST', 'FRA', 'GBR', 'GRC', 'IND', 'ISL', 'ITA', 'JPN', 'MAR', 'MLT',
  'NLD', 'NOR', 'USA',
])

/**
 * A lasting Roman hold on part of the modern country. A client kingdom or a raid does not count.
 * Germany, the Netherlands, Romania, and the United Kingdom count for the part Rome held.
 * Slovakia is left out because the hold was a border fort. Armenia and Iraq count.
 */
export const ROMAN_EMPIRE = setOf('roman-empire', [
  'ALB', 'AND', 'ARM', 'AUT', 'BEL', 'BGR', 'BIH', 'CHE', 'CYP', 'DEU', 'DZA', 'EGY', 'ESP', 'FRA',
  'GBR', 'GRC', 'HRV', 'HUN', 'IRQ', 'ISR', 'ITA', 'JOR', 'LBN', 'LIE', 'LUX', 'MAR', 'MCO', 'MKD',
  'MLT', 'MNE', 'NLD', 'PRT', 'PSE', 'ROU', 'SMR', 'SRB', 'SVN', 'SYR', 'TUN', 'TUR', 'UNK', 'VAT',
])

/**
 * CIA World Factbook coastline longer than 5,000 kilometers.
 * Argentina, at 4,989 km, does not count. Overseas territories are not added
 * on top of the Factbook figure for the governing country.
 */
export const COAST_OVER_5000 = setOf('coast-over-5000', [
  'AUS', 'BRA', 'CAN', 'CHL', 'CHN', 'DNK', 'FSM', 'GBR', 'GRC', 'HRV', 'IDN', 'IND', 'ITA', 'JPN',
  'MEX', 'NOR', 'NZL', 'PHL', 'PNG', 'RUS', 'SLB', 'TUR', 'USA',
])

/**
 * No standing military. A police force, coast guard, or small paramilitary unit does not count.
 * Costa Rica, Iceland, Mauritius, Monaco, and Panama count.
 */
export const NO_STANDING_MILITARY = setOf('no-standing-military', [
  'AND', 'CRI', 'DMA', 'FSM', 'GRD', 'ISL', 'KIR', 'LCA', 'LIE', 'MCO', 'MHL', 'MUS', 'NRU', 'PAN',
  'PLW', 'SLB', 'TUV', 'VAT', 'VCT', 'VUT', 'WSM',
])

/**
 * Portugal held a colony or a lasting possession on part of the modern country.
 * Macau counts for China. Goa counts for India. A short raid does not count.
 */
export const PORTUGUESE_COLONY = setOf('portuguese-colony', [
  'AGO', 'BEN', 'BHR', 'BRA', 'CHN', 'CPV', 'ESP', 'GHA', 'GNB', 'GNQ', 'IDN', 'IND', 'IRN', 'KEN',
  'LKA', 'MAR', 'MOZ', 'MRT', 'MYS', 'OMN', 'STP', 'TLS', 'TZA', 'URY',
])

/**
 * A plant on the national flag, including one in the coat of arms.
 * A laurel, olive, or palm wreath counts. Saudi Arabia’s palm is on the emblem, not the flag.
 */
export const FLAG_PLANT = setOf('flag-plant', [
  'BLZ', 'BOL', 'CAN', 'CRI', 'CYP', 'DOM', 'ECU', 'ERI', 'ESP', 'FJI', 'GNQ', 'GRD', 'GTM', 'HTI',
  'LBN', 'LKA', 'MDA', 'MEX', 'PER', 'PRY', 'SLV', 'SMR', 'TKM', 'VEN', 'VUT',
])

/**
 * The English display name has more vowels than consonants.
 * A, E, I, O, and U are vowels. Y is a consonant. Spaces and hyphens are ignored.
 */
export const MORE_VOWELS = setOf('more-vowels', [
  'ALB', 'ARM', 'AUS', 'AUT', 'BOL', 'DZA', 'ECU', 'ERI', 'EST', 'ETH', 'GEO', 'GIN', 'GNB', 'GNQ',
  'GTM', 'HRV', 'HTI', 'IDN', 'IND', 'JAM', 'LBR', 'LTU', 'MRT', 'MUS', 'NAM', 'NGA', 'NIC', 'NRU',
  'PLW', 'PNG', 'ROU', 'SAU', 'SLE', 'SOM', 'TUN', 'UKR', 'URY', 'VEN', 'VUT', 'WSM',
])

/**
 * A wild true cobra, genus Naja, from the RepFocus distribution updated November 2026.
 * The king cobra does not add a country that lacks a true cobra. Taiwan counts.
 */
export const WILD_COBRA = setOf('wild-cobra', [
  'AFG', 'AGO', 'BDI', 'BEN', 'BFA', 'BGD', 'BRN', 'BTN', 'BWA', 'CAF', 'CHN', 'CIV',
  'CMR', 'COD', 'COG', 'DJI', 'DZA', 'EGY', 'ERI', 'ETH', 'GAB', 'GHA', 'GIN', 'GMB', 'GNB', 'GNQ',
  'IDN', 'IND', 'IRN', 'KEN', 'KHM', 'LAO', 'LBR', 'LBY', 'LKA', 'MAR', 'MLI', 'MMR', 'MOZ', 'MRT',
  'MWI', 'MYS', 'NAM', 'NER', 'NGA', 'NPL', 'OMN', 'PAK', 'PHL', 'RWA', 'SAU', 'SDN', 'SEN', 'SGP',
  'SLE', 'SOM', 'SSD', 'STP', 'SWZ', 'TCD', 'TGO', 'THA', 'TJK', 'TKM', 'TUN', 'TWN', 'TZA', 'UGA',
  'UZB', 'VNM', 'YEM', 'ZAF', 'ZMB', 'ZWE',
])

/**
 * A restaurant listed in the Michelin Guide, including a selected restaurant with no star.
 * Hong Kong and Macau count for China. Saudi Arabia counts. Liechtenstein counts.
 */
export const MICHELIN_RESTAURANT = setOf('michelin-restaurant', [
  'AND', 'ARE', 'ARG', 'AUT', 'BEL', 'BRA', 'CAN', 'CHE', 'CHN', 'CZE', 'DEU', 'DNK', 'ESP', 'EST',
  'FIN', 'FRA', 'GBR', 'GRC', 'HRV', 'HUN', 'IRL', 'ISL', 'ITA', 'JPN', 'KOR', 'LIE', 'LTU', 'LUX',
  'LVA', 'MCO', 'MEX', 'MLT', 'MYS', 'NLD', 'NOR', 'NZL', 'PHL', 'POL', 'PRT', 'QAT', 'SAU', 'SGP',
  'SRB', 'SVN', 'SWE', 'THA', 'TUR', 'TWN', 'USA', 'VNM',
])

/**
 * A tropical or temperate rainforest on the country's land.
 * French Guiana counts for France. Kenya's Kakamega Forest counts.
 * Sudan and Zimbabwe are left out because no named rainforest is confirmed there.
 */
export const RAINFOREST = setOf('rainforest', [
  'AGO', 'ARG', 'AUS', 'AZE', 'BDI', 'BEN', 'BGD', 'BGR', 'BIH', 'BLZ', 'BOL', 'BRA', 'BRN', 'CAF',
  'CAN', 'CHL', 'CHN', 'CIV', 'CMR', 'COD', 'COG', 'COL', 'CRI', 'ECU', 'ESP', 'FJI', 'FRA', 'GAB',
  'GBR', 'GEO', 'GHA', 'GIN', 'GNQ', 'GTM', 'GUY', 'HND', 'IDN', 'IND', 'IRL', 'IRN', 'JPN', 'KEN',
  'KHM', 'LAO', 'LBR', 'LKA', 'MDG', 'MEX', 'MMR', 'MOZ', 'MYS', 'NGA', 'NIC', 'NOR', 'NZL', 'PAN',
  'PER', 'PHL', 'PNG', 'PRK', 'PRY', 'RUS', 'RWA', 'SGP', 'SLB', 'SLE', 'SLV', 'STP', 'SUR', 'TGO',
  'THA', 'TUR', 'TWN', 'TZA', 'UGA', 'USA', 'VEN', 'VNM', 'VUT', 'ZMB',
])

/**
 * The standard national flag shows the coat of arms.
 * A plain civil flag does not count, even when a separate state flag carries the arms.
 * A crown, shield, or national emblem that is not the coat of arms does not count.
 */
export const FLAG_COAT_OF_ARMS = setOf('flag-coat-of-arms', [
  'AND', 'BLZ', 'BRN', 'DOM', 'ECU', 'EGY', 'ESP', 'FJI', 'GNQ', 'GTM', 'HRV', 'HTI', 'MDA', 'MEX',
  'MNE', 'NIC', 'PRT', 'PRY', 'SLV', 'SMR', 'SRB', 'SVK', 'SVN', 'VAT',
])

/** The Tropic of Capricorn crosses the country's land. An ocean crossing does not count. */
export const TROPIC_CAPRICORN = setOf('tropic-capricorn', [
  'ARG', 'AUS', 'BRA', 'BWA', 'CHL', 'MDG', 'MOZ', 'NAM', 'PRY', 'ZAF',
])

/**
 * At least one player born in the country has played an NBA regular-season or playoff game.
 * Birthplace counts, including a territory of that country. ABA-only careers do not count.
 */
export const NBA_PLAYER = setOf('nba-player', [
  'AGO', 'ARG', 'ATG', 'AUS', 'AUT', 'BEL', 'BGR', 'BHS', 'BIH', 'BRA', 'CAN', 'CHE', 'CHN', 'CMR',
  'COD', 'COG', 'COL', 'CPV', 'CUB', 'CYP', 'CZE', 'DEU', 'DMA', 'DNK', 'DOM', 'EGY', 'ESP', 'EST',
  'FIN', 'FRA', 'GAB', 'GBR', 'GEO', 'GHA', 'GIN', 'GRC', 'GUY', 'HRV', 'HTI', 'HUN', 'IRL', 'IRN',
  'ISL', 'ISR', 'ITA', 'JAM', 'JPN', 'KOR', 'LBN', 'LCA', 'LTU', 'LUX', 'LVA', 'MAR', 'MEX', 'MLI',
  'MNE', 'NGA', 'NIC', 'NLD', 'NOR', 'NZL', 'PAN', 'POL', 'PRT', 'ROU', 'RUS', 'SDN', 'SEN', 'SRB',
  'SSD', 'SVK', 'SVN', 'SWE', 'TTO', 'TUN', 'TUR', 'TWN', 'TZA', 'UKR', 'URY', 'USA', 'UZB', 'VCT',
  'VEN', 'ZAF',
])

/** Operational passenger rail that reaches at least 200 km/h. Hong Kong counts for China. */
export const HIGH_SPEED_RAIL = setOf('high-speed-rail', [
  'AUT', 'BEL', 'CHE', 'CHN', 'CZE', 'DEU', 'DNK', 'ESP', 'FIN', 'FRA', 'GBR', 'GRC', 'IDN', 'ITA',
  'JPN', 'KOR', 'MAR', 'NLD', 'NOR', 'POL', 'PRT', 'RUS', 'SAU', 'SRB', 'SWE', 'TUR', 'TWN', 'USA',
  'UZB',
])

/**
 * Arabic is an official language at the national level.
 * A working language, national language, or special status does not count.
 */
export const ARABIC_OFFICIAL = setOf('arabic-official', [
  'ARE', 'BHR', 'COM', 'DJI', 'DZA', 'EGY', 'IRQ', 'JOR', 'KWT', 'LBN', 'LBY', 'MAR', 'MLI', 'MRT',
  'OMN', 'PSE', 'QAT', 'SAU', 'SDN', 'SOM', 'SYR', 'TCD', 'TUN', 'YEM',
])

/**
 * A wild rhinoceros population, from the 2026 State of the Rhino range-country table.
 * Angola is left out because that table no longer lists a wild population.
 */
export const WILD_RHINO = setOf('wild-rhino', [
  'BWA', 'CIV', 'COD', 'IDN', 'IND', 'KEN', 'MOZ', 'MWI', 'NAM', 'NPL', 'RWA', 'SEN', 'SWZ', 'TCD',
  'TZA', 'UGA', 'ZAF', 'ZMB', 'ZWE',
])

/**
 * Hosted a UFC event, through UFC 335 on December 12, 2026.
 * Puerto Rico counts for the United States. Macau counts for China.
 */
export const UFC_HOST = setOf('ufc-host', [
  'ARE', 'ARG', 'AUS', 'AZE', 'BRA', 'CAN', 'CHL', 'CHN', 'CZE', 'DEU', 'DNK', 'FRA', 'GBR',
  'HRV', 'IRL', 'JPN', 'KOR', 'MEX', 'NLD', 'NZL', 'PHL', 'POL', 'QAT', 'RUS', 'SAU', 'SGP', 'SRB',
  'SWE', 'URY', 'USA',
])

/**
 * An IKEA store that is open, from IKEA’s national sites on December 23, 2026.
 * Hong Kong and Macau count for China. Puerto Rico counts for the United States.
 * Ukraine is left out because its store is closed. Russia is left out because retail has exited.
 */
export const IKEA_STORE = setOf('ikea-store', [
  'ARE', 'AUS', 'AUT', 'BEL', 'BGR', 'BHR', 'CAN', 'CHE', 'CHL', 'CHN', 'COL', 'CYP', 'CZE', 'DEU',
  'DNK', 'DOM', 'EGY', 'ESP', 'EST', 'FIN', 'FRA', 'GBR', 'GRC', 'HRV', 'HUN', 'IDN', 'IND', 'IRL',
  'ISL', 'ISR', 'ITA', 'JOR', 'JPN', 'KOR', 'KWT', 'LTU', 'LVA', 'MAR', 'MEX', 'MYS', 'NLD', 'NOR',
  'NZL', 'OMN', 'PHL', 'POL', 'PRT', 'QAT', 'ROU', 'SAU', 'SGP', 'SRB', 'SVK', 'SVN', 'SWE', 'THA',
  'TUR', 'TWN', 'USA',
])

/**
 * A citizen has crossed the Kármán line at 100 km.
 * Dual citizens count for each country of citizenship. Puerto Rico counts for the United States.
 * A flight between 80 km and 100 km does not count. The Soviet Union counts for Russia.
 * Czechoslovakia counts for Czechia.
 */
export const CITIZEN_IN_SPACE = setOf('citizen-in-space', [
  'AFG', 'ARE', 'AUS', 'AUT', 'BEL', 'BGR', 'BHS', 'BLR', 'BRA', 'CAN', 'CHE', 'CHN', 'CUB', 'CZE',
  'DEU', 'DNK', 'EGY', 'ESP', 'FRA', 'GBR', 'HUN', 'IND', 'IRN', 'ISR', 'ITA', 'JPN', 'KAZ', 'KNA',
  'KOR', 'MEX', 'MLT', 'MNG', 'MYS', 'NGA', 'NLD', 'NOR', 'NZL', 'PAK', 'PAN', 'POL', 'ROU', 'RUS',
  'SAU', 'SGP', 'SVK', 'SWE', 'SYR', 'TUR', 'UKR', 'USA', 'VNM', 'ZAF',
])

/**
 * A naturally occurring geyser that is active or dormant.
 * A hot spring or a drilled well does not count. Extinct-only fields do not count.
 * The Azores count for Portugal.
 */
export const NATURAL_GEYSER = setOf('natural-geyser', [
  'BOL', 'CHL', 'CHN', 'ETH', 'FJI', 'GTM', 'IDN', 'ISL', 'JPN', 'KEN', 'MEX', 'MMR', 'NZL', 'PER',
  'PNG', 'PRT', 'RUS', 'SLB', 'THA', 'TUR', 'USA',
])

/**
 * Won the Eurovision Song Contest, through 2026.
 * Yugoslavia’s 1989 win is not given to a successor country.
 */
export const EUROVISION_WINNER = setOf('eurovision-winner', [
  'AUT', 'AZE', 'BEL', 'BGR', 'CHE', 'DEU', 'DNK', 'ESP', 'EST', 'FIN', 'FRA', 'GBR', 'GRC', 'IRL',
  'ISR', 'ITA', 'LUX', 'LVA', 'MCO', 'NLD', 'NOR', 'PRT', 'RUS', 'SRB', 'SWE', 'TUR', 'UKR',
])

/**
 * Black appears on the current official flag, including an emblem.
 * Afghanistan uses the flag with the black Shahada. Syria’s current flag has a black stripe.
 */
export const FLAG_BLACK = setOf('flag-black', [
  'AFG', 'AGO', 'ALB', 'ARE', 'ATG', 'BEL', 'BHS', 'BRB', 'BRN', 'BWA', 'DEU', 'DMA', 'EGY', 'EST',
  'GHA', 'GNB', 'GUY', 'IRQ', 'JAM', 'JOR', 'KEN', 'KNA', 'KOR', 'KWT', 'LCA', 'LBY', 'LSO', 'MOZ',
  'MWI', 'PNG', 'PSE', 'SDN', 'SSD', 'STP', 'SWZ', 'SYR', 'TLS', 'TTO', 'TZA', 'UGA', 'VUT', 'YEM',
  'ZAF', 'ZMB', 'ZWE',
])

/**
 * A Mission: Impossible movie was filmed in the country.
 * A scene set in the country but filmed elsewhere does not count.
 * Belarus, Yemen, and Spain are left out because the matching scenes were filmed elsewhere.
 */
export const MI_FILMED = setOf('mi-filmed', [
  'ARE', 'AUS', 'AUT', 'CAN', 'CHN', 'CUB', 'CZE', 'DEU', 'FRA', 'GBR', 'HUN', 'IND', 'ITA', 'MAR',
  'MLT', 'NLD', 'NOR', 'NZL', 'RUS', 'USA', 'VAT', 'ZAF',
])

/**
 * At least one operational commercial nuclear power reactor, IAEA at 31 December 2025.
 * Bangladesh, Egypt, and Türkiye are left out because their reactors were still under construction.
 */
export const NUCLEAR_POWER = setOf('nuclear-power', [
  'ARE', 'ARG', 'ARM', 'BEL', 'BGR', 'BLR', 'BRA', 'CAN', 'CHE', 'CHN', 'CZE', 'ESP', 'FIN', 'FRA',
  'GBR', 'HUN', 'IND', 'IRN', 'JPN', 'KOR', 'MEX', 'NLD', 'PAK', 'ROU', 'RUS', 'SVK', 'SVN', 'SWE',
  'UKR', 'USA', 'ZAF',
])

/**
 * Documented sugar-beet production in 2024, or documented beetroot production.
 * Beetroot additions are New Zealand and European countries with a reported beetroot crop.
 */
export const GROWS_BEETS = setOf('grows-beets', [
  'AFG', 'ALB', 'ARM', 'AUS', 'AUT', 'AZE', 'BEL', 'BGR', 'BIH', 'BLR', 'CAN', 'CHE', 'CHL', 'CHN',
  'COL', 'CZE', 'DEU', 'DNK', 'ECU', 'EGY', 'ESP', 'EST', 'FIN', 'FRA', 'GBR', 'GRC', 'HRV', 'HUN',
  'IRN', 'IRQ', 'ITA', 'JPN', 'KAZ', 'KGZ', 'LBN', 'LTU', 'LUX', 'LVA', 'MAR', 'MDA', 'MEX', 'MKD',
  'MLI', 'NLD', 'NZL', 'PAK', 'POL', 'PRT', 'ROU', 'RUS', 'SRB', 'SVK', 'SVN', 'SWE', 'SYR', 'TKM',
  'TUN', 'TUR', 'UKR', 'USA', 'UZB', 'VEN',
])

/**
 * A distinct triangle on the current flag, including a pennant or a geometric division.
 * A diagonal band that cuts the field into triangles counts. A lozenge does not.
 */
export const FLAG_TRIANGLE = setOf('flag-triangle', [
  'ATG', 'BDI', 'BHR', 'BHS', 'BIH', 'BTN', 'COD', 'COG', 'COM', 'CUB', 'CZE', 'DJI', 'ERI', 'GNQ',
  'GRD', 'GUY', 'JAM', 'JOR', 'KNA', 'LCA', 'MHL', 'MOZ', 'NAM', 'NPL', 'PHL', 'PNG', 'PSE', 'QAT',
  'SDN', 'SLB', 'SSD', 'STP', 'SYC', 'TLS', 'TTO', 'TZA', 'VUT', 'ZAF', 'ZWE',
])

/**
 * A player born in the country appeared in an official MLB game.
 * Puerto Rico, Guam, and the U.S. Virgin Islands count for the United States.
 * Aruba and Curaçao count for the Netherlands. Hong Kong counts for China.
 */
export const MLB_PLAYER = setOf('mlb-player', [
  'AFG', 'AUS', 'AUT', 'BEL', 'BHS', 'BLZ', 'BRA', 'CAN', 'CHN', 'COL', 'CUB', 'CZE', 'DEU', 'DNK',
  'DOM', 'ESP', 'FIN', 'FRA', 'GBR', 'GRC', 'HND', 'IDN', 'IRL', 'ITA', 'JAM', 'JPN', 'KOR', 'LTU',
  'LVA', 'MEX', 'NIC', 'NLD', 'NOR', 'PAN', 'PER', 'PHL', 'POL', 'PRT', 'RUS', 'SAU', 'SGP', 'SVK',
  'SWE', 'CHE', 'TWN', 'UKR', 'USA', 'VEN', 'VNM', 'ZAF',
])

/**
 * A coast on the Pacific Ocean, including the South China Sea, the Sea of Japan,
 * the Yellow Sea, the Gulf of Thailand, and the Tasman Sea.
 * French Polynesia, New Caledonia, and Wallis and Futuna count for France.
 * The Pitcairn Islands count for the United Kingdom.
 */
export const PACIFIC = setOf('pacific', [
  'AUS', 'BRN', 'CAN', 'CHL', 'CHN', 'COL', 'CRI', 'ECU', 'SLV', 'FJI', 'FRA', 'GBR', 'GTM', 'HND',
  'IDN', 'JPN', 'KHM', 'KIR', 'KOR', 'MEX', 'MHL', 'FSM', 'MYS', 'NRU', 'NZL', 'NIC', 'PAN', 'PER',
  'PHL', 'PLW', 'PNG', 'PRK', 'RUS', 'SGP', 'SLB', 'THA', 'TLS', 'TON', 'TUV', 'TWN', 'USA', 'VNM',
  'VUT', 'WSM',
])

/**
 * Wild reindeer or caribou, including the feral herds in Iceland and on the Kerguelen Islands.
 * Greenland counts for Denmark. A herded or semi-domesticated reindeer does not count,
 * so China, Sweden, and the managed Falklands herds are left out.
 */
export const WILD_REINDEER = setOf('wild-reindeer', [
  'CAN', 'DNK', 'FIN', 'FRA', 'ISL', 'MNG', 'NOR', 'RUS', 'USA',
])

/**
 * Hosted a Formula One World Championship Grand Prix on home soil, from the
 * Wikipedia host-nation table through the 2026 season. Switzerland hosted
 * the Swiss Grand Prix at Bremgarten in 1950–1954. The 1982 Swiss Grand Prix
 * was held in France. Luxembourg’s Grands Prix were held in Germany.
 */
export const F1_HOST = setOf('f1-host', [
  'ARE', 'ARG', 'AUS', 'AUT', 'AZE', 'BEL', 'BHR', 'BRA', 'CAN', 'CHE', 'CHN', 'DEU', 'ESP', 'FRA',
  'GBR', 'HUN', 'IND', 'ITA', 'JPN', 'KOR', 'MAR', 'MCO', 'MEX', 'MYS', 'NLD', 'PRT', 'QAT', 'RUS',
  'SAU', 'SGP', 'SWE', 'TUR', 'USA', 'ZAF',
])

/**
 * Commercial cranberry production. The 2024 FAO table lists the United States,
 * Canada, Azerbaijan, Ukraine, North Macedonia, Tunisia, and Belarus.
 * Chile harvested about 26,000 tonnes in 2024. Turkey reported production in 2022 and 2023.
 * Poland and Latvia have documented commercial harvests.
 */
export const GROWS_CRANBERRIES = setOf('grows-cranberries', [
  'AZE', 'BLR', 'CAN', 'CHL', 'LVA', 'MKD', 'POL', 'TUN', 'TUR', 'UKR', 'USA',
])

/**
 * An operating metro, subway, or underground, from the Wikipedia list of metro systems
 * as of 16 November 2026: 63 countries. A system still under construction does not count,
 * so Ivory Coast and Serbia are left out. Taiwan is included.
 */
export const METRO_SYSTEM = setOf('metro-system', [
  'ARE', 'ARG', 'ARM', 'AUS', 'AUT', 'AZE', 'BEL', 'BGD', 'BGR', 'BLR', 'BRA', 'CAN', 'CHE', 'CHL',
  'CHN', 'COL', 'CZE', 'DEU', 'DNK', 'DOM', 'DZA', 'ECU', 'EGY', 'ESP', 'FIN', 'FRA', 'GBR', 'GEO',
  'GRC', 'HUN', 'IDN', 'IND', 'IRN', 'ITA', 'JPN', 'KAZ', 'KOR', 'MEX', 'MYS', 'NGA', 'NLD', 'NOR',
  'PAK', 'PAN', 'PER', 'PHL', 'POL', 'PRK', 'PRT', 'QAT', 'ROU', 'RUS', 'SAU', 'SGP', 'SWE', 'THA',
  'TUR', 'TWN', 'UKR', 'USA', 'UZB', 'VEN', 'VNM',
])

/**
 * Documented nutmeg production. FAO’s combined nutmeg, mace, and cardamom series
 * is not used on its own, because Guatemala, Laos, Nepal, and Bhutan grow cardamom.
 * Caribbean and Southeast Asian reporters in that series are included where nutmeg
 * is the crop those islands and producers are known for. Tanzania grows nutmeg on Zanzibar.
 */
export const PRODUCES_NUTMEG = setOf('produces-nutmeg', [
  'DMA', 'GRD', 'IDN', 'IND', 'LCA', 'LKA', 'MYS', 'PNG', 'TTO', 'TZA', 'VCT',
])

/**
 * Entirely south of the equator, so 25 December falls in summer, and Christmas
 * is observed. Comoros is left out because Christmas is not a public celebration there.
 */
export const CHRISTMAS_SUMMER = setOf('christmas-summer', [
  'AGO', 'ARG', 'AUS', 'BOL', 'BWA', 'BDI', 'CHL', 'SWZ', 'FJI', 'LSO', 'MDG', 'MWI', 'MUS',
  'MOZ', 'NAM', 'NRU', 'NZL', 'PNG', 'PRY', 'RWA', 'WSM', 'SYC', 'SLB', 'ZAF', 'TLS', 'TON', 'TUV',
  'URY', 'VUT', 'ZMB', 'ZWE',
])

/**
 * Wild flamingos of any of the six species, including regular migratory and non-breeding range.
 * A vagrant record does not count. Caribbean territories count for the parent country.
 */
/**
 * The capital is not the country’s most populous city, by city population,
 * from Wikipedia’s list updated 19 November 2026.
 * Equatorial Guinea’s capital moved to Ciudad de la Paz in January 2026.
 * Palestine’s stored capital is Ramallah, which is smaller than Gaza City.
 */
export const CAPITAL_NOT_LARGEST = setOf('capital-not-largest', [
  'ARE', 'AUS', 'BEN', 'BDI', 'BLZ', 'BOL', 'BRA', 'CAN', 'CHE', 'CHN', 'CIV', 'CMR', 'ECU', 'FSM',
  'GMB', 'GNQ', 'IND', 'ISR', 'KAZ', 'LIE', 'MAR', 'MLT', 'MMR', 'NGA', 'NRU', 'NZL', 'PAK', 'PHL',
  'PLW', 'PSE', 'SMR', 'TUR', 'TWN', 'TZA', 'TTO', 'USA', 'VNM', 'ZAF',
])

/**
 * A confirmed wild breeding tiger population, IUCN 2022.
 * Cambodia, Laos, Vietnam, and Pakistan are left out because tigers are extinct there.
 */
export const WILD_TIGER = setOf('wild-tiger', [
  'BGD', 'BTN', 'CHN', 'IDN', 'IND', 'MMR', 'MYS', 'NPL', 'RUS', 'THA',
])

/**
 * Hosted a Summer or Winter Olympic Games that was held, through Milano Cortina 2026.
 * A cancelled Games does not count. Sarajevo 1984 counts for Bosnia and Herzegovina.
 * Moscow 1980 and Sochi 2014 count for Russia. Stockholm’s 1956 equestrian events count for Sweden.
 */
export const OLYMPIC_HOST = setOf('olympic-host', [
  'AUS', 'AUT', 'BEL', 'BIH', 'BRA', 'CAN', 'CHE', 'CHN', 'DEU', 'ESP', 'FIN', 'FRA', 'GBR', 'GRC',
  'ITA', 'JPN', 'KOR', 'MEX', 'NLD', 'NOR', 'RUS', 'SWE', 'USA',
])

/**
 * Olive oil production above zero in the FAOSTAT food-balance figures for 2024.
 * Growing olives without a recorded oil figure does not count.
 */
export const PRODUCES_OLIVE_OIL = setOf('produces-olive-oil', [
  'AFG', 'ALB', 'ARG', 'AUS', 'AZE', 'CHL', 'CYP', 'DZA', 'EGY', 'ESP', 'FRA', 'GRC', 'HRV', 'IRN',
  'ISR', 'ITA', 'JOR', 'LBN', 'LBY', 'MAR', 'MEX', 'MKD', 'PRT', 'SAU', 'SLV', 'SVN', 'SYR', 'TUN',
  'TUR', 'URY', 'USA',
])

/**
 * A recorded green-coffee harvest in FAOSTAT 2024.
 * Puerto Rico counts for the United States. French Polynesia and New Caledonia count for France.
 * Nicaragua’s latest figure is 2023 and is included.
 */
export const GROWS_COFFEE = setOf('grows-coffee', [
  'AGO', 'BDI', 'BEN', 'BLZ', 'BOL', 'BRA', 'CAF', 'CHN', 'CIV', 'CMR', 'COD', 'COG', 'COL', 'COM',
  'CPV', 'CRI', 'CUB', 'DMA', 'DOM', 'ECU', 'ETH', 'FJI', 'FRA', 'GAB', 'GHA', 'GIN', 'GNQ', 'GTM',
  'GUY', 'HND', 'HTI', 'IDN', 'IND', 'JAM', 'KEN', 'KHM', 'LAO', 'LBR', 'LKA', 'MDG', 'MEX', 'MMR',
  'MOZ', 'MWI', 'MYS', 'NGA', 'NIC', 'NPL', 'PAN', 'PER', 'PHL', 'PNG', 'PRY', 'RWA', 'SAU', 'SLE',
  'SLV', 'STP', 'SUR', 'TGO', 'THA', 'TLS', 'TON', 'TTO', 'TWN', 'TZA', 'UGA', 'USA', 'VCT', 'VEN', 'VNM',
  'VUT', 'WSM', 'YEM', 'ZMB', 'ZWE',
])

/**
 * A Fast and Furious film was filmed in the country.
 * Puerto Rico counts for the United States. The Dominican Republic is left out
 * because those scenes were filmed in California. Canada is left out because
 * the Vancouver work was visual effects, not filming.
 */
export const FAST_FILMED = setOf('fast-filmed', [
  'ARE', 'BRA', 'CUB', 'ESP', 'GBR', 'GEO', 'ISL', 'ITA', 'JPN', 'MEX', 'PRT', 'THA', 'USA',
])

/**
 * Portuguese is an official language. Macau counts for China.
 */
export const PORTUGUESE_OFFICIAL = setOf('portuguese-official', [
  'AGO', 'BRA', 'CHN', 'CPV', 'GNB', 'GNQ', 'MOZ', 'PRT', 'STP', 'TLS',
])

/**
 * A theatrical Marvel Comics film was filmed in the country.
 * A scene set there but filmed elsewhere does not count.
 */
export const MARVEL_FILMED = setOf('marvel-filmed', [
  'ARG', 'AUS', 'BGD', 'BRA', 'CAN', 'CHN', 'CZE', 'DEU', 'EGY', 'ESP', 'GBR', 'ISL', 'ITA', 'JPN',
  'KOR', 'MCO', 'MEX', 'MYS', 'NPL', 'NZL', 'PHL', 'ROU', 'RUS', 'TUR', 'UGA', 'USA',
])

/**
 * The country won the Academy Award for Best International Feature Film,
 * previously Best Foreign Language Film. Czechoslovakia wins count for Slovakia
 * or Czechia, Soviet wins for Russia, and West German wins for Germany.
 */
export const OSCAR_INTERNATIONAL = setOf('oscar-international', [
  'ARG', 'AUT', 'BIH', 'BRA', 'CAN', 'CHE', 'CHL', 'CIV', 'CZE', 'DEU', 'DNK', 'DZA', 'ESP', 'FRA',
  'GBR', 'HUN', 'IRN', 'ITA', 'JPN', 'KOR', 'MEX', 'NLD', 'NOR', 'POL', 'RUS', 'SVK', 'SWE', 'TWN',
  'ZAF',
])

/**
 * A player representing the country won the Wimbledon men’s or women’s singles title.
 * Jan Kodeš’s win for Czechoslovakia counts for Czechia.
 */
export const WIMBLEDON_SINGLES = setOf('wimbledon-singles', [
  'AUS', 'BRA', 'CHE', 'CZE', 'DEU', 'EGY', 'ESP', 'FRA', 'GBR', 'HRV', 'ITA', 'KAZ', 'NLD', 'NZL',
  'POL', 'ROU', 'RUS', 'SRB', 'SWE', 'USA',
])

/**
 * A dish, cuisine, bread, cheese, or named culinary tradition from the country
 * is on UNESCO’s Representative List or Urgent Safeguarding List. Drinks do not count.
 */
export const UNESCO_DISH = setOf('unesco-dish', [
  'ARE', 'ARM', 'AZE', 'BEL', 'BRA', 'CHN', 'CMR', 'CUB', 'CYP', 'DOM', 'DZA',
  'EGY', 'ESP', 'EST', 'FRA', 'GRC', 'HND', 'HRV', 'HTI', 'IDN', 'IRN', 'ITA', 'JOR', 'JPN', 'KAZ',
  'KGZ', 'KOR', 'LAO', 'LBN', 'MAR', 'MEX', 'MLT', 'MRT', 'MWI', 'MYS', 'OMN', 'PER', 'PRK', 'PRT',
  'PSE', 'QAT', 'SAU', 'SEN', 'SGP', 'THA', 'TJK', 'TUN', 'TUR', 'UKR', 'VEN', 'CIV',
])

/**
 * The national rugby team has played at the Rugby World Cup.
 * England, Scotland, and Wales count for the United Kingdom. Hong Kong counts for China.
 */
export const RUGBY_WORLD_CUP = setOf('rugby-world-cup', [
  'ARG', 'AUS', 'CAN', 'CHL', 'CHN', 'CIV', 'ESP', 'FJI', 'FRA', 'GBR', 'GEO', 'IRL', 'ITA', 'JPN',
  'NAM', 'NZL', 'PRT', 'ROU', 'RUS', 'TON', 'URY', 'USA', 'WSM', 'ZAF', 'ZWE',
])

/**
 * The country has a chess grandmaster on the FIDE December 2026 list.
 * England and Scotland count for the United Kingdom. The Faroe Islands count for Denmark.
 * Chinese Taipei counts for Taiwan.
 */
export const CHESS_GRANDMASTER = setOf('chess-grandmaster', [
  'ALB', 'AND', 'ARE', 'ARG', 'ARM', 'AUS', 'AUT', 'AZE', 'BEL', 'BGD', 'BGR', 'BIH', 'BLR', 'BOL',
  'BRA', 'CAN', 'CHE', 'CHL', 'CHN', 'COL', 'CRI', 'CUB', 'CYP', 'CZE', 'DEU', 'DNK', 'DOM', 'DZA',
  'ECU', 'EGY', 'ESP', 'EST', 'FIN', 'FRA', 'GBR', 'GEO', 'GRC', 'HRV', 'HUN', 'IDN', 'IND', 'IRL',
  'IRN', 'ISL', 'ISR', 'ITA', 'JOR', 'KAZ', 'KOR', 'LTU', 'LVA', 'MAR', 'MCO', 'MDA', 'MEX', 'MKD',
  'MNE', 'MNG', 'MYS', 'NLD', 'NOR', 'NZL', 'PER', 'PHL', 'POL', 'PRT', 'PRY', 'QAT', 'ROU', 'RUS',
  'SEN', 'SGP', 'SRB', 'SVK', 'SVN', 'SWE', 'TJK', 'TKM', 'TUN', 'TUR', 'TWN', 'UKR', 'URY', 'USA',
  'UZB', 'VEN', 'VNM', 'ZAF', 'ZMB',
])

/**
 * A Jurassic Park series feature film was filmed in the country.
 * The seven films are Jurassic Park, The Lost World, Jurassic Park III,
 * Jurassic World, Fallen Kingdom, Dominion, and Rebirth.
 * A country that was only scouted, or that a scene was set in, does not count.
 * Hawaii counts for the United States.
 */
export const JURASSIC_FILMED = setOf('jurassic-filmed', [
  'CAN', 'CHE', 'GBR', 'MLT', 'THA', 'USA',
])

/**
 * The country won the Palme d’Or. Only years when the top prize was the Palme d’Or count.
 * A co-production country listed for the winning film counts.
 * A Soviet win counts for Russia, a West German win for Germany, and a Hong Kong win for China.
 * The 1985 Yugoslav win counts for Bosnia and Herzegovina. The 1995 Yugoslav win counts for Serbia.
 */
export const PALME_DOR = setOf('palme-dor', [
  'AUS', 'AUT', 'BEL', 'BIH', 'BRA', 'CHN', 'DEU', 'DNK', 'DZA', 'ESP', 'FRA', 'GBR', 'GRC',
  'IRL', 'IRN', 'ITA', 'JPN', 'KOR', 'LUX', 'NOR', 'NZL', 'POL', 'ROU', 'RUS', 'SRB', 'SWE',
  'THA', 'TUR', 'USA',
])

/**
 * The country won the Davis Cup.
 * Australasia counts for Australia and New Zealand. Czechoslovakia counts for Czechia.
 * West Germany counts for Germany. British Isles and Great Britain count for the United Kingdom.
 */
export const DAVIS_CUP = setOf('davis-cup', [
  'ARG', 'AUS', 'CAN', 'CHE', 'CZE', 'DEU', 'ESP', 'FRA', 'GBR', 'HRV', 'ITA', 'NZL', 'RUS',
  'SRB', 'SWE', 'USA', 'ZAF',
])

/** Wild gorillas live in the country. Zoo animals do not count. */
export const WILD_GORILLA = setOf('wild-gorilla', [
  'AGO', 'CAF', 'CMR', 'COD', 'COG', 'GAB', 'GNQ', 'NGA', 'RWA', 'UGA',
])

/**
 * The country contains a settlement named exactly Rome or Roma.
 */
export const ROME_SETTLEMENT = setOf('rome-settlement', [
  'AUS', 'BEL', 'ESP', 'IDN', 'ITA', 'JAM', 'LSO', 'MEX', 'NLD', 'PER', 'ROU', 'SWE', 'USA',
  'ZAF', 'ZMB',
])

/**
 * The country has at least 1,000 islands on Wikipedia’s list of countries by number of islands.
 */
export const ISLANDS_1000 = setOf('islands-1000', [
  'AUS', 'BRA', 'CAN', 'CHL', 'CHN', 'CUB', 'EGY', 'EST', 'FIN', 'FRA', 'GBR', 'GRC', 'HRV',
  'IDN', 'IND', 'ISL', 'JPN', 'KOR', 'LAO', 'MDV', 'MEX', 'NOR', 'PHL', 'PRK', 'RUS', 'SAU',
  'SWE', 'THA', 'USA', 'VNM',
])

/**
 * A royal palace still used by a reigning monarch.
 * A former palace, or a palace kept only as a museum, does not count.
 */
export const ROYAL_PALACE = setOf('royal-palace', [
  'ARE', 'BEL', 'BHR', 'BRN', 'BTN', 'DNK', 'ESP', 'GBR', 'JOR', 'JPN', 'KHM', 'KWT', 'LIE',
  'LSO', 'LUX', 'MAR', 'MCO', 'MYS', 'NLD', 'NOR', 'OMN', 'QAT', 'SAU', 'SWE', 'SWZ', 'THA',
  'TON',
])

/**
 * A Tour de France general-classification winner, by the country the rider represented.
 * Team nationality and a stage win alone do not count.
 */
export const TOUR_DE_FRANCE = setOf('tour-de-france', [
  'AUS', 'BEL', 'CHE', 'COL', 'DEU', 'DNK', 'ESP', 'FRA', 'GBR', 'IRL', 'ITA', 'LUX', 'NLD',
  'SVN', 'USA',
])

/**
 * The country lies in at least three of the four hemispheres, counting overseas territories.
 * Crossing the equator, the prime meridian, or the 180th meridian can place a country
 * in a further hemisphere.
 */
export const THREE_HEMISPHERES = setOf('three-hemispheres', [
  'BFA', 'BRA', 'COD', 'COG', 'COL', 'DNK', 'DZA', 'ECU', 'ESP', 'FJI', 'FRA', 'GAB', 'GBR',
  'GHA', 'GNQ', 'IDN', 'KEN', 'KIR', 'MDV', 'MLI', 'NLD', 'NOR', 'NZL', 'RUS', 'SOM', 'STP',
  'TGO', 'UGA', 'USA',
])

/**
 * Hosted a Winter Olympic Games that was held, through Milano Cortina 2026.
 * Sarajevo 1984 counts for Bosnia and Herzegovina. A cancelled Games does not count.
 */
export const WINTER_OLYMPICS_HOST = setOf('winter-olympics-host', [
  'AUT', 'BIH', 'CAN', 'CHE', 'CHN', 'DEU', 'FRA', 'ITA', 'JPN', 'KOR', 'NOR', 'RUS', 'USA',
])

/**
 * An ancient Roman amphitheater on the country’s land.
 * A Roman theatre does not count. The building has to be an amphitheater.
 */
export const ROMAN_AMPHITHEATER = setOf('roman-amphitheater', [
  'ALB', 'AUT', 'BGR', 'CHE', 'CYP', 'DEU', 'DZA', 'ESP', 'FRA', 'GBR', 'GRC', 'HRV', 'HUN',
  'ISR', 'ITA', 'LBY', 'MAR', 'PRT', 'PSE', 'ROU', 'SRB', 'SYR', 'TUN', 'TUR',
])

/**
 * An ancient pyramid, including stepped temple pyramids outside Egypt.
 * A modern pyramid-shaped building does not count.
 */
export const ANCIENT_PYRAMID = setOf('ancient-pyramid', [
  'BLZ', 'BOL', 'CHN', 'EGY', 'GTM', 'HND', 'IDN', 'ITA', 'KHM', 'MEX', 'PER', 'SDN', 'SLV',
])

/**
 * The Danube’s main course flows through the country or along its border.
 * A tributary alone does not count.
 */
export const DANUBE = setOf('danube', [
  'AUT', 'BGR', 'DEU', 'HRV', 'HUN', 'MDA', 'ROU', 'SRB', 'SVK', 'UKR',
])

/**
 * An individual sovereign member of the G20 in 2025.
 * The European Union and the African Union are organizations, not country answers.
 */
export const G20_2025 = setOf('g20-2025', [
  'ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'DEU', 'FRA', 'GBR', 'IDN', 'IND', 'ITA', 'JPN', 'KOR',
  'MEX', 'RUS', 'SAU', 'TUR', 'USA', 'ZAF',
])

/**
 * One of the 17 countries in the standard megadiverse biodiversity classification.
 * The separate Like-Minded Megadiverse Countries group is not this list.
 */
export const MEGADIVERSE = setOf('megadiverse', [
  'AUS', 'BRA', 'CHN', 'COD', 'COL', 'ECU', 'IDN', 'IND', 'MDG', 'MEX', 'MYS', 'PER', 'PHL',
  'PNG', 'USA', 'VEN', 'ZAF',
])

/**
 * The national flag shows at least five distinct star motifs outside a coat of arms or seal.
 * Cropped stars still count. Five complete stars are enough.
 */
export const FLAG_FIVE_STARS = setOf('flag-five-stars', [
  'AUS', 'BIH', 'BRA', 'CHN', 'CPV', 'DMA', 'GRD', 'HND', 'PNG', 'SGP', 'SLB', 'TJK', 'TKM',
  'TUV', 'UNK', 'USA', 'UZB', 'VEN', 'WSM',
])

/**
 * A wild jaguar population in an established range state.
 * French Guiana counts for France. The United States, El Salvador, and Uruguay do not count.
 */
export const WILD_JAGUAR = setOf('wild-jaguar', [
  'ARG', 'BLZ', 'BOL', 'BRA', 'COL', 'CRI', 'ECU', 'FRA', 'GTM', 'GUY', 'HND', 'MEX', 'NIC',
  'PAN', 'PER', 'PRY', 'SUR', 'VEN',
])

/**
 * One of the six countries designated by the Coral Triangle Initiative.
 */
export const CORAL_TRIANGLE = setOf('coral-triangle', [
  'IDN', 'MYS', 'PHL', 'PNG', 'SLB', 'TLS',
])

export const WILD_FLAMINGO = setOf('wild-flamingo', [
  'AFG', 'AGO', 'ARE', 'ARG', 'ARM', 'AZE', 'BDI', 'BGD', 'BHR', 'BHS', 'BOL', 'BRA', 'BWA', 'CHL',
  'CMR', 'COD', 'COL', 'COM', 'CPV', 'CUB', 'CYP', 'DJI', 'DOM', 'DZA', 'ECU', 'EGY', 'ERI', 'ESP',
  'ETH', 'FRA', 'GAB', 'GIN', 'GMB', 'GNB', 'GRC', 'GUY', 'HTI', 'IND', 'IRN', 'IRQ', 'ISR', 'ITA',
  'JAM', 'JOR', 'KAZ', 'KEN', 'KHM', 'KWT', 'LBN', 'LBY', 'MAR', 'MDG', 'MDV', 'MEX', 'MKD', 'MOZ',
  'MRT', 'MWI', 'NAM', 'NLD', 'NPL', 'OMN', 'PAK', 'PER', 'PRT', 'PRY', 'PSE', 'QAT', 'RUS', 'SAU',
  'SDN', 'SEN', 'SLE', 'SOM', 'SUR', 'SVN', 'SYC', 'SYR', 'TTO', 'TUN', 'TUR', 'TZA', 'TKM', 'UGA',
  'URY', 'USA', 'UZB', 'VEN', 'YEM', 'ZAF', 'ZMB', 'ZWE', 'LKA',
])

/**
 * A named natural salt flat, pan, salar, chott, or playa.
 * A salt lake counts when it dries to a salt crust. Artificial salt works do not count.
 */
export const SALT_FLAT = setOf('salt-flat', [
  'IND', 'CHN', 'USA', 'RUS', 'MEX', 'EGY', 'PAK', 'TUR', 'CAN',
  'IRN', 'ZAF', 'AUS', 'ARG', 'KEN', 'ETH', 'SAU', 'PER', 'DZA',
  'CHL', 'ARE', 'BOL', 'LBY', 'TUN', 'UZB', 'KAZ', 'OMN',
  'NAM', 'BWA', 'MNG', 'ERI', 'DJI',
])

/**
 * Dragon fruit grown as a crop, including greenhouse farms.
 * Imported fruit and garden plants do not count. Réunion counts for France.
 */
export const GROWS_DRAGON_FRUIT = setOf('grows-dragon-fruit', [
  'ARG', 'AUS', 'BGD', 'BOL', 'BRA', 'KHM', 'CAN', 'CHN', 'COL', 'CRI', 'CYP', 'DOM',
  'ECU', 'SLV', 'FRA', 'GRC', 'GTM', 'HND', 'IND', 'IDN', 'ISR', 'ITA', 'JAM', 'JPN',
  'KEN', 'LAO', 'MDG', 'MYS', 'MUS', 'MEX', 'MAR', 'MMR', 'NPL', 'NZL', 'NIC', 'NGA',
  'PAK', 'PAN', 'PRY', 'PER', 'PHL', 'PRT', 'RWA', 'SAU', 'SGP', 'ZAF', 'KOR', 'ESP',
  'LKA', 'TWN', 'TZA', 'THA', 'TLS', 'TUR', 'UGA', 'ARE', 'USA', 'VEN', 'VNM',
])

/**
 * A natural cave that holds ice year-round. Glacier tunnels do not count.
 */
export const ICE_CAVE = setOf('ice-cave', [
  'USA', 'CAN', 'ROU', 'SVK', 'AUT', 'ITA', 'ESP', 'RUS', 'DEU', 'JPN', 'ISL', 'FRA',
  'CHE', 'POL', 'IRN', 'SVN', 'CHN', 'GEO', 'CZE', 'NOR', 'MNG', 'MNE', 'HRV', 'KGZ',
])

/**
 * Wild ostriches. IUCN common ostrich native range, Somalia through the Somali ostrich,
 * and introduced resident populations in Australia and Eswatini. Libya is extinct and left out.
 * Farm birds do not count.
 */
export const WILD_OSTRICH = setOf('wild-ostrich', [
  'DZA', 'AGO', 'BWA', 'BFA', 'CMR', 'CAF', 'TCD', 'DJI', 'EGY', 'ERI', 'ETH', 'KEN',
  'MLI', 'MRT', 'MOZ', 'NAM', 'NER', 'NGA', 'SEN', 'ZAF', 'SSD', 'SDN', 'TZA', 'UGA',
  'ZMB', 'ZWE', 'AUS', 'SWZ', 'SOM',
])

/**
 * A country used to film an Indiana Jones movie.
 * Macau counts for China. Nazca scenes filmed in California do not count for Peru.
 */
export const INDIANA_JONES_FILMED = setOf('indiana-jones-filmed', [
  'USA', 'GBR', 'FRA', 'TUN', 'LKA', 'CHN', 'ESP', 'JOR', 'DEU', 'ITA', 'MAR', 'BRA', 'ARG',
])

/**
 * At least one surviving castle originally built between 500 and 1500,
 * including ruins, that served as a fortified residence or defensive stronghold.
 */
export const MEDIEVAL_CASTLE = setOf('medieval-castle', [
  'AFG', 'ALB', 'DZA', 'AND', 'ARG', 'ARM', 'AUT', 'AZE', 'BLR', 'BEL', 'BIH', 'BGR',
  'BFA', 'CHN', 'HRV', 'CYP', 'CZE', 'DNK', 'EGY', 'EST', 'FIN', 'FRA', 'GEO', 'DEU',
  'GHA', 'GRC', 'HUN', 'IND', 'IRN', 'IRQ', 'IRL', 'ISR', 'ITA', 'JPN', 'JOR', 'UNK',
  'LVA', 'LBN', 'LIE', 'LTU', 'LUX', 'MLT', 'MDA', 'MCO', 'MNE', 'MAR', 'MEX', 'MKD',
  'NPL', 'NLD', 'NOR', 'OMN', 'PAK', 'PER', 'POL', 'PRT', 'PRK', 'ROU', 'RUS', 'SMR',
  'SAU', 'SRB', 'SVK', 'SVN', 'KOR', 'ESP', 'LKA', 'SWE', 'CHE', 'SYR', 'TUN', 'TUR',
  'UKR', 'GBR', 'UZB', 'VAT', 'VNM', 'YEM', 'ZWE',
])

/**
 * A sea inlet carved by glaciers. Bays and rias do not count.
 * Scottish sea lochs count for the United Kingdom. Greenland and the Faroe Islands count for Denmark.
 */
export const HAS_FJORD = setOf('has-fjord', [
  'USA', 'RUS', 'GBR', 'CAN', 'ARG', 'CHL', 'SWE', 'IRL', 'DNK', 'NOR', 'NZL', 'ISL',
])

/**
 * The national flag shows exactly one star. A star in the coat of arms counts.
 */
export const FLAG_ONE_STAR = setOf('flag-one-star', [
  'DZA', 'AGO', 'AZE', 'BFA', 'CMR', 'CAF', 'CHL', 'COD', 'CUB', 'DJI', 'ETH', 'GHA',
  'GNB', 'ISR', 'JOR', 'LBR', 'LBY', 'MYS', 'MHL', 'MRT', 'MAR', 'MOZ', 'MMR', 'NRU',
  'PRK', 'PAK', 'PRY', 'SEN', 'SOM', 'SSD', 'SUR', 'TLS', 'TGO', 'TUN', 'TUR', 'VNM', 'ZWE',
])

/**
 * A country used to film an Oscar-winning Best Picture.
 * Switzerland is left out because sources disagree on Oppenheimer.
 */
export const OSCAR_BEST_PICTURE_FILMED = setOf('oscar-best-picture-filmed', [
  'USA', 'GBR', 'IRL', 'FRA', 'ESP', 'MAR', 'MLT', 'ITA', 'GRC', 'TUN', 'JOR', 'CAN',
  'MEX', 'DOM', 'CZE', 'POL', 'ISR', 'IND', 'LKA', 'PHL', 'THA', 'JPN', 'PAK', 'BGD',
  'CHN', 'KOR', 'NZL', 'AUT', 'KEN', 'TZA', 'TUR',
])

/**
 * Wild or long-naturalized baobabs. A single planted tree does not count.
 */
export const HAS_BAOBAB = setOf('has-baobab', [
  'IND', 'NGA', 'ZAF', 'AUS', 'KEN', 'ETH', 'GHA', 'TZA', 'SDN', 'COD', 'YEM', 'AGO',
  'LKA', 'SOM', 'MDG', 'SSD', 'CIV', 'SEN', 'ZWE', 'CMR', 'OMN', 'MRT', 'MOZ', 'ZMB',
  'NAM', 'BWA', 'MLI', 'NER', 'MWI', 'BFA', 'GIN', 'TCD', 'COG', 'GMB', 'ERI', 'BEN',
  'GNB', 'SLE', 'TGO', 'GNQ', 'CAF', 'STP', 'COM',
])

/**
 * A full LEGOLAND theme park. Discovery Centres do not count.
 */
export const LEGOLAND_PARK = setOf('legoland-park', [
  'CHN', 'USA', 'JPN', 'DEU', 'GBR', 'KOR', 'MYS', 'ARE', 'DNK',
])

/**
 * Hosted a BIE World Expo. Taking part does not count.
 * Specialised and horticultural expos are left out. Saudi Expo 2030 has not opened.
 */
export const WORLDS_FAIR_HOST = setOf('worlds-fair-host', [
  'CHN', 'USA', 'JPN', 'DEU', 'GBR', 'FRA', 'ITA', 'ESP', 'CAN', 'AUS', 'BEL', 'AUT', 'ARE', 'HTI',
])

/**
 * A Grammy-winning artist, group, producer, or other credited winner from the country.
 * Birthplace or the country the winner is identified with. Latin Grammys alone do not count.
 * Through the 68th Grammys on February 1, 2026. Puerto Rico counts for the United States.
 */
export const GRAMMY_WINNER = setOf('grammy-winner', [
  'USA', 'GBR', 'CAN', 'AUS', 'NZL', 'IRL', 'FRA', 'DEU', 'ITA', 'ESP', 'PRT', 'NLD',
  'BEL', 'AUT', 'CHE', 'DNK', 'NOR', 'SWE', 'FIN', 'ISL', 'POL', 'CZE', 'HUN', 'ROU',
  'EST', 'LVA', 'RUS', 'UKR', 'LUX', 'MEX', 'ARG', 'BRA', 'CHL', 'COL', 'PER', 'VEN',
  'CUB', 'DOM', 'PAN', 'JAM', 'BRB', 'BHS', 'HTI', 'IND', 'CHN', 'JPN', 'KOR', 'PAK',
  'IRN', 'MYS', 'PHL', 'VNM', 'TWN', 'KAZ', 'AZE', 'MNG', 'LBN', 'ISR', 'ZAF', 'NGA',
  'SEN', 'MLI', 'BEN', 'CPV', 'CMR', 'MAR', 'EGY',
])

/**
 * Hosted the men’s FIFA World Cup through 2026, including co-hosts.
 */
export const FIFA_WORLD_CUP_HOST = setOf('fifa-world-cup-host', [
  'ARG', 'BRA', 'CAN', 'CHL', 'FRA', 'DEU', 'ITA', 'JPN', 'MEX', 'QAT',
  'RUS', 'ZAF', 'KOR', 'ESP', 'SWE', 'CHE', 'GBR', 'USA', 'URY',
])

/**
 * Hosted the men’s Cricket World Cup, including countries that staged official matches.
 */
export const CRICKET_WORLD_CUP_HOST = setOf('cricket-world-cup-host', [
  'ATG', 'AUS', 'BGD', 'BRB', 'GRD', 'GUY', 'IND', 'IRL', 'JAM', 'KEN',
  'NLD', 'NZL', 'PAK', 'KNA', 'LCA', 'ZAF', 'LKA', 'TTO', 'GBR', 'ZWE',
])

/**
 * A commercial cocoa harvest. A trial planting does not count.
 */
export const GROWS_COCOA = setOf('grows-cocoa', [
  'AGO', 'AUS', 'BLZ', 'BEN', 'BOL', 'BRA', 'CMR', 'CAF', 'CHN', 'COL',
  'COM', 'COG', 'CRI', 'CUB', 'DMA', 'DOM', 'COD', 'ECU', 'SLV', 'GNQ',
  'FJI', 'FRA', 'GAB', 'GHA', 'GRD', 'GTM', 'GIN', 'GUY', 'HTI', 'HND',
  'IND', 'IDN', 'CIV', 'JAM', 'LBR', 'MDG', 'MYS', 'MEX', 'FSM', 'NIC',
  'NGA', 'PAN', 'PNG', 'PER', 'PHL', 'LCA', 'VCT', 'WSM', 'STP', 'SLE',
  'SLB', 'LKA', 'SUR', 'TWN', 'TZA', 'THA', 'TLS', 'TGO', 'TTO', 'UGA',
  'USA', 'VUT', 'VEN', 'VNM',
])

/**
 * Commercial Camellia sinensis tea. Herbal tea does not count.
 * Montenegro is left out because its reported tea figure is herbal tea.
 */
export const PRODUCES_TEA = setOf('produces-tea', [
  'ARG', 'AUS', 'AZE', 'BGD', 'BTN', 'BOL', 'BRA', 'BDI', 'CMR', 'CHN',
  'COL', 'COD', 'ECU', 'SLV', 'ETH', 'FRA', 'GEO', 'GTM', 'IND', 'IDN',
  'IRN', 'JPN', 'KEN', 'LAO', 'MDG', 'MWI', 'MYS', 'MLI', 'MUS', 'MOZ',
  'MMR', 'NPL', 'NZL', 'PNG', 'PER', 'PRT', 'RUS', 'RWA', 'SLE', 'ZAF',
  'KOR', 'LKA', 'TWN', 'TZA', 'THA', 'TUR', 'UGA', 'GBR', 'USA', 'VNM',
  'ZMB', 'ZWE',
])

/**
 * A Nobel Prize winner in Literature through the 2026 prize.
 * Iceland counts because of Halldór Laxness. The 2026 prize counts for Canada.
 */
export const NOBEL_LITERATURE = setOf('nobel-literature', [
  'AUS', 'AUT', 'BEL', 'BLR', 'BGR', 'CAN', 'CHL', 'CHN', 'COL', 'CZE',
  'DNK', 'EGY', 'FIN', 'FRA', 'DEU', 'GRC', 'GTM', 'HUN', 'ISL', 'IND',
  'IRL', 'ISR', 'ITA', 'JPN', 'MUS', 'MEX', 'NGA', 'NOR', 'PER', 'POL',
  'PRT', 'ROU', 'RUS', 'LCA', 'ZAF', 'KOR', 'ESP', 'SWE', 'CHE', 'TZA',
  'TTO', 'TUR', 'GBR', 'USA',
])

/**
 * An operating Hard Rock Cafe on the official locations page.
 * A Rock Shop alone does not count. India and Suriname are left out.
 */
export const HARD_ROCK_CAFE = setOf('hard-rock-cafe', [
  'CAN', 'USA', 'MEX', 'PAN', 'DOM', 'KNA', 'ARG', 'BOL', 'BRA', 'CHL',
  'COL', 'GUY', 'PRY', 'VEN', 'AUT', 'CYP', 'HRV', 'CZE', 'GBR', 'DEU',
  'GRC', 'HUN', 'ISL', 'IRL', 'ITA', 'MLT', 'MNE', 'NLD', 'NOR', 'POL',
  'PRT', 'ROU', 'SRB', 'ESP', 'SWE', 'EGY', 'ZAF', 'TUN', 'ARE', 'KHM',
  'CHN', 'IDN', 'JPN', 'MYS', 'MDV', 'MNG', 'NPL', 'PHL', 'SGP', 'THA',
])

/**
 * A confirmed volcanic eruption since 2000, including on a territory.
 */
export const VOLCANO_SINCE_2000 = setOf('volcano-since-2000', [
  'ARG', 'AUS', 'CMR', 'CPV', 'CHL', 'COL', 'COM', 'COD', 'CRI', 'ECU',
  'SLV', 'ERI', 'ETH', 'FRA', 'GRD', 'GTM', 'ISL', 'IND', 'IDN', 'ITA',
  'JPN', 'MEX', 'NZL', 'NIC', 'PNG', 'PER', 'PHL', 'PRT', 'RUS', 'VCT',
  'SLB', 'ZAF', 'ESP', 'TZA', 'TON', 'GBR', 'USA', 'VUT', 'YEM',
])
