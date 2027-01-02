import { COUNTRIES, type Country } from '../data/countries.ts'
import {
  ACTIVE_VOLCANO,
  ATLANTIC,
  CARIBBEAN,
  FOOTBALL,
  DESERT,
  DEVELOPING_INCOME,
  FEMALE_LEADER,
  FLAG_OVER_THREE_COLORS,
  PEACE_TOP_50,
  SEVEN_WONDERS,
  SOVIET_INDEPENDENCE,
  WINTER_GOLD,
  DRIVES_LEFT,
  FLAG_NO_WHITE,
  FLAG_WORDS,
  MONARCHY,
  ONGOING_CONFLICT,
  EQUATOR,
  ASSASSINATED_LEADER,
  FLAG_ANIMAL,
  FLAG_GREEN_YELLOW,
  FLAG_NO_RED_WHITE_BLUE,
  FLAG_STAR,
  FLAG_TWO_COLORS,
  ISLAND,
  LARGER_THAN_FRANCE,
  MEDITERRANEAN,
  MONGOL_EMPIRE,
  MULTIPLE_TIME_ZONES,
  RENAMED_SINCE_1950,
  SMALLER_THAN_NEW_JERSEY,
  SOUTHEAST_ASIA,
  SOUTHERN,
  SUMMER_GOLD,
  FLAG_VERTICAL,
  MIDDLE_EAST,
  TWO_OCEANS,
  COMMON_LEOPARD,
  CAPITAL_ON_ISLAND,
  PEAK_OVER_5000,
  WORLD_CUP_WIN,
  WILD_PENGUINS,
  HAS_GLACIER,
  TACO_BELL,
  FLAG_EXACTLY_TWO,
  BOND_FILMED,
  NOBEL_PEACE,
  AIR_QUALITY_WORST_50,
  PINK_LAKE,
  OTTOMAN_EMPIRE,
  UN_FOUNDING,
  COMMUNIST_GOVERNMENT,
  CORAL_REEF,
  MISS_UNIVERSE,
  STAR_WARS_FILMED,
  HERITAGE_IN_DANGER,
  NO_PERMANENT_RIVER,
  FLAG_SUN_OR_MOON,
  EUROVISION_HOST,
  NATIVE_MONKEY,
  DRINKING_AGE_UNDER_18,
  INDIAN_OCEAN,
  BUILDING_OVER_300,
  WILD_ELEPHANT,
  THREE_SYLLABLES,
  NOLAN_FILMED,
  ROMAN_EMPIRE,
  COAST_OVER_5000,
  NO_STANDING_MILITARY,
  PORTUGUESE_COLONY,
  FLAG_PLANT,
  MORE_VOWELS,
  WILD_COBRA,
  MICHELIN_RESTAURANT,
  RAINFOREST,
  FLAG_COAT_OF_ARMS,
  TROPIC_CAPRICORN,
  NBA_PLAYER,
  HIGH_SPEED_RAIL,
  WILD_RHINO,
  UFC_HOST,
  IKEA_STORE,
  CITIZEN_IN_SPACE,
  NATURAL_GEYSER,
  EUROVISION_WINNER,
  FLAG_BLACK,
  MI_FILMED,
  NUCLEAR_POWER,
  GROWS_BEETS,
  FLAG_TRIANGLE,
  MLB_PLAYER,
  WILD_FLAMINGO,
  PACIFIC,
  WILD_REINDEER,
  F1_HOST,
  GROWS_CRANBERRIES,
  METRO_SYSTEM,
  PRODUCES_NUTMEG,
  CHRISTMAS_SUMMER,
  CAPITAL_NOT_LARGEST,
  WILD_TIGER,
  OLYMPIC_HOST,
  PRODUCES_OLIVE_OIL,
  GROWS_COFFEE,
  FAST_FILMED,
  PORTUGUESE_OFFICIAL,
  MARVEL_FILMED,
  OSCAR_INTERNATIONAL,
  WIMBLEDON_SINGLES,
  UNESCO_DISH,
  RUGBY_WORLD_CUP,
  CHESS_GRANDMASTER,
  JURASSIC_FILMED,
  PALME_DOR,
  DAVIS_CUP,
  WILD_GORILLA,
  ROME_SETTLEMENT,
  ISLANDS_1000,
  ROYAL_PALACE,
  TOUR_DE_FRANCE,
  THREE_HEMISPHERES,
  WINTER_OLYMPICS_HOST,
  ROMAN_AMPHITHEATER,
  ANCIENT_PYRAMID,
  DANUBE,
  G20_2025,
  MEGADIVERSE,
  FLAG_FIVE_STARS,
  WILD_JAGUAR,
  CORAL_TRIANGLE,
  SALT_FLAT,
  GROWS_DRAGON_FRUIT,
  ICE_CAVE,
  WILD_OSTRICH,
  INDIANA_JONES_FILMED,
  MEDIEVAL_CASTLE,
  HAS_FJORD,
  FLAG_ONE_STAR,
  OSCAR_BEST_PICTURE_FILMED,
  HAS_BAOBAB,
  LEGOLAND_PARK,
  WORLDS_FAIR_HOST,
  GRAMMY_WINNER,
  FIFA_WORLD_CUP_HOST,
  CRICKET_WORLD_CUP_HOST,
  GROWS_COCOA,
  PRODUCES_TEA,
  NOBEL_LITERATURE,
  HARD_ROCK_CAFE,
  VOLCANO_SINCE_2000,
} from '../data/traits.ts'
import { rarityByIndex } from './scoring.ts'
import { TERRARUM_FACTS } from './terrarumFacts.ts'

export const LEGS_PER_CHAPTER = 7
export const LEG_SECONDS = 25
export const DEPARTURE_SECONDS = 3
export const FIRST_UNLOCK = '2026-12-05'

export type TableAnswer = {
  id: string
  label: string
  aliases: string[]
  tier: 0 | 1 | 2 | 3 | 4
  points: number
  rarityName: string
  lat: number
  lon: number
  countryId: string
  fact: string
  note: string
}

export type LegPrompt = {
  id: string
  prompt: string
  clue: string
  scope: string
  aside?: string
  answers: TableAnswer[]
  exampleId: string
}

export type Chapter = {
  id: string
  number: number
  title: string
  legs: LegPrompt[]
}

type Recipe = {
  id: string
  prompt: string
  clue: string
  scope: string
  kind: 'country' | 'capital'
  pick: (country: Country) => boolean
  fact: (country: Country) => string
  pinnedTerrarum?: readonly string[]
  minAnswers?: number
  tierOverrides?: Readonly<Record<string, 0 | 1 | 2 | 3 | 4>>
  terrarumNotes?: Readonly<Record<string, string>>
  extraAliases?: Readonly<Record<string, readonly string[]>>
  aside?: string
}

const populationText = new Intl.NumberFormat('en-US')

const RANK_POPULATION: Record<string, number> = {
  VAT: 800,
  UNK: 1_600_000,
  TWN: 23_000_000,
}

function rankPopulation(country: Country) {
  return country.population ?? RANK_POPULATION[country.id] ?? Number.POSITIVE_INFINITY
}

// Shift on a log10 population scale. 1 point is a tenfold population change.
// Negative: easier to name than population suggests. Positive: harder.
// Obscure but populated countries get a shift large enough to leave the low tiers.
const RECALL: Record<string, number> = {
  USA: -1.6, CHN: -1.6, IND: -1.6, RUS: -1.4, BRA: -1.5, GBR: -1.5, FRA: -1.5, DEU: -1.5,
  JPN: -1.5, ITA: -1.4, ESP: -1.4, CAN: -1.4, MEX: -1.4, AUS: -1.4,
  ARG: -1.1, KOR: -1.1, EGY: -1.2, TUR: -1.1, ZAF: -1.1, NGA: -1.0, IDN: -1.0, SAU: -1.0,
  POL: -1.1, NLD: -1.1, SWE: -1.1, NOR: -1.1, GRC: -1.2, IRL: -1.2, PRT: -1.1, CHE: -1.2,
  THA: -1.0, VNM: -1.0, PHL: -0.9, PAK: -0.8, BGD: -0.8, COL: -0.9, PER: -0.9, CHL: -0.9,
  NZL: -1.1, UKR: -1.0, ISR: -1.1, IRN: -1.0, IRQ: -0.9, MAR: -1.0, KEN: -1.0, CUB: -1.2,
  BEL: -1.2, AUT: -1.1, DNK: -1.1, FIN: -1.0, CZE: -0.9, HUN: -0.9, ROU: -0.8, MYS: -0.8,
  SGP: -1.3, ARE: -1.0, GHA: -0.7, ETH: -0.6, DZA: -0.7, VEN: -0.7, ECU: -0.6, CRI: -0.8,
  PAN: -0.7, JAM: -0.9, ISL: -1.2, LUX: -1.3, MCO: -1.4, QAT: -0.9, KWT: -0.7, HRV: -0.8,
  SRB: -0.7, BGR: -0.8, BLR: -0.6, LBN: -0.8, LBY: -0.6, AZE: -0.5, DOM: -0.5, BOL: -0.6,
  URY: -0.5, PRY: -0.3, BHR: -0.6, ALB: -0.5, BRN: -0.4,
  CAF: 1.35, BFA: 1.4, BEN: 1.4, BDI: 1.35, LBR: 1.35, GNB: 0.75, DJI: 0.7, GAB: 0.9,
  TCD: 1.4, NER: 1.35, MLI: 1.25, TGO: 1.45, GIN: 1.2, SLE: 1.35, MWI: 1.3, GNQ: 0.85,
  GMB: 0.55, COG: 0.9, COD: 0.35, CMR: 0.7, CIV: 0.55, SEN: 0.4, MOZ: 0.95, ZMB: 0.9,
  ZWE: 0.45, KHM: 0.35, LAO: 0.7, MMR: 0.4, NPL: 0.25, MNG: 0.55, KAZ: 0.45, UZB: 0.5,
  TKM: 0.7, TJK: 0.7, KGZ: 0.7, GEO: 0.4, ARM: 0.45, MDA: 0.6, SVK: 0.45, SVN: 0.35,
  LTU: 0.4, LVA: 0.45, EST: 0.4, BIH: 0.15, MKD: 0.65, MNE: 0.45, GTM: 0.4, HND: 0.55,
  NIC: 0.5, SLV: 0.45, HTI: 0.2, PNG: 0.6, SUR: 0.7, GUY: 0.7, BLZ: 0.25, RWA: 0.2,
  MDG: 0.25, SWZ: 0.7, LSO: 0.75, ERI: 0.7, COM: 0.65, CPV: 0.55, MUS: 0.15, SYC: 0.35,
  NAM: 0.15, BWA: 0.1, BTN: 0.15,
}

function recallDifficulty(country: Country) {
  const population = Math.max(rankPopulation(country), 500)
  return -Math.log10(population) + (RECALL[country.id] ?? 0)
}

function assignTiers(countries: readonly Country[]) {
  const ranked = [...countries].sort(
    (a, b) => recallDifficulty(a) - recallDifficulty(b) || a.name.localeCompare(b.name),
  )
  const count = ranked.length
  const terrarumCount = count >= 85 ? 2 : 1
  const odysseyRoom = count - terrarumCount - 1
  const odysseyWanted = count >= 45 ? 6 : count >= 30 ? 4 : count >= 16 ? 3 : count >= 8 ? 2 : 1
  const odysseyCount = Math.max(0, Math.min(odysseyRoom, odysseyWanted))
  const commonCount = count - terrarumCount - odysseyCount
  const tiers = new Map<string, 0 | 1 | 2 | 3 | 4>()
  ranked.forEach((country, index) => {
    const fromRarest = count - 1 - index
    let tier: 0 | 1 | 2 | 3 | 4 = 0
    if (fromRarest < terrarumCount) tier = 4
    else if (fromRarest < terrarumCount + odysseyCount) tier = 3
    else if (commonCount > 1) tier = Math.min(2, Math.floor((index * 3) / commonCount)) as 0 | 1 | 2
    tiers.set(country.id, tier)
  })
  return tiers
}

function hasLanguage(country: Country, language: string) {
  return country.languages.includes(language)
}

function borders(country: Country, id: string) {
  return country.borders.some((border) => border.id === id)
}

function lettersOf(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z]/gi, '')
    .toLowerCase()
}

function wordsOf(value: string) {
  return value
    .replace(/[-’']/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function named(country: Country) {
  return lettersOf(country.name)
}

function capitalOf(country: Country) {
  return country.capital ? lettersOf(country.capital) : ''
}

function territoryAside(prompt: string) {
  const text = prompt.toLowerCase()
  if (
    text.includes('caribbean') ||
    text.includes('southeast asia') ||
    text.includes('oceania') ||
    text.includes('south america') ||
    text.includes('mediterranean')
  ) {
    return 'Territories do not count.'
  }
  return undefined
}

function currencyHas(country: Country, word: string) {
  return (country.currency ?? '').toLowerCase().includes(word)
}

const AFRICAN_ISLANDS = new Set(['MDG', 'COM', 'SYC', 'MUS', 'CPV', 'STP'])

function populationFact(country: Country) {
  return `${country.name} had a recorded population of ${populationText.format(country.population ?? 0)} in ${country.populationYear} (World Bank).`
}

function displayName(country: Country) {
  if (country.id === 'GMB') return 'The Gambia'
  if (country.id === 'BHS') return 'The Bahamas'
  if (country.id === 'COG') return 'Republic of the Congo'
  return country.name
}

function terrarumNote(country: Country, aboutCapital: boolean, override?: string) {
  const capital = country.capital
  const fact = override ?? TERRARUM_FACTS[country.id]
  if (!fact) throw new Error(`${country.id} needs a Terrarum fact`)
  if (!aboutCapital || !capital) return fact
  const samePlace = capital.toLowerCase() === country.name.toLowerCase()
  const lead = samePlace
    ? `${capital} is the capital.`
    : `${capital} is the capital of ${displayName(country)}.`
  return `${lead} ${fact}`
}

function pinTerrarum(picked: readonly Country[], tiers: Map<string, 0 | 1 | 2 | 3 | 4>, pins: readonly string[], id: string) {
  const current = picked.filter((country) => tiers.get(country.id) === 4).map((country) => country.id)
  if (pins.length !== current.length) {
    throw new Error(`${id} pins ${pins.length} Terrarum answers, and this pool has ${current.length}`)
  }
  const pinSet = new Set(pins)
  for (const countryId of pins) {
    if (!picked.some((country) => country.id === countryId)) throw new Error(`${countryId} is not an answer for ${id}`)
  }
  const displaced = current.filter((countryId) => !pinSet.has(countryId))
  const promoted = pins.filter((countryId) => tiers.get(countryId) !== 4)
  if (displaced.length !== promoted.length) throw new Error(`${id} could not place its Terrarum answers`)
  for (let index = 0; index < promoted.length; index += 1) {
    const previous = tiers.get(promoted[index]) ?? 0
    tiers.set(promoted[index], 4)
    tiers.set(displaced[index], previous)
  }
}

function buildLeg(recipe: Recipe): LegPrompt {
  const picked = COUNTRIES.filter(recipe.pick)
  const minimum = recipe.minAnswers ?? 10
  if (picked.length < minimum) throw new Error(`${recipe.id} has only ${picked.length} answers`)
  const tiers = assignTiers(picked)
  if (recipe.pinnedTerrarum) pinTerrarum(picked, tiers, recipe.pinnedTerrarum, recipe.id)
  for (const [countryId, tier] of Object.entries(recipe.tierOverrides ?? {})) {
    if (!picked.some((country) => country.id === countryId)) {
      throw new Error(`${countryId} is not an answer for ${recipe.id}`)
    }
    tiers.set(countryId, tier)
  }
  const answers: TableAnswer[] = picked.map((country) => {
    const tier = tiers.get(country.id) ?? 0
    const rarity = rarityByIndex(tier)
    const capital = country.capital ?? country.name
    const countryLabel = displayName(country)
    return {
      id: country.id,
      label: recipe.kind === 'capital' ? capital : countryLabel,
      aliases:
        recipe.kind === 'capital'
          ? [capital]
          : [country.name, country.officialName, ...country.aliases, ...(recipe.extraAliases?.[country.id] ?? [])],
      tier,
      points: rarity.points,
      rarityName: rarity.name,
      lat: country.lat,
      lon: country.lon,
      countryId: country.id,
      fact: recipe.fact(country),
      note:
        tier === 4
          ? terrarumNote(
              country,
              recipe.prompt.toLowerCase().includes('capital'),
              recipe.terrarumNotes?.[country.id],
            )
          : '',
    }
  })
  const example = answers.find((answer) => answer.tier === 2) ?? answers[Math.floor(answers.length / 2)]
  return {
    id: recipe.id,
    prompt: recipe.prompt,
    clue: recipe.clue,
    scope: recipe.scope,
    aside: recipe.aside ?? territoryAside(recipe.prompt),
    answers,
    exampleId: example.id,
  }
}

const CHAPTER_RECIPES: { title: string; legs: Recipe[] }[] = [
  {
    title: 'Island roads',
    legs: [
      {
        id: 'ends-a',
        prompt: 'Name a country that ends in A.',
        clue: 'The last letter of the English name.',
        scope: 'The common English name. Spaces and hyphens are ignored.',
        kind: 'country',
        pick: (country) => named(country).endsWith('a'),
        fact: (country) => `${country.name} ends with the letter A.`,
      },
      {
        id: 'flag-star',
        prompt: 'Name a country with a star on its flag.',
        clue: 'A star is drawn on the flag itself.',
        scope: 'Includes the Southern Cross and the Star of David. A star only in a sports kit does not count.',
        kind: 'country',
        pick: (country) => FLAG_STAR.has(country.id),
        fact: (country) => `${country.name} has a star on its flag.`,
      },
      {
        id: 'island',
        prompt: 'Name an island country.',
        clue: 'The whole country sits on islands.',
        scope: 'The whole country sits on islands. Territories are not separate answers.',
        kind: 'country',
        pick: (country) => ISLAND.has(country.id),
        fact: (country) => `${country.name} is an island country.`,
      },
      {
        id: 'over-50m',
        prompt: 'Name a country with a population over 50 million.',
        clue: 'A large recorded population.',
        scope: 'World Bank population over 50,000,000. Countries missing from that series are not accepted here.',
        kind: 'country',
        pick: (country) => country.population != null && country.population > 50_000_000,
        fact: populationFact,
      },
      {
        id: 'oceania',
        prompt: 'Name a country in Oceania.',
        clue: 'Pacific and Australasian countries.',
        scope: 'Countries classified as Oceania. Islands that are not separate countries do not count.',
        kind: 'country',
        pick: (country) => country.continent === 'Oceania',
        fact: (country) => `${country.name} is a country in Oceania.`,
      },
      {
        id: 'one-neighbor',
        prompt: 'Name a country that borders exactly one other country.',
        clue: 'One land neighbor. Sea borders do not count.',
        scope: 'Countries with exactly one recorded land border.',
        kind: 'country',
        pick: (country) => country.borders.length === 1,
        fact: (country) => `${country.name} shares a land border with exactly one country.`,
      },
      {
        id: 'french',
        prompt: 'Name a country where French is an official language.',
        clue: 'French has to be listed as an official language.',
        scope: 'Official languages stored for each country. A widely spoken language that is not official does not count.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'French'),
        fact: (country) => `French is an official language of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Close reading',
    legs: [
      {
        id: 'six-letters',
        prompt: 'Name a country with exactly six letters.',
        clue: 'Count letters in the English name.',
        scope: 'Spaces, hyphens, and accents are not counted. The common English name is the one that matters.',
        kind: 'country',
        pick: (country) => named(country).length === 6,
        fact: (country) => `${country.name} has six letters in its English name.`,
      },
      {
        id: 'flag-green-yellow',
        prompt: 'Name a country with green and yellow on its flag.',
        clue: 'Both colors have to appear. Gold counts as yellow.',
        scope: 'Other colors may appear too. The flag has to include green and yellow.',
        kind: 'country',
        pick: (country) => FLAG_GREEN_YELLOW.has(country.id),
        fact: (country) => `${country.name}'s flag uses both green and yellow.`,
      },
      {
        id: 'mediterranean',
        prompt: 'Name a country that borders the Mediterranean Sea.',
        clue: 'A coastline on that sea.',
        scope: 'Sovereign countries with a Mediterranean coast. Territories are not separate answers.',
        kind: 'country',
        pick: (country) => MEDITERRANEAN.has(country.id),
        fact: (country) => `${country.name} has a Mediterranean coastline.`,
      },
      {
        id: 'smaller-nj',
        prompt: 'Name a country smaller than New Jersey by land area.',
        clue: 'Land, not ocean territory.',
        scope: 'Land area clearly under New Jersey, about 22,600 square kilometers. Close calls are left out.',
        kind: 'country',
        pick: (country) => SMALLER_THAN_NEW_JERSEY.has(country.id),
        fact: (country) => `${country.name} has less land area than New Jersey.`,
      },
      {
        id: 'caribbean',
        prompt: 'Name a country in the Caribbean.',
        clue: 'An island state of the Caribbean.',
        scope: 'The sovereign island countries of the Caribbean.',
        kind: 'country',
        pick: (country) => CARIBBEAN.has(country.id),
        fact: (country) => `${country.name} is a Caribbean country.`,
      },
      {
        id: 'borders-china',
        prompt: 'Name a country that borders China.',
        clue: 'A land neighbor of China.',
        scope: 'Countries whose recorded land borders include China. China itself does not.',
        kind: 'country',
        pick: (country) => borders(country, 'CHN'),
        fact: (country) => `${country.name} shares a land border with China.`,
      },
      {
        id: 'arabic',
        prompt: 'Name a country where Arabic is an official language.',
        clue: 'Arabic has to be listed as official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'Arabic'),
        fact: (country) => `Arabic is an official language of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Farther out',
    legs: [
      {
        id: 'letter-b',
        prompt: 'Name a country that contains the letter B.',
        clue: 'Look at the English country name.',
        scope: 'The common English name, not a translation.',
        kind: 'country',
        pick: (country) => named(country).includes('b'),
        fact: (country) => `${country.name} contains the letter B.`,
      },
      {
        id: 'flag-animal',
        prompt: 'Name a country with an animal on its flag.',
        clue: 'A creature drawn on the flag.',
        scope: 'Animals in the coat of arms on the flag count. A national animal that is not drawn there does not.',
        kind: 'country',
        pick: (country) => FLAG_ANIMAL.has(country.id),
        fact: (country) => `${country.name} has an animal on its flag.`,
      },
      {
        id: 'landlocked',
        prompt: 'Name a landlocked country.',
        clue: 'A country with no ocean coast.',
        scope: 'Countries marked landlocked in the country list.',
        kind: 'country',
        pick: (country) => country.landlocked,
        fact: (country) => `${country.name} is landlocked.`,
      },
      {
        id: 'under-1m',
        prompt: 'Name a country with a population under one million.',
        clue: 'A small recorded population.',
        scope: 'World Bank population under 1,000,000. Countries missing from that series are not accepted here.',
        kind: 'country',
        pick: (country) => country.population != null && country.population < 1_000_000,
        fact: populationFact,
      },
      {
        id: 'mainland-africa',
        prompt: 'Name a country in mainland Africa.',
        clue: 'On the African continent, not an island state.',
        scope: 'Countries on the African continent. Island states are separate from this set.',
        kind: 'country',
        pick: (country) => country.continent === 'Africa' && !AFRICAN_ISLANDS.has(country.id),
        fact: (country) => `${country.name} is a country on the African mainland.`,
      },
      {
        id: 'five-neighbors',
        prompt: 'Name a country that borders at least five countries.',
        clue: 'Five or more land neighbors.',
        scope: 'Countries with at least five recorded land borders.',
        kind: 'country',
        pick: (country) => country.borders.length >= 5,
        fact: (country) => `${country.name} shares land borders with ${country.borders.length} countries.`,
      },
      {
        id: 'capital-b',
        prompt: 'Name a country whose capital begins with B.',
        clue: 'Type the country, not the city.',
        scope: 'The English name of the capital starts with B.',
        kind: 'country',
        pick: (country) => capitalOf(country).startsWith('b'),
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Scale',
    legs: [
      {
        id: 'two-words',
        prompt: 'Name a country that contains two words.',
        clue: 'The English name has two words.',
        scope: 'A hyphen counts as a word break. A leading "The" counts as a word. Three-word names do not.',
        kind: 'country',
        pick: (country) => wordsOf(displayName(country)).length === 2,
        fact: (country) => `${displayName(country)} is a two-word country name.`,
      },
      {
        id: 'flag-two-colors',
        prompt: 'Name a country whose flag contains exactly two colors.',
        clue: 'Two colors in all, emblem included.',
        scope: 'An emblem counts only when it introduces another color. Shades of the same color count as one.',
        kind: 'country',
        pick: (country) => FLAG_TWO_COLORS.has(country.id),
        fact: (country) => `${country.name}'s flag uses exactly two colors.`,
      },
      {
        id: 'southern',
        prompt: 'Name a country entirely within the Southern Hemisphere.',
        clue: 'All of its land is south of the equator.',
        scope: 'Countries the equator crosses do not count, even if most of the land is south of it.',
        kind: 'country',
        pick: (country) => SOUTHERN.has(country.id),
        fact: (country) => `${country.name} lies entirely south of the equator.`,
      },
      {
        id: 'larger-france',
        prompt: 'Name a country larger than France by land area.',
        clue: 'Land area, compared with metropolitan France.',
        scope: 'Clearly larger than about 552,000 square kilometers. Close calls are left out.',
        kind: 'country',
        pick: (country) => LARGER_THAN_FRANCE.has(country.id),
        fact: (country) => `${country.name} has more land area than metropolitan France.`,
      },
      {
        id: 'south-america',
        prompt: 'Name a country in South America.',
        clue: 'The continent, not a territory.',
        scope: 'Countries classified as South America.',
        kind: 'country',
        pick: (country) => country.continent === 'South America',
        fact: (country) => `${country.name} is a country in South America.`,
      },
      {
        id: 'no-land-border',
        prompt: 'Name a country with no land border.',
        clue: 'It does not touch another country on land.',
        scope: 'Countries with no recorded land border. Sea neighbors do not count as a border here.',
        kind: 'country',
        pick: (country) => country.borders.length === 0,
        fact: (country) => `${country.name} has no land border with another country.`,
      },
      {
        id: 'english',
        prompt: 'Name a country where English is an official language.',
        clue: 'English has to be listed as official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'English'),
        fact: (country) => `English is an official language of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Narrow maps',
    legs: [
      {
        id: 'no-e',
        prompt: 'Name a country that does not contain the letter E.',
        clue: 'The English name has no E.',
        scope: 'The common English name. Accents are ignored, so an é still counts as E.',
        kind: 'country',
        pick: (country) => !named(country).includes('e'),
        fact: (country) => `${country.name} has no letter E in its English name.`,
      },
      {
        id: 'equator',
        prompt: 'Name a country located along the equator.',
        clue: 'The equator crosses its territory.',
        scope: 'Countries the equator runs through. Being nearby is not enough.',
        kind: 'country',
        pick: (country) => EQUATOR.has(country.id),
        fact: (country) => `The equator crosses ${country.name}.`,
      },
      {
        id: 'southeast-asia',
        prompt: 'Name a country in Southeast Asia.',
        clue: 'The region, not all of Asia.',
        scope: 'The sovereign states of Southeast Asia. Territories are not separate answers.',
        kind: 'country',
        pick: (country) => SOUTHEAST_ASIA.has(country.id),
        fact: (country) => `${country.name} is a country in Southeast Asia.`,
      },
      {
        id: 'under-100k',
        prompt: 'Name a country with a population under 100,000.',
        clue: 'One of the smallest recorded populations.',
        scope: 'World Bank population under 100,000. Countries missing from that series are not accepted here.',
        kind: 'country',
        pick: (country) => country.population != null && country.population < 100_000,
        fact: populationFact,
      },
      {
        id: 'seven-neighbors',
        prompt: 'Name a country that borders at least seven countries.',
        clue: 'Seven or more land neighbors.',
        scope: 'Countries with at least seven recorded land borders.',
        kind: 'country',
        pick: (country) => country.borders.length >= 7,
        fact: (country) => `${country.name} shares land borders with ${country.borders.length} countries.`,
      },
      {
        id: 'three-languages',
        prompt: 'Name a country with at least three official languages.',
        clue: 'Three or more are official.',
        scope: 'Official languages stored for each country. Widely spoken languages that are not official do not count.',
        kind: 'country',
        pick: (country) => country.languages.length >= 3,
        fact: (country) => `${country.name} lists ${country.languages.length} official languages.`,
      },
      {
        id: 'capital-two-words',
        prompt: 'Name a country whose capital contains two words.',
        clue: 'Type the country. The city name has two words.',
        scope: 'The English name of the capital. A hyphen counts as a word break.',
        kind: 'country',
        pick: (country) => country.capital != null && wordsOf(country.capital).length === 2,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Marks and money',
    legs: [
      {
        id: 'no-a',
        prompt: 'Name a country that does not contain the letter A.',
        clue: 'The English name has no A.',
        scope: 'The common English name. An accented á still counts as A.',
        kind: 'country',
        pick: (country) => !named(country).includes('a'),
        fact: (country) => `${country.name} has no letter A in its English name.`,
      },
      {
        id: 'franc',
        prompt: 'Name a country that uses a currency called the franc.',
        clue: 'The currency’s name includes “franc.”',
        scope: 'Includes the CFA franc and other francs, not only the Swiss franc.',
        kind: 'country',
        pick: (country) => currencyHas(country, 'franc'),
        fact: (country) => `${country.name} uses the ${country.currency}.`,
      },
      {
        id: 'euro',
        prompt: 'Name a country that uses the euro.',
        clue: 'The euro is its official currency.',
        scope: 'Countries recorded as using the euro. A country that only accepts euros informally does not count.',
        kind: 'country',
        pick: (country) => currencyHas(country, 'euro'),
        fact: (country) => `${country.name} uses the euro.`,
      },
      {
        id: 'dollar',
        prompt: 'Name a country that uses a currency called the dollar.',
        clue: 'The currency’s name includes “dollar.”',
        scope: 'Any official currency called a dollar, not only the US dollar.',
        kind: 'country',
        pick: (country) => currencyHas(country, 'dollar'),
        fact: (country) => `${country.name} uses the ${country.currency}.`,
      },
      {
        id: 'capital-same-letter',
        prompt: 'Name a country whose capital begins with the same letter as the country.',
        clue: 'Type the country. The city starts with the same letter.',
        scope: 'The first letter of the common English names, ignoring “the.”',
        kind: 'country',
        pick: (country) => capitalOf(country).length > 0 && capitalOf(country)[0] === named(country)[0],
        fact: (country) => `${country.capital} and ${country.name} begin with the same letter.`,
      },
      {
        id: 'capital-ends-a',
        prompt: 'Name a country whose capital ends in A.',
        clue: 'Type the country. The city ends in A.',
        scope: 'The last letter of the capital’s English name.',
        kind: 'country',
        pick: (country) => capitalOf(country).endsWith('a'),
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'spanish',
        prompt: 'Name a country where Spanish is an official language.',
        clue: 'Spanish has to be listed as official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'Spanish'),
        fact: (country) => `Spanish is an official language of ${country.name}.`,
      },
    ],
  },
  {
    title: 'How it is spelled',
    legs: [
      {
        id: 'starts-vowel',
        prompt: 'Name a country that starts with a vowel.',
        clue: 'A, E, I, O, or U.',
        scope: 'The first letter of the common English name.',
        kind: 'country',
        pick: (country) => 'aeiou'.includes(named(country)[0] ?? ''),
        fact: (country) => `${country.name} starts with a vowel.`,
      },
      {
        id: 'eight-letters',
        prompt: 'Name a country with exactly eight letters.',
        clue: 'Count letters in the English name.',
        scope: 'Spaces, hyphens, and accents are not counted.',
        kind: 'country',
        pick: (country) => named(country).length === 8,
        fact: (country) => `${country.name} has eight letters in its English name.`,
      },
      {
        id: 'capital-five',
        prompt: 'Name a country whose capital contains exactly five letters.',
        clue: 'Type the country. The city has five letters.',
        scope: 'Letters in the capital’s English name. Spaces and hyphens are not counted.',
        kind: 'country',
        pick: (country) => capitalOf(country).length === 5,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'capital-longer',
        prompt: 'Name a country whose capital has a longer name than the country.',
        clue: 'The city name is longer, letter for letter.',
        scope: 'Letters only. Spaces, hyphens, and accents are not counted.',
        kind: 'country',
        pick: (country) => capitalOf(country).length > named(country).length,
        fact: (country) => `${country.capital} is a longer name than ${country.name}.`,
      },
      {
        id: 'two-languages',
        prompt: 'Name a country with exactly two official languages.',
        clue: 'Two are official, not one and not three.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => country.languages.length === 2,
        fact: (country) => `${country.name} lists ${country.languages.join(' and ')} as official languages.`,
      },
      {
        id: 'letter-z',
        prompt: 'Name a country that contains the letter Z.',
        clue: 'Z is uncommon in English country names.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).includes('z'),
        fact: (country) => `${country.name} contains the letter Z.`,
      },
      {
        id: 'two-neighbors',
        prompt: 'Name a country that borders exactly two countries.',
        clue: 'Two land neighbors, no more.',
        scope: 'Countries with exactly two recorded land borders.',
        kind: 'country',
        pick: (country) => country.borders.length === 2,
        fact: (country) => `${country.name} shares land borders with exactly two countries.`,
      },
    ],
  },
  {
    title: 'Further questions',
    legs: [
      {
        id: 'europe',
        prompt: 'Name a country in Europe.',
        clue: 'The continent.',
        scope: 'Countries classified as Europe.',
        kind: 'country',
        pick: (country) => country.continent === 'Europe',
        fact: (country) => `${country.name} is a country in Europe.`,
      },
      {
        id: 'asia',
        prompt: 'Name a country in Asia.',
        clue: 'The continent.',
        scope: 'Countries classified as Asia.',
        kind: 'country',
        pick: (country) => country.continent === 'Asia',
        fact: (country) => `${country.name} is a country in Asia.`,
      },
      {
        id: 'north-america',
        prompt: 'Name a country in North America.',
        clue: 'The continent.',
        scope: 'Countries classified as North America.',
        kind: 'country',
        pick: (country) => country.continent === 'North America',
        fact: (country) => `${country.name} is a country in North America.`,
      },
      {
        id: 'northern',
        prompt: 'Name a country in the Northern Hemisphere.',
        clue: 'Some of its land is north of the equator.',
        scope: 'Countries entirely south of the equator do not count. Countries the equator crosses still count.',
        kind: 'country',
        pick: (country) => !SOUTHERN.has(country.id),
        fact: (country) => `${country.name} has land in the Northern Hemisphere.`,
      },
      {
        id: 'coastline',
        prompt: 'Name a country with a sea coast.',
        clue: 'It meets the ocean.',
        scope: 'Landlocked countries are not in this set.',
        kind: 'country',
        pick: (country) => !country.landlocked,
        fact: (country) => `${country.name} has a sea coast.`,
      },
      {
        id: 'pop-over-10m',
        prompt: 'Name a country with a population over 10 million.',
        clue: 'A recorded population above that line.',
        scope: 'World Bank population over 10,000,000. Countries missing from that series are not accepted here.',
        kind: 'country',
        pick: (country) => country.population != null && country.population > 10_000_000,
        fact: populationFact,
      },
      {
        id: 'borders-russia',
        prompt: 'Name a country that borders Russia.',
        clue: 'A land neighbor of Russia.',
        scope: 'Countries whose recorded land borders include Russia.',
        kind: 'country',
        pick: (country) => borders(country, 'RUS'),
        fact: (country) => `${country.name} shares a land border with Russia.`,
      },
      {
        id: 'three-neighbors',
        prompt: 'Name a country that borders exactly three countries.',
        clue: 'Three land neighbors, no more.',
        scope: 'Countries with exactly three recorded land borders.',
        kind: 'country',
        pick: (country) => country.borders.length === 3,
        fact: (country) => `${country.name} shares land borders with exactly three countries.`,
      },
      {
        id: 'four-neighbors',
        prompt: 'Name a country that borders exactly four countries.',
        clue: 'Four land neighbors, no more.',
        scope: 'Countries with exactly four recorded land borders.',
        kind: 'country',
        pick: (country) => country.borders.length === 4,
        fact: (country) => `${country.name} shares land borders with exactly four countries.`,
      },
      {
        id: 'letter-y',
        prompt: 'Name a country that contains the letter Y.',
        clue: 'Y in the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).includes('y'),
        fact: (country) => `${country.name} contains the letter Y.`,
      },
      {
        id: 'starts-s',
        prompt: 'Name a country that starts with S.',
        clue: 'The first letter of the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).startsWith('s'),
        fact: (country) => `${country.name} starts with S.`,
      },
      {
        id: 'capital-four',
        prompt: 'Name a country whose capital contains exactly four letters.',
        clue: 'Type the country. The city has four letters.',
        scope: 'Letters in the capital’s English name. Spaces and hyphens are not counted.',
        kind: 'country',
        pick: (country) => capitalOf(country).length === 4,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'capital-starts-m',
        prompt: 'Name a country whose capital begins with M.',
        clue: 'Type the country. The city starts with M.',
        scope: 'The first letter of the capital’s English name.',
        kind: 'country',
        pick: (country) => capitalOf(country).startsWith('m'),
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'same-letter',
        prompt: 'Name a country that starts and ends with the same letter.',
        clue: 'The first and last letters of the English name.',
        scope: 'Spaces and hyphens are ignored.',
        kind: 'country',
        pick: (country) => {
          const letters = named(country)
          return letters.length > 1 && letters[0] === letters[letters.length - 1]
        },
        fact: (country) => `${country.name} starts and ends with the same letter.`,
      },
      {
        id: 'flag-creature',
        prompt: 'Name a country with an animal on its flag.',
        clue: 'A creature drawn on the flag. Mythical creatures count.',
        scope: 'Animals in the coat of arms on the flag count. A national animal that is not drawn there does not.',
        kind: 'country',
        pick: (country) => FLAG_ANIMAL.has(country.id),
        fact: (country) => `${country.name} has an animal on its flag.`,
      },
      {
        id: 'mongol',
        prompt: 'Name a country that was part of the Mongol Empire.',
        clue: 'Ruled by the empire, or held as a vassal.',
        scope: 'Invasions that were not kept do not count.',
        kind: 'country',
        pick: (country) => MONGOL_EMPIRE.has(country.id),
        fact: (country) => `${country.name} was under Mongol rule.`,
      },
      {
        id: 'letter-r',
        prompt: 'Name a country that contains the letter R.',
        clue: 'R in the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).includes('r'),
        fact: (country) => `${country.name} contains the letter R.`,
      },
      {
        id: 'atlantic',
        prompt: 'Name a country that borders the Atlantic Ocean.',
        clue: 'A coast on that ocean.',
        scope: 'The Caribbean, the Gulf of Mexico, and the North Sea count. The Mediterranean, the Baltic, and the Black Sea alone do not.',
        kind: 'country',
        pick: (country) => ATLANTIC.has(country.id),
        fact: (country) => `${country.name} has a coast on the Atlantic Ocean.`,
        tierOverrides: { SLE: 4, KNA: 3, MRT: 2 },
      },
      {
        id: 'flag-words',
        prompt: 'Name a country that has words on its flag.',
        clue: 'Writing on the flag, including a motto in the coat of arms.',
        scope: 'The words have to be written on the flag. A motto that is only a meaning of the colors does not count.',
        kind: 'country',
        pick: (country) => FLAG_WORDS.has(country.id),
        fact: (country) => `${country.name} has words written on its flag.`,
        tierOverrides: { MLT: 4, SMR: 3 },
      },
      {
        id: 'dollar-currency',
        prompt: 'Name a country that uses the dollar currency.',
        clue: 'An official currency called a dollar.',
        scope: 'Any official currency called a dollar, not only the US dollar.',
        kind: 'country',
        pick: (country) => currencyHas(country, 'dollar'),
        fact: (country) => `${country.name} uses the ${country.currency}.`,
        tierOverrides: { NAM: 3 },
        terrarumNotes: { TUV: 'Tuvalu uses the Australian dollar.' },
      },
      {
        id: 'five-letters',
        prompt: "Name a country that's exactly 5 letters long.",
        clue: 'Five letters in the English name.',
        scope: 'The common English name. Spaces and hyphens are not counted.',
        kind: 'country',
        pick: (country) => named(country).length === 5,
        fact: (country) => `${country.name} has exactly five letters.`,
        tierOverrides: { TON: 4, NRU: 3 },
        terrarumNotes: { TON: 'Tonga is the only kingdom in the Pacific that was never colonized.' },
      },
      {
        id: 'monarchy',
        prompt: 'Name a country that is a monarchy.',
        clue: 'A monarch is the head of state.',
        scope: 'Sovereign states whose head of state is a monarch in 2026, including the Commonwealth realms.',
        kind: 'country',
        pick: (country) => MONARCHY.has(country.id),
        fact: (country) => `${country.name} is a monarchy.`,
        tierOverrides: { AND: 4, VAT: 1, BHR: 2, BRN: 2 },
      },
      {
        id: 'flag-no-white',
        prompt: "Name a country that doesn't contain the color white on its flag.",
        clue: 'No white anywhere on the flag.',
        scope: 'White in the emblem counts. Spain is out because its coat of arms includes white.',
        kind: 'country',
        pick: (country) => FLAG_NO_WHITE.has(country.id),
        fact: (country) => `${country.name}'s flag has no white.`,
        tierOverrides: { ERI: 4, PLW: 3 },
      },
      {
        id: 'conflict',
        prompt: 'Name a country that is currently in an ongoing conflict.',
        clue: 'Fighting inside that country.',
        scope: 'A major or minor armed conflict inside the borders as of December 2026. Skirmishes and spillover footnotes do not count.',
        kind: 'country',
        pick: (country) => ONGOING_CONFLICT.has(country.id),
        fact: (country) => `${country.name} is in an ongoing armed conflict.`,
        tierOverrides: {
          RUS: 0, UKR: 0, ISR: 0, PSE: 0, IRN: 0,
          AFG: 1, SYR: 1, IRQ: 1, SDN: 1, YEM: 1, LBN: 1,
          SOM: 2, PAK: 2, MMR: 2, ETH: 2, NGA: 2, HTI: 2, COD: 2,
          LBY: 3, SSD: 3, COL: 3, MLI: 3, NER: 3, CAF: 3, MOZ: 3,
          BFA: 4,
        },
        aside: "The conflict has to be inside the country's borders.",
      },
      {
        id: 'peace-top-50',
        prompt: 'Name a country ranked in the top 50 of the Global Peace Index.',
        clue: 'Among the 50 most peaceful in the 2025 index.',
        scope: 'The 2025 Global Peace Index, ranks 1 through 50. A tie inside that range counts.',
        kind: 'country',
        pick: (country) => PEACE_TOP_50.has(country.id),
        terrarumNotes: {
          MNE: 'Montenegro ranks 34th on the 2025 Global Peace Index.',
        },
        fact: (country) => `${country.name} is in the top 50 of the 2025 Global Peace Index.`,
      },
      {
        id: 'two-vowels',
        prompt: 'Name a country that has exactly 2 vowels (y does not count as a vowel).',
        clue: 'Exactly two of A, E, I, O, or U.',
        scope: 'The common English name. Y does not count. The name has exactly two vowels.',
        kind: 'country',
        pick: (country) => {
          const vowels = new Set(['a', 'e', 'i', 'o', 'u'])
          let count = 0
          for (const letter of named(country)) if (vowels.has(letter)) count += 1
          return count === 2
        },
        tierOverrides: { BTN: 4, TON: 3 },
        fact: (country) => `${country.name} has exactly two vowels.`,
      },
      {
        id: 'active-volcano',
        prompt: 'Name a country who has an active volcano.',
        clue: 'A volcano that has erupted in the last 12,000 years.',
        scope: 'On the country’s own land. A volcano only on a distant territory does not count.',
        kind: 'country',
        pick: (country) => ACTIVE_VOLCANO.has(country.id),
        tierOverrides: { GEO: 4, KNA: 2 },
        terrarumNotes: {
          GEO: 'Mount Kazbek, in Georgia’s Caucasus, is a dormant volcano and one of the country’s highest peaks.',
        },
        fact: (country) => `${country.name} has a volcano that has erupted in the last 12,000 years.`,
      },
      {
        id: 'football',
        prompt: 'Name a country whose most popular sport is football (soccer).',
        clue: 'Association football is the favorite sport.',
        scope: 'Left out when cricket, rugby, baseball, basketball, American football, Australian football, ice hockey, Gaelic games, archery, or wrestling is the clearer favorite.',
        kind: 'country',
        pick: (country) => FOOTBALL.has(country.id),
        tierOverrides: { MUS: 4, UNK: 4, PLW: 3, TUV: 3 },
        terrarumNotes: {
          MUS: 'Mauritius’s national football team is nicknamed Club M. It has never qualified for a World Cup.',
          UNK: 'Kosovo joined FIFA and UEFA in 2016 and played its first official international that year.',
        },
        fact: (country) => `Football is the most popular sport in ${country.name}.`,
      },
      {
        id: 'wonders',
        prompt: 'Name a country that has been home to one of the Seven Wonders of the Ancient or Modern World.',
        clue: 'An ancient wonder, or one of the 2007 New Seven Wonders.',
        scope: 'The Seven Wonders of the Ancient World and the 2007 New Seven Wonders. Later lists do not count.',
        kind: 'country',
        pick: (country) => SEVEN_WONDERS.has(country.id),
        tierOverrides: {
          EGY: 0,
          CHN: 0,
          ITA: 1,
          IND: 1,
          BRA: 1,
          PER: 2,
          MEX: 2,
          GRC: 3,
          JOR: 3,
          TUR: 3,
          IRQ: 4,
        },
        terrarumNotes: {
          IRQ: 'The Hanging Gardens of Babylon, one of the Seven Wonders of the Ancient World, stood in what is now Iraq.',
        },
        fact: (country) => `${country.name} has been home to one of the Seven Wonders.`,
      },
      {
        id: 'med-coast',
        prompt: 'Name a country that has a coastline on the Mediterranean Sea.',
        clue: 'A coast on that sea.',
        scope: 'The country’s own Mediterranean coast. A coast only on the Black Sea or the Atlantic does not count.',
        kind: 'country',
        pick: (country) => MEDITERRANEAN.has(country.id),
        fact: (country) => `${country.name} has a coastline on the Mediterranean Sea.`,
      },
      {
        id: 'double-letter',
        prompt: 'Name a country whose name contains a double letter.',
        clue: 'The same letter twice in a row.',
        scope: 'Inside one word of the common English name. A hyphen does not break the word.',
        kind: 'country',
        pick: (country) =>
          country.name
            .normalize('NFD')
            .replace(/\p{M}/gu, '')
            .toLowerCase()
            .split(/[^a-z]+/)
            .some((word) => {
              for (let index = 1; index < word.length; index += 1) {
                if (word[index] === word[index - 1]) return true
              }
              return false
            }),
        fact: (country) => `${country.name} has a double letter in its name.`,
      },
      {
        id: 'flag-over-three',
        prompt: 'Name a country that has more than 3 colors on its flag.',
        clue: 'Four or more colors, emblem included.',
        scope: 'Two shades of one color count once. Gold counts as yellow. Maroon counts as red. A coat of arms on the national flag counts.',
        kind: 'country',
        pick: (country) => FLAG_OVER_THREE_COLORS.has(country.id),
        tierOverrides: {
          MUS: 4,
          TUV: 3,
          ARE: 2,
          LBY: 2,
          MYS: 2,
          TZA: 2,
          KEN: 1,
          GHA: 1,
          UGA: 1,
          DOM: 1,
          PHL: 1,
        },
        terrarumNotes: {
          MUS: 'Mauritius’s flag is four equal bands: red, blue, yellow, and green.',
        },
        fact: (country) => `${country.name}'s flag has more than three colors.`,
      },
      {
        id: 'winter-gold',
        prompt: 'Name a country that has won gold in the Winter Olympics.',
        clue: 'A gold medal at the Winter Games, through 2026.',
        scope: 'Gold won by that country’s team. Germany includes East and West Germany. A medal won only for the Soviet Union does not count for every successor.',
        kind: 'country',
        pick: (country) => WINTER_GOLD.has(country.id),
        tierOverrides: { UZB: 4, LIE: 3 },
        terrarumNotes: {
          UZB: 'Lina Cheryazova won Uzbekistan’s Winter Olympic gold in aerials at Lillehammer in 1994.',
        },
        fact: (country) => `${country.name} has won a gold medal at the Winter Olympics.`,
      },
      {
        id: 'desert',
        prompt: 'Name a country that has a desert.',
        clue: 'A named desert on its own land.',
        scope: 'A desert named by geographers. Sand dunes only nicknamed deserts, and polar ice, do not count.',
        kind: 'country',
        pick: (country) => DESERT.has(country.id),
        tierOverrides: { ETH: 1 },
        terrarumNotes: {
          DJI: 'The Grand Bara, a flat desert of volcanic sand, covers part of southern Djibouti.',
        },
        fact: (country) => `${country.name} has a desert.`,
      },
      {
        id: 'female-leader',
        prompt: 'Name a country that has a female leader.',
        clue: 'A woman is head of state or head of government.',
        scope: 'In office in December 2026. A governor-general standing in for a king does not count.',
        kind: 'country',
        pick: (country) => FEMALE_LEADER.has(country.id),
        terrarumNotes: {
          VAT: 'Sister Raffaella Petrini has led Vatican City’s government since 2025. The Pope remains head of state.',
        },
        fact: (country) => `${country.name} has a woman as head of state or head of government.`,
      },
      {
        id: 'soviet-independence',
        prompt: 'Name a country that gained independence from the Soviet Union.',
        clue: 'A republic that became sovereign in 1991.',
        scope: 'The 15 union republics, including Russia, which became sovereign states when the Soviet Union dissolved.',
        kind: 'country',
        pick: (country) => SOVIET_INDEPENDENCE.has(country.id),
        terrarumNotes: {
          EST: 'Estonia declared its independence from the Soviet Union on 20 August 1991.',
        },
        fact: (country) => `${country.name} became a sovereign state when the Soviet Union dissolved in 1991.`,
      },
      {
        id: 'no-letter-n',
        prompt: "Name a country that doesn't contain the letter n.",
        clue: 'No N in the English name.',
        scope: 'The common English name. The letter N cannot appear.',
        kind: 'country',
        pick: (country) => !lettersOf(displayName(country)).includes('n'),
        fact: (country) => `${displayName(country)} has no N in its name.`,
      },
      {
        id: 'third-world',
        prompt: 'Name a country that is classified as a 3rd world country.',
        clue: 'A low-income or lower-middle-income economy.',
        scope: 'World Bank low-income and lower-middle-income economies. There is no official third-world list. Upper-middle-income countries are left out.',
        kind: 'country',
        pick: (country) => DEVELOPING_INCOME.has(country.id),
        fact: (country) => `${country.name} is a World Bank low-income or lower-middle-income economy.`,
      },
      {
        id: 'drives-left',
        prompt: 'Name a country that drives on the left side of the road.',
        clue: 'Traffic keeps left.',
        scope: 'The country’s own roads. A foreign territory that drives the other way does not change the country.',
        kind: 'country',
        pick: (country) => DRIVES_LEFT.has(country.id),
        fact: (country) => `${country.name} drives on the left.`,
      },
      {
        id: 'flag-no-rwb',
        prompt: 'Name a country whose flag contains neither red, white nor blue.',
        clue: 'None of those three colors, emblem included.',
        scope: 'Maroon counts as red. Orange does not. Bhutan’s white dragon and Mauritania’s red bands leave them out.',
        kind: 'country',
        pick: (country) => FLAG_NO_RED_WHITE_BLUE.has(country.id),
        fact: (country) => `${country.name}'s flag contains neither red, white, nor blue.`,
        minAnswers: 1,
      },
      {
        id: 'assassinated',
        prompt: 'Name a country whose current or former head of state or government has been assassinated since 1900.',
        clue: 'A leader of that country, killed in 1900 or later.',
        scope: 'Current or former heads of state or government. Judicial executions, colonial governors, and leaders of unrecognized breakaway governments do not count.',
        kind: 'country',
        pick: (country) => ASSASSINATED_LEADER.has(country.id),
        fact: (country) => `A head of state or government of ${country.name} was assassinated since 1900.`,
      },
      {
        id: 'summer-gold',
        prompt: 'Name a country that has won a gold medal in the summer olympics',
        clue: 'A gold medal at the Summer Games.',
        scope: 'The country’s own Olympic team. Winter golds do not count. A gold won for a former country does not count for its successors.',
        kind: 'country',
        pick: (country) => SUMMER_GOLD.has(country.id),
        fact: (country) => `${country.name} has won a Summer Olympics gold medal.`,
      },
      {
        id: 'time-zones',
        prompt: 'Name a country with more than one time zone.',
        clue: 'More than one standard clock.',
        scope: 'Daylight saving is not a second zone. Unofficial local times do not count. Overseas territory does.',
        kind: 'country',
        pick: (country) => MULTIPLE_TIME_ZONES.has(country.id),
        fact: (country) => `${country.name} uses more than one time zone.`,
      },
      {
        id: 'renamed',
        prompt: 'Name a country that has changed its name since 1950.',
        clue: 'The country name, not only the formal title.',
        scope: 'The English name changed in 1950 or later, including a new name taken at independence.',
        kind: 'country',
        pick: (country) => RENAMED_SINCE_1950.has(country.id),
        fact: (country) => `${country.name} has used a different English name since 1950.`,
      },
      {
        id: 'flag-vertical',
        prompt: 'Name a country whose flag has vertical stripes.',
        clue: 'Any vertical stripe on the flag.',
        scope: 'A vertical band counts, including one beside horizontal stripes. A cross, a saltire, or a triangle does not.',
        kind: 'country',
        pick: (country) => FLAG_VERTICAL.has(country.id),
        tierOverrides: {
          VAT: 3,
          TCD: 3,
          BHR: 3,
          VCT: 3,
          DZA: 1,
          ROU: 1,
          ARE: 1,
          CMR: 2,
          LKA: 2,
          BLR: 2,
        },
        terrarumNotes: {
          KAZ: 'Kazakhstan’s flag is sky blue, with a golden sun and steppe eagle, and a vertical golden pattern along the hoist.',
        },
        fact: (country) => `${country.name}'s flag has vertical stripes.`,
      },
      {
        id: 'middle-east',
        prompt: 'Name a country in the Middle East.',
        clue: 'The Arabian Peninsula, the Levant, Egypt, Iran, and Turkey.',
        scope: 'Cyprus and the Caucasus are left out.',
        kind: 'country',
        pick: (country) => MIDDLE_EAST.has(country.id),
        tierOverrides: { PSE: 0, OMN: 3, KWT: 3, JOR: 2 },
        terrarumNotes: {
          BHR: 'Bahrain is an island country in the Persian Gulf, linked to Saudi Arabia by the King Fahd Causeway.',
        },
        fact: (country) => `${country.name} is in the Middle East.`,
      },
      {
        id: 'two-oceans',
        prompt: 'Name a country that borders two or more oceans.',
        clue: 'Two of the five oceans, including the Southern Ocean.',
        scope: 'The 2026 World Population Review list. A sea counts for its ocean, and the Southern Ocean counts.',
        aside: 'A sea counts for its ocean. The Southern Ocean counts.',
        kind: 'country',
        pick: (country) => TWO_OCEANS.has(country.id),
        tierOverrides: { EGY: 1, IDN: 1, MYS: 2 },
        terrarumNotes: {
          TLS: 'Timor-Leste occupies the eastern half of the island of Timor, between the Indian Ocean and the Pacific.',
        },
        fact: (country) => `${country.name} borders two or more oceans.`,
      },
      {
        id: 'leopard',
        prompt: 'Name a country that has leopards living in the wild.',
        clue: 'The common leopard, still living wild.',
        scope: 'Panthera pardus only. Snow leopards and clouded leopards do not count. A country where it may already be gone is left out.',
        aside: 'Common leopards only. Snow leopards and clouded leopards do not count.',
        kind: 'country',
        pick: (country) => COMMON_LEOPARD.has(country.id),
        tierOverrides: {
          DJI: 3,
          AZE: 3,
          ERI: 3,
          GEO: 3,
          TKM: 3,
          MMR: 2,
          COD: 2,
          LKA: 2,
          AGO: 2,
          TZA: 1,
          IRN: 1,
          ETH: 1,
          MYS: 1,
          RUS: 1,
          IRQ: 1,
        },
        terrarumNotes: {
          GNB: 'The common leopard still lives in Guinea-Bissau’s remaining forests.',
        },
        fact: (country) => `Common leopards live wild in ${country.name}.`,
      },
      {
        id: 'capital-island',
        prompt: 'Name a country whose capital is on an island.',
        clue: 'The capital city stands on an island.',
        scope: 'The whole country can be an island, or only the capital. Equatorial Guinea’s capital moved to the mainland in 2026, so it does not count.',
        kind: 'country',
        pick: (country) => CAPITAL_ON_ISLAND.has(country.id),
        tierOverrides: {
          TUV: 3,
          SGP: 1,
          TWN: 1,
          ARE: 1,
          BHR: 2,
          MDV: 2,
          TLS: 2,
          MLT: 2,
          MUS: 2,
          SLB: 2,
          COM: 3,
          GRD: 3,
        },
        terrarumNotes: {
          GMB: 'It stands on St. Mary’s Island, where the Gambia River meets the Atlantic.',
        },
        fact: (country) => `${country.capital ?? country.name} is on an island.`,
      },
      {
        id: 'peak-5000',
        prompt: 'Name a country that has a mountain range exceeding 5,000 meters in elevation.',
        clue: 'A peak inside the borders is higher than 5,000 meters.',
        scope: 'A summit on the border counts. Venezuela and Indonesia fall short of 5,000 meters.',
        aside: '16,404 feet',
        kind: 'country',
        pick: (country) => PEAK_OVER_5000.has(country.id),
        tierOverrides: { PAK: 1, TUR: 1, NPL: 1, IRN: 2, TZA: 2, COD: 3 },
        terrarumNotes: {
          TJK: 'Ismoil Somoni Peak, in the Pamir range, reaches 7,495 meters (24,590 feet).',
        },
        fact: (country) => `${country.name} has a peak higher than 5,000 meters.`,
      },
      {
        id: 'world-cup-win',
        prompt: 'Name a country that has won a FIFA World Cup match.',
        clue: 'A win at the men’s World Cup finals, through 2026.',
        scope: 'Qualifiers do not count. A penalty shoot-out does not turn a draw into a win. England, Scotland, Wales, and Northern Ireland count for the United Kingdom.',
        aside: 'Men’s finals only. Qualifiers and penalty shoot-outs do not count.',
        kind: 'country',
        pick: (country) => WORLD_CUP_WIN.has(country.id),
        extraAliases: {
          GBR: ['England', 'Scotland', 'Wales', 'Northern Ireland'],
          CZE: ['Czech Republic'],
        },
        terrarumNotes: {
          SVN: 'Slovenia beat Algeria 1–0 at the 2010 World Cup, and that remains its only win at the finals.',
        },
        fact: (country) => `${country.name} has won a men’s FIFA World Cup finals match.`,
      },
      {
        id: 'wild-penguins',
        prompt: 'Name a country that has wild penguins.',
        clue: 'A breeding population in the wild.',
        scope: 'Zoos do not count. Birds that only wash ashore do not count. A colony on territory the game does not list separately counts for the country that governs it.',
        aside: 'Zoos and stranded birds do not count.',
        kind: 'country',
        pick: (country) => WILD_PENGUINS.has(country.id),
        terrarumNotes: {
          NAM: 'African penguins breed on islands off Namibia’s coast.',
        },
        fact: (country) => `Wild penguins breed in ${country.name}.`,
      },
      {
        id: 'glaciers',
        prompt: 'Name a country that has glaciers.',
        clue: 'A glacier that is still there.',
        scope: 'Seasonal snow does not count. Greenland counts for Denmark.',
        aside: 'Seasonal snow does not count.',
        kind: 'country',
        pick: (country) => HAS_GLACIER.has(country.id),
        tierOverrides: {
          IDN: 1,
          ITA: 1,
          PAK: 1,
          ESP: 1,
          NOR: 1,
          ISL: 1,
          TUR: 2,
          KEN: 2,
          IRN: 2,
          UGA: 3,
          MMR: 3,
        },
        terrarumNotes: {
          MNE: 'Debeli Namet, on Durmitor, is Montenegro’s glacier.',
        },
        fact: (country) => `${country.name} has glaciers.`,
      },
      {
        id: 'taco-bell',
        prompt: 'Name a country that has a Taco Bell.',
        clue: 'At least one restaurant open now.',
        scope: 'A closed restaurant or an announced location does not count.',
        kind: 'country',
        pick: (country) => TACO_BELL.has(country.id),
        tierOverrides: {
          IDN: 1,
          THA: 1,
          PHL: 1,
          DEU: 1,
          MYS: 2,
          KWT: 3,
          LKA: 3,
        },
        terrarumNotes: {
          MDA: 'Moldova’s first Taco Bell opened in Chișinău in 2026.',
        },
        fact: (country) => `${country.name} has a Taco Bell.`,
      },
      {
        id: 'flag-exactly-two',
        prompt: 'Name a country whose national flag contains exactly two colors.',
        clue: 'Two colors in all. White counts.',
        scope: 'Colors in an emblem or coat of arms count. Shades of the same color count as one.',
        aside: 'White counts. Colors in the emblem count.',
        kind: 'country',
        pick: (country) => FLAG_EXACTLY_TWO.has(country.id),
        tierOverrides: {
          MCO: 4,
          PLW: 3,
          BGD: 1,
          IDN: 1,
          PAK: 1,
          TUR: 1,
          VNM: 1,
          SGP: 2,
          MAR: 2,
          TUN: 3,
          BHR: 3,
        },
        terrarumNotes: {
          MCO: 'Monaco’s flag is two horizontal bands, red over white.',
        },
        fact: (country) => `${country.name}'s flag uses exactly two colors.`,
      },
      {
        id: 'bond-filmed',
        prompt: 'Name a country where a James Bond movie was filmed.',
        clue: 'A real location in an official Bond film.',
        scope: 'Fictional settings do not count. A territory counts for the country that governs it. England, Scotland, Wales, and Northern Ireland count for the United Kingdom.',
        kind: 'country',
        pick: (country) => BOND_FILMED.has(country.id),
        extraAliases: {
          GBR: ['England', 'Scotland', 'Wales', 'Northern Ireland', 'Gibraltar'],
          USA: ['Puerto Rico'],
          CHN: ['Hong Kong', 'Macau', 'Macao'],
          DNK: ['Faroe Islands', 'Faroes'],
        },
        tierOverrides: {
          BRA: 1,
          IND: 1,
          DEU: 1,
          MAR: 2,
          THA: 2,
          TUR: 2,
          AZE: 3,
          CZE: 3,
          BHS: 4,
          VAT: 3,
        },
        terrarumNotes: {
          BHS: 'Thunderball filmed its underwater scenes in the Bahamas.',
        },
        fact: (country) => `A James Bond movie was filmed in ${country.name}.`,
      },
      {
        id: 'nobel-peace',
        prompt: 'Name a country that has produced a Nobel Peace Prize winner.',
        clue: 'An individual laureate, by nationality.',
        scope: 'Birthplace does not count. Organizations do not count.',
        aside: 'Individuals only. Organizations do not count.',
        kind: 'country',
        pick: (country) => NOBEL_PEACE.has(country.id),
        tierOverrides: {
          BGD: 1,
          PAK: 1,
          EGY: 1,
          PHL: 2,
          ETH: 2,
          KEN: 2,
          COD: 3,
        },
        terrarumNotes: {
          LBR: 'Ellen Johnson Sirleaf and Leymah Gbowee of Liberia shared the 2011 Nobel Peace Prize.',
        },
        fact: (country) => `${country.name} has a Nobel Peace Prize laureate.`,
      },
      {
        id: 'air-quality-50',
        prompt: 'Name a country that ranks among the 50 worst countries for air quality.',
        clue: 'The most polluted end of the latest IQAir ranking.',
        scope: 'IQAir 2025 World Air Quality Report, ranked by annual PM2.5. A country with no measurement that year does not count.',
        aside: 'IQAir 2025, by annual PM2.5.',
        kind: 'country',
        pick: (country) => AIR_QUALITY_WORST_50.has(country.id),
        tierOverrides: {
          BGD: 1,
          ETH: 1,
          IDN: 1,
          THA: 1,
          PHL: 1,
          KWT: 2,
          COD: 2,
          SRB: 2,
          LBY: 2,
          MMR: 2,
          BHR: 3,
          BIH: 4,
          DJI: 3,
        },
        terrarumNotes: {
          BIH: 'In the IQAir 2025 ranking, Bosnia and Herzegovina’s annual PM2.5 was 23.4.',
        },
        fact: (country) => `${country.name} ranks among the 50 most polluted countries by PM2.5.`,
      },
      {
        id: 'pink-lake',
        prompt: 'Name a country that has a naturally occurring pink lake.',
        clue: 'A natural lake that turns pink.',
        scope: 'The color comes from salt, algae, or minerals. A pond built as a salt works does not count.',
        kind: 'country',
        pick: (country) => PINK_LAKE.has(country.id),
        tierOverrides: {
          AUS: 0, SEN: 0, BOL: 0,
          USA: 1, MEX: 1, TUR: 1, CAN: 1, RUS: 1,
          IRN: 2, IND: 2, UKR: 2, TZA: 2,
          KAZ: 3, AZE: 3,
          ROU: 4,
        },
        terrarumNotes: {
          ROU: 'Lake Techirghiol, on Romania’s Black Sea coast, turned pink in 2023 from algae.',
        },
        fact: (country) => `${country.name} has a naturally pink lake.`,
      },
      {
        id: 'ottoman',
        prompt: 'Name a country that was once part of the Ottoman Empire.',
        clue: 'Ottoman land, or a long-term vassal.',
        scope: 'A campaign that did not hold the land does not count.',
        kind: 'country',
        pick: (country) => OTTOMAN_EMPIRE.has(country.id),
        tierOverrides: {
          TUR: 0, EGY: 0, GRC: 0, IRQ: 0, SYR: 0,
          SAU: 1, DZA: 1, TUN: 1, LBY: 1, BGR: 1, SRB: 1, HUN: 1, ROU: 1, BIH: 1,
          ALB: 2, HRV: 2, CYP: 2, JOR: 2, LBN: 2, PSE: 2, MKD: 2, MNE: 2, MDA: 2, UKR: 2, YEM: 2, ARM: 2, GEO: 2, ISR: 2, SDN: 2,
          KWT: 3, QAT: 3, SSD: 3, UNK: 3,
          ERI: 4,
        },
        terrarumNotes: {
          ERI: 'The Ottoman Empire’s Habesh province included Massawa, on the coast of what is now Eritrea.',
        },
        fact: (country) => `${country.name} was once part of the Ottoman Empire.`,
      },
      {
        id: 'un-founding',
        prompt: 'Name a country that was a founding member of the United Nations.',
        clue: 'One of the 51 members from 1945.',
        scope: 'Czechoslovakia counts for Czechia and Slovakia. Yugoslavia counts for each successor state. The Soviet Union counts for Russia. Belarus and Ukraine signed on their own.',
        kind: 'country',
        pick: (country) => UN_FOUNDING.has(country.id),
        tierOverrides: {
          USA: 0, GBR: 0, FRA: 0, CHN: 0, RUS: 0, IND: 0,
          CAN: 1, AUS: 1, BRA: 1, MEX: 1, ARG: 1, TUR: 1, EGY: 1, ZAF: 1, POL: 1, NLD: 1, BEL: 1, GRC: 1, PHL: 1, SAU: 1,
          BOL: 2, BLR: 2, CHL: 2, COL: 2, CRI: 2, CUB: 2, CZE: 2, SVK: 2, DNK: 2, DOM: 2, ECU: 2, ETH: 2, GTM: 2, IRN: 2, IRQ: 2, LBN: 2, NZL: 2, NOR: 2, PAN: 2, PER: 2, SYR: 2, UKR: 2, URY: 2, VEN: 2, BIH: 2, HRV: 2, MNE: 2, MKD: 2, SRB: 2, SVN: 2,
          LUX: 3, HTI: 3, PRY: 3, NIC: 3, SLV: 3, HND: 3,
          LBR: 4,
        },
        terrarumNotes: {
          LBR: 'Liberia signed the United Nations Charter in 1945 and is one of the 51 founding members.',
        },
        fact: (country) => `${country.name} was a founding member of the United Nations.`,
      },
      {
        id: 'communist',
        prompt: 'Name a country that has had a communist government.',
        clue: 'A government, including a short-lived one.',
        scope: 'The Communist Crimes country list. A communist party that never held power does not count.',
        kind: 'country',
        pick: (country) => COMMUNIST_GOVERNMENT.has(country.id),
        tierOverrides: {
          CHN: 0, RUS: 0, CUB: 0, VNM: 0, PRK: 0,
          DEU: 1, POL: 1, HUN: 1, ROU: 1, UKR: 1, BLR: 1, CZE: 1, KAZ: 1, UZB: 1, BGR: 1, SRB: 1, LAO: 1,
          ARM: 2, AZE: 2, KHM: 2, GEO: 2, KGZ: 2, MNG: 2, TJK: 2, TKM: 2, ALB: 2, BIH: 2, HRV: 2, EST: 2, LVA: 2, LTU: 2, MNE: 2, SVK: 2, SVN: 2, AGO: 2, ETH: 2, NIC: 2, ESP: 2, COL: 2,
          GRC: 3, FIN: 3, PER: 3, MDA: 3, MOZ: 3, MKD: 3,
          NPL: 4,
        },
        terrarumNotes: {
          NPL: 'Nepal’s Maoist leader Pushpa Kamal Dahal became prime minister after the 2008 election.',
        },
        fact: (country) => `${country.name} has had a communist government.`,
      },
      {
        id: 'coral-reef',
        prompt: 'Name a country that has coral reefs.',
        clue: 'A reef in its seas, including overseas territory.',
        scope: 'The 2001 World Atlas of Coral Reefs. Overseas territory counts for the country that governs it.',
        kind: 'country',
        pick: (country) => CORAL_REEF.has(country.id),
        tierOverrides: {
          AUS: 0, IDN: 0, PHL: 0, USA: 0, MEX: 0, EGY: 0,
          JPN: 1, THA: 1, MYS: 1, IND: 1, BRA: 1, CUB: 1, BHS: 1, MDV: 1, FJI: 1, JAM: 1, SAU: 1, VNM: 1, TZA: 1, KEN: 1, CHN: 1, BLZ: 1, SYC: 1, MDG: 1, MOZ: 1, DOM: 1, PAN: 1, CRI: 1, HND: 1, NZL: 1,
          ARE: 2, ATG: 2, BGD: 2, BHR: 2, BRB: 2, BRN: 2, COL: 2, DJI: 2, DMA: 2, ECU: 2, ERI: 2, FSM: 2, GRD: 2, HTI: 2, IRN: 2, KHM: 2, KIR: 2, KNA: 2, LCA: 2, MHL: 2, MMR: 2, NIC: 2, NRU: 2, OMN: 2, PLW: 2, PNG: 2, QAT: 2, SDN: 2, SGP: 2, SLB: 2, SOM: 2, TON: 2, TTO: 2, TUV: 2, TWN: 2, VCT: 2, VEN: 2, VUT: 2, WSM: 2, YEM: 2, FRA: 2, GBR: 2,
          ISR: 3, NLD: 3, KWT: 3, MUS: 3, LKA: 3, COM: 3,
          JOR: 4,
        },
        terrarumNotes: {
          JOR: 'Coral reefs line Jordan’s short Red Sea coast at Aqaba.',
        },
        fact: (country) => `${country.name} has coral reefs.`,
      },
      {
        id: 'miss-universe',
        prompt: 'Name a country that has won Miss Universe.',
        clue: 'A titleholder from 1952 through 2026.',
        scope: 'A winner who was later dethroned still counts. Puerto Rico competes separately and is not a country in the game.',
        kind: 'country',
        pick: (country) => MISS_UNIVERSE.has(country.id),
        tierOverrides: {
          USA: 0, VEN: 0, PHL: 0, MEX: 0, IND: 0,
          ZAF: 1, SWE: 1, FRA: 1, BRA: 1, COL: 1, JPN: 1, THA: 1, AUS: 1,
          CAN: 2, TTO: 2, FIN: 2, PER: 2, DEU: 2, ARG: 2, GRC: 2, ESP: 2, ISR: 2, NZL: 2, CHL: 2, NLD: 2, NOR: 2, PAN: 2, DOM: 2, NIC: 2, RUS: 2,
          NAM: 3, AGO: 3, DNK: 3, LBN: 3,
          BWA: 4,
        },
        terrarumNotes: {
          BWA: 'Mpule Kwelagobe of Botswana won Miss Universe in 1999.',
        },
        fact: (country) => `${country.name} has won Miss Universe.`,
      },
      {
        id: 'star-wars',
        prompt: 'Name a country where a Star Wars project was filmed.',
        clue: 'A real filming location.',
        scope: 'Venture’s list of Star Wars filming locations. A territory counts for the country that governs it.',
        kind: 'country',
        pick: (country) => STAR_WARS_FILMED.has(country.id),
        tierOverrides: {
          USA: 0, GBR: 0,
          IRL: 1, ESP: 1, ITA: 1, NOR: 1,
          AUS: 2, ISL: 2, HRV: 2, JOR: 2, THA: 2, GTM: 2, TUN: 2,
          CHE: 3, MDV: 3,
          BOL: 4,
        },
        terrarumNotes: {
          BOL: 'The salt flat of Salar de Uyuni in Bolivia stood in for the planet Crait in The Last Jedi.',
        },
        fact: (country) => `A Star Wars project was filmed in ${country.name}.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'heritage-danger',
        prompt: 'Name a country that has a UNESCO World Heritage Site in danger.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => HERITAGE_IN_DANGER.has(country.id),
        tierOverrides: {
          USA: 0, MEX: 0, IDN: 0, PER: 0, UKR: 0,
          KEN: 1, TZA: 1, VEN: 1, PAN: 1, HND: 1, ROU: 1, IRQ: 1, SYR: 1, YEM: 1, LBY: 1,
          AFG: 2, BOL: 2, CIV: 2, COD: 2, GIN: 2, LBN: 2, MLI: 2, NER: 2, SRB: 2, PSE: 2, SSD: 2, UZB: 2,
          CAF: 3, SLB: 3, SUR: 3, UNK: 3,
          FSM: 4,
        },
        terrarumNotes: {
          FSM: 'Nan Madol, the stone city built on islets off Pohnpei, has been on the danger list since 2016.',
        },
        fact: (country) => `${country.name} has a World Heritage Site in danger.`,
      },
      {
        id: 'no-river',
        prompt: 'Name a country that has no permanent natural rivers.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => NO_PERMANENT_RIVER.has(country.id),
        tierOverrides: {
          SAU: 0, ARE: 0, QAT: 0,
          KWT: 1, BHR: 1, YEM: 1, LBY: 1,
          MDV: 2, DJI: 2, MCO: 2, TON: 2,
          KIR: 3, MHL: 3, TUV: 3, VAT: 3, NRU: 3,
          MLT: 4,
        },
        terrarumNotes: {
          MLT: 'Malta has valleys that run after rain, and no river that lasts the year.',
        },
        fact: (country) => `${country.name} has no permanent natural river.`,
      },
      {
        id: 'no-letter-u',
        prompt: 'Name a country that does not contain the letter u.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => !lettersOf(displayName(country)).includes('u'),
        tierOverrides: {
          BRA: 0, CAN: 0, CHN: 0, FRA: 0, DEU: 0, IND: 0, ITA: 0, JPN: 0, MEX: 0, ESP: 0,
          DZA: 1, ARG: 1, BGD: 1, CHL: 1, COL: 1, EGY: 1, ETH: 1, GHA: 1, GRC: 1, IDN: 1, IRN: 1, IRQ: 1, IRL: 1, ISR: 1, KEN: 1, MYS: 1, MAR: 1, NLD: 1, NGA: 1, PAK: 1, PHL: 1, POL: 1, SGP: 1, SWE: 1, CHE: 1, THA: 1, VNM: 1,
          AFG: 2, ALB: 2, AGO: 2, ARM: 2, AZE: 2, BHS: 2, BHR: 2, BRB: 2, BLZ: 2, BEN: 2, BOL: 2, BIH: 2, BWA: 2, KHM: 2, CMR: 2, CPV: 2, TCD: 2, COM: 2, CRI: 2, HRV: 2, CZE: 2, DNK: 2, COD: 2, SLV: 2, ERI: 2, EST: 2, SWZ: 2, FJI: 2, FIN: 2, GAB: 2, GEO: 2, HTI: 2, ISL: 2, CIV: 2, JAM: 2, JOR: 2, KAZ: 2, UNK: 2, KGZ: 2, LAO: 2, LVA: 2, LBN: 2, LSO: 2, LBR: 2, LBY: 2, MDG: 2, MWI: 2, MDV: 2, MLI: 2, MLT: 2, MDA: 2, MCO: 2, MNG: 2, MNE: 2, MMR: 2, NAM: 2, NPL: 2, NZL: 2, NER: 2, PRK: 2, NOR: 2, OMN: 2, PSE: 2, PAN: 2, QAT: 2, ROU: 2, RWA: 2, KNA: 2, WSM: 2, SEN: 2, SRB: 2, SYC: 2, SVK: 2, SVN: 2, SOM: 2, LKA: 2, SYR: 2, TWN: 2, TJK: 2, TZA: 2, TGO: 2, YEM: 2, ZMB: 2, ZWE: 2, VAT: 2,
          AND: 3, DMA: 3, GRD: 3, LIE: 3, MHL: 3, FSM: 3, SMR: 3, TON: 3, SLB: 3, TTO: 3, TLS: 3, GMB: 3, SLE: 3, VCT: 3, MKD: 3,
          KIR: 4, STP: 4,
        },
        terrarumNotes: {
          KIR: 'Kiribati is spelled with no letter U.',
          STP: 'São Tomé and Príncipe is spelled with no letter U.',
        },
        fact: (country) => `${displayName(country)} has no U in its name.`,
      },
      {
        id: 'flag-sun-moon',
        prompt: 'Name a country that has a sun or a moon on its flag.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => FLAG_SUN_OR_MOON.has(country.id),
        tierOverrides: {
          JPN: 0, TUR: 0, PAK: 0, ARG: 0, MYS: 0,
          SGP: 1, DZA: 1, PHL: 1, BGD: 1, URY: 1, KAZ: 1, NPL: 1, TUN: 1,
          AZE: 2, BRN: 2, COM: 2, CRI: 2, ECU: 2, HRV: 2, KGZ: 2, LBY: 2, MDV: 2, MKD: 2, MNG: 2, MRT: 2, NAM: 2, NER: 2, RWA: 2, TKM: 2, TWN: 2, UZB: 2, BOL: 2,
          ATG: 3, KIR: 3, PLW: 3, LAO: 3,
          MWI: 4,
        },
        terrarumNotes: {
          MWI: 'Malawi’s flag shows a red rising sun on the black band.',
        },
        fact: (country) => `${country.name} has a sun or a moon on its flag.`,
      },
      {
        id: 'eurovision-host',
        prompt: 'Name a country that hosted a Eurovision contest.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => EUROVISION_HOST.has(country.id),
        tierOverrides: {
          GBR: 0, FRA: 0, ITA: 0, SWE: 0, DEU: 0,
          ESP: 1, NLD: 1, IRL: 1, NOR: 1, CHE: 1, AUT: 1, GRC: 1,
          BEL: 2, DNK: 2, ISR: 2, PRT: 2, UKR: 2, RUS: 2, TUR: 2, HRV: 2, SRB: 2, FIN: 2,
          EST: 3, AZE: 3, LUX: 3,
          LVA: 4,
        },
        terrarumNotes: {
          LVA: 'Latvia hosted the Eurovision Song Contest in Riga in 2003, after winning in 2002.',
        },
        fact: (country) => `${country.name} has hosted the Eurovision Song Contest.`,
      },
      {
        id: 'native-monkey',
        prompt: 'Name a country that has a native species of monkey.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => NATIVE_MONKEY.has(country.id),
        tierOverrides: {
          BRA: 0, IDN: 0, IND: 0, JPN: 0, KEN: 0, MEX: 0,
          ARG: 1, BGD: 1, CHN: 1, COD: 1, COL: 1, ETH: 1, MAR: 1, MYS: 1, NGA: 1, PAK: 1, PER: 1, PHL: 1, THA: 1, TZA: 1, VNM: 1, ZAF: 1, KHM: 1, NPL: 1,
          AFG: 2, AGO: 2, BDI: 2, BEN: 2, BLZ: 2, BOL: 2, BWA: 2, CIV: 2, CMR: 2, COG: 2, CRI: 2, DZA: 2, ECU: 2, ERI: 2, FRA: 2, GAB: 2, GHA: 2, GIN: 2, GNQ: 2, GTM: 2, HND: 2, LAO: 2, LBR: 2, LKA: 2, MLI: 2, MMR: 2, MOZ: 2, MRT: 2, MWI: 2, NAM: 2, NER: 2, NIC: 2, PAN: 2, PRY: 2, RWA: 2, SDN: 2, SEN: 2, SGP: 2, SLE: 2, SLV: 2, SOM: 2, SSD: 2, SWZ: 2, TCD: 2, TGO: 2, TTO: 2, TWN: 2, UGA: 2, VEN: 2, ZMB: 2, ZWE: 2,
          BRN: 3, BTN: 3, DJI: 3, GUY: 3, SAU: 3, SUR: 3, YEM: 3, BFA: 3, CAF: 3, GNB: 3, GMB: 3,
          LSO: 4, TLS: 4,
        },
        terrarumNotes: {
          LSO: 'Lesotho’s native monkey is the chacma baboon, which lives in the Maloti mountains.',
          TLS: 'Timor-Leste’s native monkey is the long-tailed macaque.',
        },
        fact: (country) => `${country.name} has a native species of monkey.`,
      },
      {
        id: 'drinking-age',
        prompt: 'Name a country that has a legal drinking age below 18.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => DRINKING_AGE_UNDER_18.has(country.id),
        tierOverrides: {
          DEU: 0, CHE: 0, AUT: 0, BEL: 0,
          DNK: 1, CUB: 1, LUX: 1,
          MLT: 2, LIE: 2, GMB: 2, CAF: 2, STP: 2,
          LCA: 3, VCT: 3, DMA: 3, GRD: 3,
          SMR: 4,
        },
        terrarumNotes: {
          SMR: 'San Marino’s law sets 16 as the age for buying or being served alcohol.',
        },
        fact: (country) => `${country.name} has a legal drinking age below 18.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'indian-ocean',
        prompt: 'Name a country with a coastline on the Indian Ocean.',
        clue: 'The Red Sea and the Persian Gulf count.',
        scope: 'The Indian Ocean, including the Red Sea, the Persian Gulf, the Arabian Sea, and the Bay of Bengal. A coast on an overseas territory counts for the country that governs it.',
        aside: 'The Red Sea, the Persian Gulf, and an overseas territory count.',
        kind: 'country',
        pick: (country) => INDIAN_OCEAN.has(country.id),
        tierOverrides: {
          IND: 0, IDN: 0, AUS: 0, ZAF: 0, EGY: 0, THA: 0,
          PAK: 1, BGD: 1, KEN: 1, TZA: 1, MYS: 1, LKA: 1, SAU: 1, ARE: 1, SGP: 1,
          IRN: 2, IRQ: 2, YEM: 2, OMN: 2, MMR: 2, MOZ: 2, MDG: 2, SOM: 2, SDN: 2, JOR: 2, ISR: 2, KWT: 2, QAT: 2, FRA: 2, GBR: 2,
          MDV: 3, BHR: 3, COM: 3, TLS: 3, DJI: 3, ERI: 3,
          SYC: 4,
        },
        terrarumNotes: {
          SYC: 'Seychelles is an island country in the Indian Ocean, northeast of Madagascar.',
        },
        fact: (country) => `${country.name} has a coastline on the Indian Ocean.`,
      },
      {
        id: 'building-300',
        prompt: 'Name a country that has a building taller than 300m (984 ft).',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => BUILDING_OVER_300.has(country.id),
        tierOverrides: {
          CHN: 0, USA: 0, ARE: 0, JPN: 0, MYS: 0,
          KOR: 1, IND: 1, AUS: 1, CAN: 1, THA: 1, SAU: 1, RUS: 1, GBR: 1,
          IDN: 2, PHL: 2, VNM: 2, MEX: 2, TUR: 2, QAT: 2, TWN: 2, EGY: 2, POL: 2,
          ISR: 3, KWT: 3, KAZ: 3,
          PRK: 4,
        },
        terrarumNotes: {
          PRK: 'The Ryugyong Hotel in Pyongyang rises well above 300 meters.',
        },
        fact: (country) => `${country.name} has a completed building taller than 300 meters.`,
      },
      {
        id: 'wild-elephant',
        prompt: 'Name a country that has a wild elephant population.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => WILD_ELEPHANT.has(country.id),
        tierOverrides: {
          IND: 0, KEN: 0, ZAF: 0, THA: 0, TZA: 0, IDN: 0,
          LKA: 1, BWA: 1, ZWE: 1, MYS: 1, NPL: 1, UGA: 1, CHN: 1, ZMB: 1, NAM: 1, MOZ: 1,
          AGO: 2, CMR: 2, COG: 2, BFA: 2, BEN: 2, COD: 2, ETH: 2, GHA: 2, GAB: 2, NGA: 2, BGD: 2, VNM: 2, MMR: 2, KHM: 2, LAO: 2, MWI: 2, CIV: 2, MLI: 2, TCD: 2, SSD: 2, GIN: 2, RWA: 2, LBR: 2, NER: 2,
          BTN: 3, ERI: 3, GNB: 3, SWZ: 3, SLE: 3, SDN: 3, TGO: 3, GNQ: 3, CAF: 3,
          SEN: 4,
        },
        terrarumNotes: {
          SEN: 'Senegal’s last known wild elephant is a single bull in Niokolo-Koba National Park.',
        },
        fact: (country) => `${country.name} has a wild elephant population.`,
      },
      {
        id: 'borders-germany',
        prompt: 'Name a country that has a land border with Germany.',
        clue: '',
        scope: '',
        kind: 'country',
        minAnswers: 9,
        pick: (country) => country.borders.some((border) => border.id === 'DEU'),
        tierOverrides: {
          FRA: 0, NLD: 0, POL: 0,
          AUT: 1, CHE: 1, BEL: 1,
          DNK: 2,
          CZE: 3,
          LUX: 4,
        },
        terrarumNotes: {
          LUX: 'Luxembourg shares a land border with Germany along the Moselle, the Sauer, and the Our.',
        },
        fact: (country) => `${country.name} has a land border with Germany.`,
      },
      {
        id: 'three-syllables',
        prompt: 'Name a country that has 3 syllables in their english name.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => THREE_SYLLABLES.has(country.id),
        tierOverrides: {
          IND: 0, MEX: 0, DEU: 0, ITA: 0, CAN: 0, AUS: 0, PAK: 0,
          BGD: 1, PHL: 1, TUR: 1, UGA: 1, MAR: 1, MYS: 1, AGO: 1, CMR: 1, NLD: 1, ZMB: 1, LKA: 1,
          SYR: 2, MWI: 2, SOM: 2, SEN: 2, ECU: 2, ZWE: 2, TUN: 2, SSD: 2, HND: 2, CZE: 2, PRT: 2, ISR: 2, HUN: 2, AUT: 2, CHE: 2, BLR: 2, LBY: 2, KGZ: 2, PRY: 2, SRB: 2, LBN: 2, PSE: 2, NZL: 2, PAN: 2, HRV: 2, URY: 2, JAM: 2, MDA: 2, LVA: 2, GUY: 2, SUR: 2, BHS: 2, BRB: 2, GRD: 2, DJI: 2, COM: 2, LUX: 2,
          AND: 3, LIE: 3, MCO: 3, UNK: 3, GMB: 3, SGP: 3, LCA: 3, LSO: 3, BDI: 3, CPV: 3, WSM: 3, TUV: 3,
          MUS: 4,
        },
        terrarumNotes: {
          MUS: 'Mauritius has three syllables in its English name: muh-RISH-us.',
        },
        fact: (country) => `${country.name} has three syllables in its English name.`,
      },
      {
        id: 'nolan-filmed',
        prompt: 'Name a country that was used to film a Christopher Nolan movie.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => NOLAN_FILMED.has(country.id),
        tierOverrides: {
          USA: 0, GBR: 0, FRA: 0,
          ITA: 1, JPN: 1, CAN: 1, IND: 1, CHN: 1,
          ISL: 2, NLD: 2, CHE: 2, GRC: 2, NOR: 2,
          MAR: 3, DNK: 3, EST: 3,
          MLT: 4,
        },
        terrarumNotes: {
          MLT: 'Malta’s water tanks at Kalkara were used for underwater scenes in Christopher Nolan’s The Odyssey.',
        },
        fact: (country) => `A Christopher Nolan movie was filmed in ${country.name}.`,
      },
      {
        id: 'roman-empire',
        prompt: 'Name a country that was once part of the Roman Empire.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => ROMAN_EMPIRE.has(country.id),
        tierOverrides: {
          ITA: 0, FRA: 0, ESP: 0, GBR: 0, GRC: 0, EGY: 0, TUR: 0,
          DEU: 1, PRT: 1, MAR: 1, TUN: 1, ISR: 1, AUT: 1, DZA: 1, ROU: 1,
          IRQ: 2, SYR: 2, NLD: 2, BEL: 2, JOR: 2, HUN: 2, CHE: 2, SRB: 2, BGR: 2, LBN: 2, PSE: 2, HRV: 2, BIH: 2, ARM: 2, ALB: 2, SVN: 2, CYP: 2, LUX: 2, VAT: 2,
          AND: 3, MCO: 3, SMR: 3, UNK: 3, MLT: 3, MNE: 3, MKD: 3,
          LIE: 4,
        },
        terrarumNotes: {
          LIE: 'Liechtenstein lay inside the Roman province of Raetia.',
        },
        fact: (country) => `${country.name} was once part of the Roman Empire.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'coast-5000',
        prompt: 'Name a country that has a coastline longer than 5,000 kilometers (16,404,200 ft).',
        clue: 'CIA World Factbook coastline length.',
        scope: 'A coastline longer than 5,000 kilometers in the CIA World Factbook. Argentina, at 4,989 km, does not count.',
        aside: 'Longer than 5,000 kilometers.',
        kind: 'country',
        pick: (country) => COAST_OVER_5000.has(country.id),
        tierOverrides: {
          CAN: 0, IDN: 0, USA: 0, AUS: 0, JPN: 0, CHN: 0,
          RUS: 1, PHL: 1, NOR: 1, NZL: 1, GBR: 1, MEX: 1, BRA: 1, IND: 1,
          GRC: 2, ITA: 2, DNK: 2, TUR: 2, CHL: 2,
          FSM: 3, PNG: 3, HRV: 3,
          SLB: 4,
        },
        terrarumNotes: {
          SLB: 'The Solomon Islands’ many islands give the country more than 5,000 kilometers of coastline.',
        },
        fact: (country) => `${country.name} has a coastline longer than 5,000 kilometers.`,
      },
      {
        id: 'no-military',
        prompt: 'Name a country that does not have a standing military.',
        clue: 'No standing army.',
        scope: 'No standing military. A police force, coast guard, or small paramilitary unit does not count.',
        aside: 'A police force or coast guard does not count.',
        kind: 'country',
        pick: (country) => NO_STANDING_MILITARY.has(country.id),
        tierOverrides: {
          CRI: 0, PAN: 0, ISL: 0,
          MUS: 1, MCO: 1, AND: 1,
          DMA: 2, GRD: 2, LCA: 2, VCT: 2, WSM: 2, VAT: 2, PLW: 2, TUV: 2,
          KIR: 3, MHL: 3, FSM: 3, SLB: 3, LIE: 3, NRU: 3,
          VUT: 4,
        },
        terrarumNotes: {
          VUT: 'Vanuatu has no standing army. Its police include a paramilitary Mobile Force.',
        },
        fact: (country) => `${country.name} has no standing military.`,
      },
      {
        id: 'portuguese-colony',
        prompt: 'Name a country that was formerly a Portuguese colony.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => PORTUGUESE_COLONY.has(country.id),
        tierOverrides: {
          BRA: 0, AGO: 0, MOZ: 0, IND: 0,
          CHN: 1, LKA: 1, MYS: 1, IDN: 1, MAR: 1,
          CPV: 2, GNB: 2, TLS: 2, OMN: 2, GHA: 2, URY: 2, ESP: 2, KEN: 2, TZA: 2,
          BHR: 3, IRN: 3, BEN: 3, MRT: 3, STP: 3,
          GNQ: 4,
        },
        terrarumNotes: {
          GNQ: 'Equatorial Guinea’s islands were a Portuguese colony until they were ceded to Spain in 1778.',
        },
        fact: (country) => `${country.name} was formerly a Portuguese colony.`,
      },
      {
        id: 'flag-plant',
        prompt: 'Name a country whose flag features a plant.',
        clue: '',
        scope: '',
        kind: 'country',
        pick: (country) => FLAG_PLANT.has(country.id),
        tierOverrides: {
          CAN: 0, LBN: 0, MEX: 0,
          CYP: 1, LKA: 1, ESP: 1, PER: 1, ECU: 1,
          GRD: 2, BLZ: 2, HTI: 2, FJI: 2, MDA: 2, BOL: 2, VEN: 2, CRI: 2, DOM: 2, GTM: 2, SLV: 2, PRY: 2, SMR: 2,
          ERI: 3, GNQ: 3, VUT: 3,
          TKM: 4,
        },
        terrarumNotes: {
          TKM: 'Turkmenistan’s flag shows two olive branches under its carpet motifs.',
        },
        fact: (country) => `${country.name} has a plant on its flag.`,
      },
      {
        id: 'more-vowels',
        prompt: 'Name a country whose English name contains more vowels than consonants.',
        clue: 'A, E, I, O, and U are vowels.',
        scope: 'The English display name. A, E, I, O, and U are vowels. Y is a consonant. Spaces and hyphens are ignored.',
        aside: 'Y does not count as a vowel.',
        kind: 'country',
        pick: (country) => MORE_VOWELS.has(country.id),
        tierOverrides: {
          IND: 0, IDN: 0, AUS: 0, NGA: 0, UKR: 0,
          ETH: 1, AUT: 1, ROU: 1, ECU: 1, GTM: 1, VEN: 1, DZA: 1, SAU: 1,
          ALB: 2, ARM: 2, BOL: 2, HRV: 2, ERI: 2, EST: 2, GEO: 2, GIN: 2, GNB: 2, HTI: 2, JAM: 2, LBR: 2, LTU: 2, MRT: 2, NAM: 2, NIC: 2, SOM: 2, TUN: 2, URY: 2,
          NRU: 3, MUS: 3, VUT: 3, WSM: 3, GNQ: 3, PLW: 3, SLE: 3,
          PNG: 4,
        },
        terrarumNotes: {
          PNG: 'Papua New Guinea shares the island of New Guinea with Indonesia.',
        },
        fact: (country) => `${country.name} has more vowels than consonants in its English name.`,
      },
      {
        id: 'wild-cobra',
        prompt: 'Name a country that has wild cobras.',
        clue: 'Wild true cobras.',
        scope: 'A wild cobra of the genus Naja. Taiwan counts.',
        aside: 'Wild cobras only.',
        kind: 'country',
        pick: (country) => WILD_COBRA.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, IDN: 0, EGY: 0, ZAF: 0, THA: 0, PAK: 0,
          KEN: 1, NGA: 1, PHL: 1, VNM: 1, MYS: 1, BGD: 1, SAU: 1, MAR: 1, TZA: 1,
          AGO: 2, ETH: 2, COD: 2, GHA: 2, CMR: 2, UGA: 2, MOZ: 2, LKA: 2, MMR: 2, NPL: 2, KHM: 2, LAO: 2, IRN: 2, YEM: 2, OMN: 2, SDN: 2, SSD: 2, ZMB: 2, ZWE: 2, BWA: 2, NAM: 2, SEN: 2, MLI: 2, NER: 2, TCD: 2, CIV: 2, GIN: 2, BEN: 2, TGO: 2, BFA: 2, COG: 2, GAB: 2, RWA: 2, BDI: 2, MWI: 2, SOM: 2, TUN: 2, DZA: 2, LBY: 2, AFG: 2, UZB: 2, TKM: 2, TJK: 2, SGP: 2, TWN: 2,
          BTN: 3, DJI: 3, ERI: 3, SWZ: 3, GNB: 3, SLE: 3, LBR: 3, STP: 3, GMB: 3, MRT: 3, GNQ: 3,
          BRN: 4,
        },
        terrarumNotes: {
          BRN: 'Brunei has wild cobras, including the equatorial spitting cobra.',
        },
        fact: (country) => `${country.name} has wild cobras.`,
      },
      {
        id: 'michelin-restaurant',
        prompt: 'Name a country that has a Michelin restaurant.',
        clue: 'A restaurant in the Michelin Guide.',
        scope: 'A restaurant listed in the Michelin Guide. A star is not required. Hong Kong and Macau count for China.',
        aside: 'A star is not required. Hong Kong counts for China.',
        kind: 'country',
        pick: (country) => MICHELIN_RESTAURANT.has(country.id),
        tierOverrides: {
          FRA: 0, ITA: 0, JPN: 0, USA: 0, ESP: 0, GBR: 0,
          DEU: 1, CHN: 1, CHE: 1, THA: 1, SGP: 1, KOR: 1, MEX: 1, BRA: 1, CAN: 1,
          BEL: 2, NLD: 2, AUT: 2, TWN: 2, PRT: 2, DNK: 2, ARE: 2, SWE: 2, IRL: 2, NOR: 2, GRC: 2, TUR: 2, NZL: 2, ARG: 2, HRV: 2, CZE: 2, POL: 2, VNM: 2, MYS: 2, PHL: 2, HUN: 2, SVN: 2, FIN: 2, MLT: 2, SAU: 2,
          EST: 3, LVA: 3, LTU: 3, QAT: 3, ISL: 3, SRB: 3, AND: 3, MCO: 3, LUX: 3,
          LIE: 4,
        },
        terrarumNotes: {
          LIE: 'Torkel in Vaduz is a Michelin Guide restaurant in Liechtenstein.',
        },
        fact: (country) => `${country.name} has a Michelin restaurant.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'rainforest',
        prompt: 'Name a country that has a rainforest.',
        clue: 'A tropical or temperate rainforest.',
        scope: 'A tropical or temperate rainforest on the country’s land. French Guiana counts for France.',
        aside: 'Tropical and temperate rainforests both count. An overseas territory counts.',
        kind: 'country',
        pick: (country) => RAINFOREST.has(country.id),
        tierOverrides: {
          BRA: 0, IDN: 0, COD: 0, USA: 0, AUS: 0, IND: 0, CHN: 0,
          MEX: 1, COL: 1, PER: 1, MYS: 1, CAN: 1, NZL: 1, JPN: 1, GBR: 1, FRA: 1, PHL: 1, VNM: 1, THA: 1, ARG: 1, CHL: 1,
          NGA: 2, BGD: 2, RUS: 2, IRN: 2, TUR: 2, TZA: 2, KEN: 2, MMR: 2, UGA: 2, ESP: 2, AGO: 2, MOZ: 2, GHA: 2, MDG: 2, CIV: 2, CMR: 2, VEN: 2, ZMB: 2, LKA: 2, GTM: 2, ECU: 2, KHM: 2, GIN: 2, BEN: 2, RWA: 2, BDI: 2, BOL: 2, HND: 2, PNG: 2, LAO: 2, PRY: 2, NIC: 2, COG: 2, BGR: 2, SLV: 2, LBR: 2, NOR: 2, CAF: 2, IRL: 2, CRI: 2, PAN: 2, GEO: 2, TWN: 2,
          GNQ: 3, FJI: 3, SLB: 3, GUY: 3, SUR: 3, BLZ: 3, VUT: 3, STP: 3, AZE: 3, BIH: 3, SGP: 3, SLE: 3, PRK: 3, GAB: 3, BRN: 3,
          TGO: 4,
        },
        terrarumNotes: {
          TGO: 'Togo’s humid forests in the southwest Togo Mountains are part of the Upper Guinean forest.',
        },
        fact: (country) => `${country.name} has a rainforest.`,
      },
      {
        id: 'flag-coat-of-arms',
        prompt: 'Name a country whose national flag contains a coat of arms.',
        clue: 'The coat of arms is on the standard national flag.',
        scope: 'The standard national flag shows the coat of arms. A plain civil flag does not count.',
        aside: 'The standard national flag must show the coat of arms.',
        kind: 'country',
        pick: (country) => FLAG_COAT_OF_ARMS.has(country.id),
        tierOverrides: {
          MEX: 0, EGY: 0, ESP: 0,
          PRT: 1, GTM: 1, ECU: 1, DOM: 1, HTI: 1,
          PRY: 2, NIC: 2, SRB: 2, SLV: 2, SVK: 2, HRV: 2, MDA: 2, SVN: 2, FJI: 2, BRN: 2, BLZ: 2,
          AND: 3, SMR: 3, MNE: 3, GNQ: 3,
          VAT: 4,
        },
        terrarumNotes: {
          VAT: 'Vatican City’s flag shows the crossed keys and tiara of the papal coat of arms.',
        },
        fact: (country) => `${country.name} has a coat of arms on its national flag.`,
      },
      {
        id: 'ten-letters',
        prompt: 'Name a country whose name contains exactly 10 letters.',
        clue: 'Ten letters in the English name.',
        scope: 'The common English name. Spaces and punctuation are not counted.',
        aside: 'Spaces and punctuation do not count.',
        kind: 'country',
        pick: (country) => named(country).length === 10,
        tierOverrides: {
          BGD: 0, KOR: 0, MOZ: 0,
          KAZ: 1, UZB: 1, PRK: 1, MDG: 1, NZL: 1,
          AZE: 2, SLV: 2, CIV: 2, KGZ: 2, MNE: 2, SSD: 2, TJK: 2, LUX: 2,
          LCA: 3, FSM: 3, MRT: 3, SYC: 3,
          TLS: 4,
        },
        terrarumNotes: {
          TLS: 'Timor-Leste occupies the eastern half of Timor and the nearby island of Atauro.',
        },
        fact: (country) => `${country.name} has exactly ten letters.`,
      },
      {
        id: 'tropic-capricorn',
        prompt: 'Name a country that the Tropic of Capricorn passes through.',
        clue: 'The line crosses the country’s land.',
        scope: 'The Tropic of Capricorn crosses the country’s land. An ocean crossing does not count.',
        kind: 'country',
        pick: (country) => TROPIC_CAPRICORN.has(country.id),
        tierOverrides: {
          BRA: 0, AUS: 0, ZAF: 0,
          ARG: 1, CHL: 1, MDG: 1,
          MOZ: 2, PRY: 2,
          BWA: 3,
          NAM: 4,
        },
        terrarumNotes: {
          NAM: 'The Tropic of Capricorn crosses Namibia south of Windhoek, through the Namib Desert.',
        },
        fact: (country) => `The Tropic of Capricorn passes through ${country.name}.`,
      },
      {
        id: 'nba-player',
        prompt: 'Name a country that has produced an NBA player.',
        clue: 'A player born in the country who played in the NBA.',
        scope: 'At least one player born in the country has played an NBA regular-season or playoff game. A territory counts for the country that owns it.',
        aside: 'The player must have been born in the country.',
        kind: 'country',
        pick: (country) => NBA_PLAYER.has(country.id),
        tierOverrides: {
          USA: 0, FRA: 0, ESP: 0, CAN: 0, AUS: 0, DEU: 0, BRA: 0, CHN: 0,
          GBR: 1, ITA: 1, ARG: 1, NGA: 1, SRB: 1, LTU: 1, HRV: 1, GRC: 1, TUR: 1, JPN: 1, MEX: 1, SEN: 1, AGO: 1,
          RUS: 2, EGY: 2, IRN: 2, TZA: 2, ZAF: 2, COL: 2, KOR: 2, SDN: 2, UKR: 2, MAR: 2, UZB: 2, POL: 2, GHA: 2, CMR: 2, VEN: 2, ROU: 2, NLD: 2, GIN: 2, SSD: 2, BEL: 2, HTI: 2, DOM: 2, CUB: 2, CZE: 2, PRT: 2, SWE: 2, ISR: 2, HUN: 2, AUT: 2, CHE: 2, NIC: 2, BGR: 2, DNK: 2, LBN: 2, FIN: 2, NOR: 2, IRL: 2, SVK: 2, NZL: 2, PAN: 2, GEO: 2, URY: 2, BIH: 2, JAM: 2, GAB: 2, SVN: 2, EST: 2, TWN: 2,
          GUY: 3, LUX: 3, MNE: 3, BHS: 3, LCA: 3, VCT: 3, ATG: 3, DMA: 3, COD: 3, CYP: 3, LVA: 3, MLI: 3, COG: 3, TTO: 3, TUN: 3,
          ISL: 4, CPV: 4,
        },
        terrarumNotes: {
          ISL: 'Pétur Guðmundsson was born in Reykjavík and became the first Icelander to play in the NBA.',
          CPV: 'Walter Tavares was born on Maio and played for the Atlanta Hawks.',
        },
        fact: (country) => `${country.name} has produced an NBA player.`,
      },
      {
        id: 'high-speed-rail',
        prompt: 'Name a country that has an operational high-speed railway reaching 200 km/h (124 mph).',
        clue: 'Passenger trains at 200 km/h (124 mph) or faster.',
        scope: 'Operational passenger rail that reaches at least 200 km/h (124 mph). Hong Kong counts for China.',
        aside: 'Passenger trains at 200 km/h (124 mph) or faster.',
        kind: 'country',
        pick: (country) => HIGH_SPEED_RAIL.has(country.id),
        tierOverrides: {
          CHN: 0, JPN: 0, FRA: 0, DEU: 0, ESP: 0, USA: 0,
          GBR: 1, ITA: 1, KOR: 1, RUS: 1, TUR: 1, IDN: 1,
          MAR: 2, SAU: 2, POL: 2, NLD: 2, BEL: 2, PRT: 2, SWE: 2, GRC: 2, AUT: 2, CHE: 2,
          SRB: 3, UZB: 3, FIN: 3, DNK: 3, TWN: 3, NOR: 3,
          CZE: 4,
        },
        terrarumNotes: {
          CZE: 'Czech Railways began 200 km/h passenger service between Prague and České Budějovice in 2025.',
        },
        fact: (country) => `${country.name} has an operational high-speed railway.`,
      },
      {
        id: 'capital-m',
        prompt: 'Name a country whose capital starts with an M.',
        clue: 'The first letter of the capital’s English name.',
        scope: 'The first letter of the capital’s English name.',
        kind: 'country',
        pick: (country) => capitalOf(country).startsWith('m'),
        tierOverrides: {
          RUS: 0, MEX: 0, PHL: 0, ESP: 0,
          MOZ: 1, SOM: 1, BLR: 1,
          NIC: 2, LBR: 2, OMN: 2, URY: 2, LSO: 2,
          BHR: 3, COM: 3, MDV: 3, MCO: 3,
          MHL: 4,
        },
        terrarumNotes: {
          MHL: 'The Marshall Islands are a group of coral atolls in the central Pacific.',
        },
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'letter-d',
        prompt: 'Name a country that contains the letter D in its English name.',
        clue: 'D in the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).includes('d'),
        tierOverrides: {
          IND: 0, USA: 0, IDN: 0, BGD: 0, GBR: 0, CAN: 0,
          THA: 1, COD: 1, SDN: 1, UGA: 1, SAU: 1, POL: 1, MDG: 1, NLD: 1, ISL: 1,
          TCD: 2, ECU: 2, KHM: 2, RWA: 2, BDI: 2, SSD: 2, JOR: 2, DOM: 2, ARE: 2, HND: 2, SWE: 2, CHE: 2, SLV: 2, DNK: 2, FIN: 2, IRL: 2, NZL: 2, BIH: 2, MDA: 2, MKD: 2, TTO: 2, DJI: 2, GRD: 2, DMA: 2,
          SLB: 3, MDV: 3, CPV: 3, BRB: 3, STP: 3, VCT: 3, ATG: 3, AND: 3, KNA: 3,
          MHL: 4,
        },
        terrarumNotes: {
          MHL: 'The Marshall Islands are named for British captain John Marshall, who visited in 1788.',
        },
        fact: (country) => `${country.name} contains the letter D.`,
      },
      {
        id: 'wild-rhino',
        prompt: 'Name a country that has wild rhinos.',
        clue: 'Wild rhinos.',
        scope: 'A wild rhinoceros population. A zoo or a private collection does not count.',
        aside: 'Wild rhinos only.',
        kind: 'country',
        pick: (country) => WILD_RHINO.has(country.id),
        tierOverrides: {
          IND: 0, ZAF: 0, KEN: 0, IDN: 0,
          NPL: 1, TZA: 1, ZWE: 1, NAM: 1, BWA: 1,
          ZMB: 2, MOZ: 2, UGA: 2, RWA: 2, SWZ: 2, COD: 2,
          TCD: 3, SEN: 3, MWI: 3,
          CIV: 4,
        },
        terrarumNotes: {
          CIV: 'Ivory Coast’s last reported wild rhino is a single white rhino.',
        },
        fact: (country) => `${country.name} has wild rhinos.`,
      },
      {
        id: 'ufc-host',
        prompt: 'Name a country that has hosted a UFC event.',
        clue: 'A UFC event held in the country.',
        scope: 'A UFC event held in the country. Puerto Rico counts for the United States. Macau counts for China.',
        kind: 'country',
        pick: (country) => UFC_HOST.has(country.id),
        tierOverrides: {
          USA: 0, BRA: 0, CAN: 0, GBR: 0, AUS: 0,
          ARE: 1, CHN: 1, JPN: 1, MEX: 1, DEU: 1, FRA: 1,
          SGP: 2, SWE: 2, IRL: 2, NZL: 2, RUS: 2, SAU: 2, NLD: 2, POL: 2, KOR: 2, ARG: 2,
          AZE: 3, QAT: 3, CHL: 3, HRV: 3, CZE: 3, DNK: 3, PHL: 3, SRB: 3,
          URY: 4,
        },
        terrarumNotes: {
          URY: 'Uruguay hosted UFC Fight Night in Montevideo in 2019.',
        },
        fact: (country) => `${country.name} has hosted a UFC event.`,
      },
      {
        id: 'ikea-store',
        prompt: 'Name a country that has an IKEA store.',
        clue: 'An open IKEA store.',
        scope: 'An open IKEA store. Hong Kong counts for China. Puerto Rico counts for the United States.',
        aside: 'An open store counts.',
        kind: 'country',
        pick: (country) => IKEA_STORE.has(country.id),
        tierOverrides: {
          USA: 0, DEU: 0, FRA: 0, CHN: 0, GBR: 0, ESP: 0, ITA: 0,
          SWE: 1, CAN: 1, NLD: 1, JPN: 1, IND: 1, AUS: 1, POL: 1, KOR: 1,
          AUT: 2, BEL: 2, CHE: 2, CZE: 2, DNK: 2, FIN: 2, GRC: 2, HUN: 2, IRL: 2, NOR: 2, PRT: 2, ROU: 2, SVK: 2, HRV: 2, BGR: 2, SRB: 2, TUR: 2, SAU: 2, ARE: 2, EGY: 2, MAR: 2, ISR: 2, JOR: 2, IDN: 2, MYS: 2, PHL: 2, THA: 2, SGP: 2, NZL: 2, MEX: 2, CHL: 2, COL: 2, TWN: 2,
          ISL: 3, BHR: 3, OMN: 3, EST: 3, LVA: 3, LTU: 3, SVN: 3, QAT: 3, KWT: 3, DOM: 3,
          CYP: 4,
        },
        terrarumNotes: {
          CYP: 'Cyprus has an IKEA store in Strovolos, in the Nicosia district.',
        },
        fact: (country) => `${country.name} has an IKEA store.`,
      },
      {
        id: 'citizen-space',
        prompt: 'Name a country that has sent a citizen to space.',
        clue: 'A citizen who has crossed the Kármán line.',
        scope: 'A citizen has crossed the Kármán line at 100 km. Dual citizens count. Puerto Rico counts for the United States.',
        kind: 'country',
        pick: (country) => CITIZEN_IN_SPACE.has(country.id),
        tierOverrides: {
          USA: 0, RUS: 0, CHN: 0, IND: 0,
          JPN: 1, CAN: 1, DEU: 1, FRA: 1, GBR: 1, ITA: 1, BRA: 1,
          PAK: 2, NGA: 2, MEX: 2, EGY: 2, VNM: 2, IRN: 2, TUR: 2, ZAF: 2, KOR: 2, ESP: 2, AFG: 2, UKR: 2, SAU: 2, POL: 2, MYS: 2, AUS: 2, KAZ: 2, ROU: 2, NLD: 2, BEL: 2, ARE: 2, CZE: 2, SWE: 2, ISR: 2, HUN: 2, AUT: 2, CHE: 2, BLR: 2, BGR: 2,
          MLT: 3, BHS: 3, MNG: 3, PAN: 3, NZL: 3, SGP: 3, SVK: 3, NOR: 3, DNK: 3, CUB: 3, SYR: 3,
          KNA: 4,
        },
        terrarumNotes: {
          KNA: 'Justin Sun, a citizen of Saint Kitts and Nevis, flew to space on Blue Origin in 2025.',
        },
        fact: (country) => `${country.name} has sent a citizen to space.`,
      },
      {
        id: 'natural-geyser',
        prompt: 'Name a country that has naturally occurring geysers.',
        clue: 'A natural geyser.',
        scope: 'A naturally occurring geyser that is active or dormant. A hot spring does not count. The Azores count for Portugal.',
        aside: 'Hot springs do not count.',
        kind: 'country',
        pick: (country) => NATURAL_GEYSER.has(country.id),
        tierOverrides: {
          USA: 0, RUS: 0, NZL: 0, ISL: 0, CHL: 0,
          JPN: 1, IDN: 1, MEX: 1, CHN: 1, KEN: 1,
          PER: 2, ETH: 2, TUR: 2, PRT: 2, THA: 2, PNG: 2,
          FJI: 3, BOL: 3, GTM: 3, MMR: 3,
          SLB: 4,
        },
        terrarumNotes: {
          SLB: 'Savo Island in the Solomon Islands has naturally occurring geysers.',
        },
        fact: (country) => `${country.name} has naturally occurring geysers.`,
      },
      {
        id: 'eurovision-winner',
        prompt: 'Name a country that has a Eurovision winner.',
        clue: 'A winning Eurovision country.',
        scope: 'Won the Eurovision Song Contest. Yugoslavia’s 1989 win is not given to a successor country.',
        kind: 'country',
        pick: (country) => EUROVISION_WINNER.has(country.id),
        tierOverrides: {
          SWE: 0, IRL: 0, GBR: 0, FRA: 0,
          ITA: 1, NLD: 1, DEU: 1, ESP: 1, NOR: 1,
          CHE: 2, AUT: 2, DNK: 2, UKR: 2, ISR: 2, PRT: 2, GRC: 2, FIN: 2, BEL: 2, TUR: 2, RUS: 2, SRB: 2,
          EST: 3, LVA: 3, AZE: 3, BGR: 3, LUX: 3,
          MCO: 4,
        },
        terrarumNotes: {
          MCO: 'Monaco won the Eurovision Song Contest in 1971 with Séverine’s “Un banc, un arbre, une rue.”',
        },
        fact: (country) => `${country.name} has won the Eurovision Song Contest.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'flag-black',
        prompt: 'Name a country that has black on its flag.',
        clue: 'Black on the flag.',
        scope: 'Black appears on the current official flag, including an emblem.',
        aside: 'Black in an emblem counts.',
        kind: 'country',
        pick: (country) => FLAG_BLACK.has(country.id),
        tierOverrides: {
          DEU: 0, ZAF: 0, KOR: 0, IRQ: 0, AFG: 0, SDN: 0,
          KEN: 1, UGA: 1, GHA: 1, MOZ: 1, AGO: 1, YEM: 1, SYR: 1, ARE: 1, BEL: 1, ZMB: 1, ZWE: 1, TZA: 1,
          SSD: 2, MWI: 2, JOR: 2, KWT: 2, PSE: 2, LBY: 2, ALB: 2, JAM: 2, TTO: 2, BWA: 2, EST: 2, PNG: 2, GNB: 2, LSO: 2, GUY: 2, SWZ: 2,
          BHS: 3, BRB: 3, BRN: 3, DMA: 3, KNA: 3, LCA: 3, TLS: 3, VUT: 3, ATG: 3,
          STP: 4,
        },
        terrarumNotes: {
          STP: 'São Tomé and Príncipe’s flag has two black stars on a yellow band.',
        },
        fact: (country) => `${country.name} has black on its flag.`,
      },
      {
        id: 'mi-filmed',
        prompt: 'Name a country where a Mission: Impossible movie was filmed.',
        clue: 'A Mission: Impossible filming location.',
        scope: 'A Mission: Impossible movie was filmed in the country. A scene set there but filmed elsewhere does not count.',
        kind: 'country',
        pick: (country) => MI_FILMED.has(country.id),
        tierOverrides: {
          USA: 0, GBR: 0, FRA: 0, CHN: 0, IND: 0,
          ITA: 1, DEU: 1, AUS: 1, ARE: 1, ZAF: 1, RUS: 1,
          AUT: 2, NOR: 2, NZL: 2, MAR: 2, NLD: 2, CAN: 2, CUB: 2,
          MLT: 3, CZE: 3, HUN: 3,
          VAT: 4,
        },
        terrarumNotes: {
          VAT: 'Mission: Impossible III filmed Ethan Hunt’s Vatican infiltration in Vatican City.',
        },
        fact: (country) => `A Mission: Impossible movie was filmed in ${country.name}.`,
      },
      {
        id: 'nuclear-power',
        prompt: 'Name a country that has an operational nuclear power plant.',
        clue: 'An operating nuclear power plant.',
        scope: 'At least one operational commercial nuclear power reactor. A reactor still under construction does not count.',
        kind: 'country',
        pick: (country) => NUCLEAR_POWER.has(country.id),
        tierOverrides: {
          USA: 0, CHN: 0, FRA: 0, RUS: 0, IND: 0, JPN: 0,
          KOR: 1, CAN: 1, GBR: 1, UKR: 1, ESP: 1, PAK: 1, BRA: 1,
          MEX: 2, ZAF: 2, ARG: 2, SWE: 2, BEL: 2, CHE: 2, CZE: 2, NLD: 2, ROU: 2, HUN: 2, ARE: 2, SVK: 2,
          SVN: 3, FIN: 3, BGR: 3, BLR: 3, IRN: 3,
          ARM: 4,
        },
        terrarumNotes: {
          ARM: 'Armenia’s Metsamor plant is the country’s only operational nuclear power station.',
        },
        fact: (country) => `${country.name} has an operational nuclear power plant.`,
      },
      {
        id: 'grows-beets',
        prompt: 'Name a country that grows beets.',
        clue: 'Sugar beets or beetroot.',
        scope: 'Documented production of sugar beets or beetroot.',
        aside: 'Sugar beets or beetroot.',
        kind: 'country',
        pick: (country) => GROWS_BEETS.has(country.id),
        tierOverrides: {
          CHN: 0, USA: 0, RUS: 0, DEU: 0, FRA: 0, TUR: 0,
          EGY: 1, UKR: 1, GBR: 1, POL: 1, IRN: 1, JPN: 1, ESP: 1, ITA: 1, CAN: 1,
          NLD: 2, BEL: 2, CZE: 2, BLR: 2, AUT: 2, DNK: 2, SWE: 2, SRB: 2, SVK: 2, KAZ: 2, MAR: 2, CHE: 2, LTU: 2, ROU: 2, HUN: 2, CHL: 2, FIN: 2, HRV: 2, PAK: 2, COL: 2, AUS: 2, GRC: 2, MEX: 2, NZL: 2, PRT: 2, BGR: 2, UZB: 2, AZE: 2, TUN: 2, SYR: 2, AFG: 2,
          KGZ: 3, MDA: 3, TKM: 3, ARM: 3, IRQ: 3, VEN: 3, ALB: 3, LBN: 3, SVN: 3, MLI: 3, ECU: 3, LUX: 3, BIH: 3, EST: 3, LVA: 3,
          MKD: 4,
        },
        terrarumNotes: {
          MKD: 'North Macedonia still reports a small sugar-beet crop.',
        },
        fact: (country) => `${country.name} grows beets.`,
      },
      {
        id: 'flag-triangle',
        prompt: 'Name a country whose flag features a triangular design.',
        clue: 'A triangle on the flag.',
        scope: 'A distinct triangle, including a pennant or a geometric division of the flag.',
        aside: 'A triangle made by the flag’s divisions counts.',
        kind: 'country',
        pick: (country) => FLAG_TRIANGLE.has(country.id),
        tierOverrides: {
          PHL: 0, ZAF: 0, CUB: 0,
          CZE: 1, JOR: 1, MOZ: 1, NPL: 1, QAT: 1, SDN: 1, TZA: 1,
          BHR: 2, BTN: 2, BIH: 2, DJI: 2, COD: 2, ERI: 2, GUY: 2, JAM: 2, NAM: 2, PSE: 2, PNG: 2, COG: 2, SSD: 2, BHS: 2, TLS: 2, ZWE: 2,
          ATG: 3, BDI: 3, COM: 3, GNQ: 3, GRD: 3, MHL: 3, KNA: 3, LCA: 3, STP: 3, SLB: 3, TTO: 3, VUT: 3,
          SYC: 4,
        },
        terrarumNotes: {
          SYC: 'Seychelles’ flag is built from five bands that radiate as triangles from the lower hoist.',
        },
        fact: (country) => `${country.name}’s flag features a triangular design.`,
      },
      {
        id: 'mlb-player',
        prompt: 'Name a country that has produced an MLB player.',
        clue: 'A player born in the country.',
        scope: 'A player born in the country appeared in an official MLB game. Puerto Rico counts for the United States.',
        kind: 'country',
        pick: (country) => MLB_PLAYER.has(country.id),
        tierOverrides: {
          USA: 0, DOM: 0, VEN: 0, MEX: 0, JPN: 0,
          CUB: 1, CAN: 1, COL: 1, KOR: 1, AUS: 1, PAN: 1,
          TWN: 2, NIC: 2, NLD: 2, DEU: 2, ITA: 2, GBR: 2, BRA: 2, JAM: 2, IRL: 2, FRA: 2, ESP: 2, POL: 2, CZE: 2, RUS: 2, UKR: 2, CHN: 2, PHL: 2, HND: 2, ZAF: 2, SWE: 2, AUT: 2, PER: 2, SGP: 2, NOR: 2,
          BHS: 3, LTU: 3, LVA: 3, SVK: 3, IDN: 3, VNM: 3, SAU: 3, AFG: 3, BEL: 3, DNK: 3, FIN: 3, GRC: 3, PRT: 3, CHE: 3,
          BLZ: 4,
        },
        terrarumNotes: {
          BLZ: 'Chito Martínez, born in Belize, played in the major leagues in the 1990s.',
        },
        fact: (country) => `${country.name} has produced an MLB player.`,
      },
      {
        id: 'wild-flamingo',
        prompt: 'Name a country that has wild flamingos.',
        clue: 'Wild flamingos.',
        scope: 'Naturally occurring wild flamingos, including migratory populations. A zoo bird does not count.',
        aside: 'Wild flamingos, including migrants.',
        kind: 'country',
        pick: (country) => WILD_FLAMINGO.has(country.id),
        tierOverrides: {
          IND: 0, USA: 0, BRA: 0, MEX: 0, FRA: 0, ESP: 0, TUR: 0, ZAF: 0, EGY: 0,
          KEN: 1, TZA: 1, ARG: 1, CHL: 1, COL: 1, PER: 1, MAR: 1, ITA: 1, PAK: 1, IRN: 1, SAU: 1, VEN: 1, CUB: 1,
          KAZ: 2, UZB: 2, DZA: 2, TUN: 2, GRC: 2, PRT: 2, NLD: 2, RUS: 2, ECU: 2, BOL: 2, URY: 2, PRY: 2, DOM: 2, HTI: 2, JAM: 2, BHS: 2, TTO: 2, GUY: 2, SEN: 2, NAM: 2, BWA: 2, MOZ: 2, AGO: 2, ETH: 2, UGA: 2, SDN: 2, YEM: 2, OMN: 2, ARE: 2, ISR: 2, JOR: 2, LBN: 2, IRQ: 2, AFG: 2, BGD: 2, LKA: 2, NPL: 2, MDG: 2, CMR: 2, COD: 2, GIN: 2, MRT: 2, LBY: 2, AZE: 2, TKM: 2, CYP: 2, SVN: 2, MKD: 2, BHR: 2, QAT: 2, KWT: 2, PSE: 2, SOM: 2, MWI: 2, ZMB: 2, ZWE: 2,
          SYC: 3, COM: 3, SUR: 3, BDI: 3, GAB: 3, KHM: 3, ARM: 3, DJI: 3, ERI: 3, GMB: 3, SLE: 3, GNB: 3,
          MDV: 4, CPV: 4,
        },
        terrarumNotes: {
          MDV: 'Greater flamingos occur in the Maldives as part of their wider Indian Ocean range.',
          CPV: 'Greater flamingos occur on the salt pans of Cape Verde.',
        },
        fact: (country) => `${country.name} has wild flamingos.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'pacific',
        prompt: 'Name a country that borders the Pacific Ocean.',
        clue: 'A Pacific coast.',
        scope: 'A coast on the Pacific Ocean, including the South China Sea, the Sea of Japan, the Yellow Sea, the Gulf of Thailand, and the Tasman Sea. French Polynesia counts for France. The Pitcairn Islands count for the United Kingdom.',
        aside: 'Pacific marginal seas count. An overseas territory counts.',
        kind: 'country',
        pick: (country) => PACIFIC.has(country.id),
        tierOverrides: {
          USA: 0, CHN: 0, JPN: 0, AUS: 0, CAN: 0, MEX: 0, RUS: 0,
          KOR: 1, CHL: 1, PER: 1, PHL: 1, IDN: 1, NZL: 1, VNM: 1, COL: 1, THA: 1,
          ECU: 2, PAN: 2, CRI: 2, GTM: 2, MYS: 2, SGP: 2, TWN: 2, PRK: 2, KHM: 2, HND: 2, NIC: 2, SLV: 2, PNG: 2, FJI: 2, FRA: 2, GBR: 2,
          TLS: 3, SLB: 3, VUT: 3, WSM: 3, TON: 3, KIR: 3, PLW: 3, FSM: 3, MHL: 3, TUV: 3, NRU: 3,
          BRN: 4,
        },
        terrarumNotes: {
          BRN: 'Brunei’s coast faces the South China Sea, a marginal sea of the Pacific Ocean.',
        },
        fact: (country) => `${country.name} borders the Pacific Ocean.`,
      },
      {
        id: 'wild-reindeer',
        prompt: 'Name a country that has wild reindeer.',
        clue: 'Wild reindeer.',
        scope: 'Wild reindeer or caribou. Greenland counts for Denmark. Feral herds in Iceland and on the Kerguelen Islands count. A herded reindeer does not.',
        aside: 'Caribou count. A herded reindeer does not.',
        kind: 'country',
        minAnswers: 9,
        pick: (country) => WILD_REINDEER.has(country.id),
        tierOverrides: {
          CAN: 0, USA: 0, RUS: 0,
          NOR: 1, FIN: 1,
          DNK: 2, ISL: 2,
          FRA: 3,
          MNG: 4,
        },
        terrarumNotes: {
          MNG: 'Wild reindeer still live in the taiga of northern Mongolia, near the border with Russia.',
        },
        fact: (country) => `${country.name} has wild reindeer.`,
      },
      {
        id: 'f1-host',
        prompt: 'Name a country that has hosted a Formula 1 Grand Prix.',
        clue: 'A Formula 1 Grand Prix.',
        scope: 'Hosted a Formula One World Championship Grand Prix on home soil, including races no longer on the calendar. A Grand Prix named for the country but held elsewhere does not count.',
        kind: 'country',
        pick: (country) => F1_HOST.has(country.id),
        tierOverrides: {
          ITA: 0, GBR: 0, USA: 0, DEU: 0, FRA: 0, BRA: 0, JPN: 0, MCO: 0,
          AUS: 1, ESP: 1, CAN: 1, MEX: 1, NLD: 1, BEL: 1, AUT: 1, SGP: 1,
          HUN: 2, ARE: 2, CHN: 2, ZAF: 2, MYS: 2, KOR: 2, TUR: 2, RUS: 2, PRT: 2, ARG: 2, CHE: 2, SAU: 2,
          QAT: 3, AZE: 3, IND: 3, SWE: 3, MAR: 3,
          BHR: 4,
        },
        terrarumNotes: {
          BHR: 'Bahrain hosted its first Formula One World Championship race, the Bahrain Grand Prix, in 2004.',
        },
        fact: (country) => `${country.name} has hosted a Formula 1 Grand Prix.`,
      },
      {
        id: 'grows-cranberries',
        prompt: 'Name a country that grows cranberries.',
        clue: 'Cranberry growers.',
        scope: 'Commercial cranberry production. The 2024 FAO figures, Chile’s 2024 harvest, Turkey’s recent crop, and documented growers in Poland and Latvia all count.',
        aside: 'A commercial cranberry harvest counts.',
        kind: 'country',
        pick: (country) => GROWS_CRANBERRIES.has(country.id),
        tierOverrides: {
          USA: 0, CAN: 0,
          CHL: 1, TUR: 1,
          AZE: 2, POL: 2, UKR: 2,
          LVA: 3, MKD: 3, BLR: 3,
          TUN: 4,
        },
        terrarumNotes: {
          TUN: 'Tunisia is one of the few countries outside North America with a recorded cranberry crop, about 186 tonnes in 2024.',
        },
        fact: (country) => `${country.name} grows cranberries.`,
      },
      {
        id: 'metro-system',
        prompt: 'Name a country that has a metro system.',
        clue: 'A metro system.',
        scope: 'An operating metro, subway, or underground. A system still under construction does not count. Taiwan is included.',
        aside: 'A subway or underground counts.',
        kind: 'country',
        pick: (country) => METRO_SYSTEM.has(country.id),
        tierOverrides: {
          USA: 0, GBR: 0, FRA: 0, JPN: 0, CHN: 0, DEU: 0, RUS: 0, ESP: 0,
          KOR: 1, ITA: 1, CAN: 1, AUS: 1, BRA: 1, IND: 1, MEX: 1, TUR: 1, SGP: 1,
          NLD: 2, BEL: 2, AUT: 2, CHE: 2, SWE: 2, NOR: 2, PRT: 2, GRC: 2, POL: 2, CZE: 2, HUN: 2, UKR: 2, CHL: 2, ARG: 2, COL: 2, PER: 2, MYS: 2, THA: 2, IDN: 2, PHL: 2, TWN: 2, ARE: 2, EGY: 2, IRN: 2, SAU: 2, VNM: 2, FIN: 2, DNK: 2, ROU: 2,
          BGD: 3, PAK: 3, KAZ: 3, UZB: 3, AZE: 3, GEO: 3, ARM: 3, BLR: 3, BGR: 3, DZA: 3, NGA: 3, PAN: 3, DOM: 3, ECU: 3, VEN: 3, QAT: 3,
          PRK: 4,
        },
        terrarumNotes: {
          PRK: 'Pyongyang’s metro opened in 1973 and is one of the deepest underground systems in the world.',
        },
        fact: (country) => `${country.name} has a metro system.`,
      },
      {
        id: 'produces-nutmeg',
        prompt: 'Name a country that produces nutmeg.',
        clue: 'Nutmeg producers.',
        scope: 'Documented nutmeg production. A country that grows only cardamom does not count, even though FAO reports nutmeg and cardamom together.',
        aside: 'Cardamom alone does not count.',
        kind: 'country',
        pick: (country) => PRODUCES_NUTMEG.has(country.id),
        tierOverrides: {
          IDN: 0, IND: 0,
          LKA: 1, GRD: 1,
          MYS: 2, PNG: 2, TTO: 2,
          VCT: 3, LCA: 3, TZA: 3,
          DMA: 4,
        },
        terrarumNotes: {
          DMA: 'Dominica grows a small nutmeg crop, reported at about 3 tonnes in 2024.',
        },
        fact: (country) => `${country.name} produces nutmeg.`,
      },
      {
        id: 'christmas-summer',
        prompt: 'Name a country that celebrates Christmas during the summer.',
        clue: 'Christmas in summer.',
        scope: 'The country lies entirely south of the equator, so 25 December falls in summer, and Christmas is observed there. A country the equator crosses is left out.',
        kind: 'country',
        pick: (country) => CHRISTMAS_SUMMER.has(country.id),
        tierOverrides: {
          AUS: 0, NZL: 0, ZAF: 0, ARG: 0,
          CHL: 1, URY: 1,
          BOL: 2, PRY: 2, MOZ: 2, NAM: 2, BWA: 2, ZMB: 2, ZWE: 2, MDG: 2, FJI: 2, PNG: 2,
          AGO: 3, MWI: 3, LSO: 3, SWZ: 3, RWA: 3, BDI: 3, MUS: 3, SYC: 3, TLS: 3, SLB: 3, VUT: 3, WSM: 3, TON: 3, NRU: 3,
          TUV: 4,
        },
        terrarumNotes: {
          TUV: 'Tuvalu lies entirely south of the equator, so Christmas Day falls in the southern summer.',
        },
        fact: (country) => `${country.name} celebrates Christmas during the summer.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'capital-not-largest',
        prompt: 'Name a country whose capital isn’t the most populous city.',
        clue: 'The capital is not the largest city.',
        scope: 'The capital is not the most populous city, counted by city population rather than the wider metro area.',
        kind: 'country',
        pick: (country) => CAPITAL_NOT_LARGEST.has(country.id),
        tierOverrides: {
          USA: 0, CHN: 0, BRA: 0, IND: 0, AUS: 0, CAN: 0, TUR: 0,
          ZAF: 1, PAK: 1, NGA: 1, VNM: 1, MAR: 1, NZL: 1, CHE: 1, PHL: 1,
          ECU: 2, CMR: 2, TZA: 2, BOL: 2, KAZ: 2, ARE: 2, ISR: 2, TWN: 2, MMR: 2, CIV: 2, BEN: 2, BLZ: 2,
          BDI: 3, GNQ: 3, LIE: 3, FSM: 3, MLT: 3, NRU: 3, PSE: 3, SMR: 3, TTO: 3, PLW: 3,
          GMB: 4,
        },
        terrarumNotes: {
          GMB: 'Serrekunda is larger than Banjul, and the two cities sit in the same urban area.',
        },
        fact: (country) => `${country.name}’s capital is not its most populous city.`,
      },
      {
        id: 'wild-tiger',
        prompt: 'Name a country that has wild tigers.',
        clue: 'Wild tigers.',
        scope: 'A confirmed wild breeding tiger population. A zoo tiger does not count. Former range countries where tigers are extinct do not count.',
        aside: 'A zoo tiger does not count.',
        kind: 'country',
        pick: (country) => WILD_TIGER.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, RUS: 0,
          THA: 1, IDN: 1, NPL: 1,
          MYS: 2, BGD: 2,
          BTN: 3,
          MMR: 4,
        },
        terrarumNotes: {
          MMR: 'Myanmar still has a small confirmed wild tiger population, mostly dependent on animals moving in from Thailand.',
        },
        fact: (country) => `${country.name} has wild tigers.`,
      },
      {
        id: 'olympic-host',
        prompt: 'Name a country that has hosted the Olympic Games.',
        clue: 'An Olympic host.',
        scope: 'Hosted a Summer or Winter Olympic Games that was held, through 2026. A cancelled Games does not count. Sarajevo 1984 counts for Bosnia and Herzegovina.',
        kind: 'country',
        pick: (country) => OLYMPIC_HOST.has(country.id),
        tierOverrides: {
          USA: 0, FRA: 0, GBR: 0, JPN: 0, ITA: 0, CHN: 0, AUS: 0,
          DEU: 1, CAN: 1, RUS: 1, KOR: 1, ESP: 1, BRA: 1, GRC: 1,
          NOR: 2, CHE: 2, SWE: 2, NLD: 2, MEX: 2, FIN: 2,
          AUT: 3, BEL: 3,
          BIH: 4,
        },
        terrarumNotes: {
          BIH: 'Bosnia and Herzegovina hosted the 1984 Winter Olympics in Sarajevo, when the city was part of Yugoslavia.',
        },
        fact: (country) => `${country.name} has hosted the Olympic Games.`,
      },
      {
        id: 'produces-olive-oil',
        prompt: 'Name a country that produces olive oil.',
        clue: 'Olive oil producers.',
        scope: 'Olive oil production above zero in the FAOSTAT food-balance figures for 2024.',
        kind: 'country',
        pick: (country) => PRODUCES_OLIVE_OIL.has(country.id),
        tierOverrides: {
          ESP: 0, ITA: 0, GRC: 0, TUR: 0, PRT: 0, USA: 0,
          MAR: 1, TUN: 1, FRA: 1, AUS: 1, ARG: 1, EGY: 1, CHL: 1,
          DZA: 2, SYR: 2, JOR: 2, LBN: 2, LBY: 2, IRN: 2, ISR: 2, CYP: 2, MEX: 2, HRV: 2, ALB: 2,
          AZE: 3, SAU: 3, SVN: 3, URY: 3, AFG: 3, SLV: 3,
          MKD: 4,
        },
        terrarumNotes: {
          MKD: 'In 2018 North Macedonia took that name in the Prespa agreement, settling a long dispute with Greece.',
        },
        fact: (country) => `${country.name} produces olive oil.`,
      },
      {
        id: 'grows-coffee',
        prompt: 'Name a country that grows coffee.',
        clue: 'Coffee growers.',
        scope: 'A recorded green-coffee harvest in FAOSTAT 2024. Nicaragua’s latest figure is from 2023. Puerto Rico counts for the United States. French Polynesia and New Caledonia count for France.',
        kind: 'country',
        pick: (country) => GROWS_COFFEE.has(country.id),
        tierOverrides: {
          BRA: 0, VNM: 0, COL: 0, IDN: 0, ETH: 0, IND: 0, MEX: 0,
          PER: 1, UGA: 1, HND: 1, GTM: 1, CHN: 1, KEN: 1, CRI: 1, USA: 1, PHL: 1,
          TZA: 2, CIV: 2, COD: 2, VEN: 2, PNG: 2, MDG: 2, CMR: 2, SLV: 2, YEM: 2, DOM: 2, BOL: 2, THA: 2, ECU: 2, CUB: 2, JAM: 2, PAN: 2, NIC: 2, LAO: 2, GIN: 2, CAF: 2, AGO: 2, MMR: 2, LKA: 2, NGA: 2, GHA: 2, FRA: 2, KHM: 2, DMA: 2, FJI: 2, SAU: 2, TWN: 2,
          TGO: 3, RWA: 3, MWI: 3, TLS: 3, BDI: 3, HTI: 3, GNQ: 3, COG: 3, MYS: 3, SLE: 3, MOZ: 3, TTO: 3, LBR: 3, ZWE: 3, NPL: 3, PRY: 3, VCT: 3, GUY: 3, COM: 3, GAB: 3, BLZ: 3, BEN: 3, TON: 3, CPV: 3, VUT: 3, WSM: 3, SUR: 3, STP: 3,
          ZMB: 4,
        },
        terrarumNotes: {
          ZMB: 'Zambia grows coffee, with a recorded harvest of about 8,800 tonnes in 2024.',
        },
        fact: (country) => `${country.name} grows coffee.`,
      },
      {
        id: 'fast-filmed',
        prompt: 'Name a country that was used to film the Fast and Furious series.',
        clue: 'A Fast and Furious filming location.',
        scope: 'A Fast and Furious film was filmed in the country. A scene set there but filmed elsewhere does not count. Puerto Rico counts for the United States.',
        aside: 'A scene set there but filmed elsewhere does not count.',
        kind: 'country',
        pick: (country) => FAST_FILMED.has(country.id),
        tierOverrides: {
          USA: 0, GBR: 0, JPN: 0,
          BRA: 1, MEX: 1, ESP: 1, ITA: 1,
          ARE: 2, CUB: 2, THA: 2, PRT: 2,
          ISL: 3,
          GEO: 4,
        },
        terrarumNotes: {
          GEO: 'F9 filmed scenes in Tbilisi, Georgia, alongside its shoots in the United Kingdom and Thailand.',
        },
        fact: (country) => `A Fast and Furious film was filmed in ${country.name}.`,
      },
      {
        id: 'portuguese-official',
        prompt: 'Name a country where Portuguese is an official language.',
        clue: 'Portuguese is official.',
        scope: 'Portuguese is an official language. Macau counts for China.',
        kind: 'country',
        pick: (country) => PORTUGUESE_OFFICIAL.has(country.id),
        tierOverrides: {
          BRA: 0, PRT: 0,
          AGO: 1, MOZ: 1,
          CPV: 2, TLS: 2, CHN: 2,
          GNB: 3, STP: 3,
          GNQ: 4,
        },
        terrarumNotes: {
          GNQ: 'Equatorial Guinea added Portuguese as an official language in 2010, alongside Spanish and French.',
        },
        fact: (country) => `Portuguese is an official language of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'marvel-filmed',
        prompt: 'Name a country where a Marvel movie was filmed.',
        clue: 'A Marvel filming location.',
        scope: 'A theatrical Marvel Comics film was filmed in the country. A scene set there but filmed elsewhere does not count.',
        aside: 'A scene set there but filmed elsewhere does not count.',
        kind: 'country',
        pick: (country) => MARVEL_FILMED.has(country.id),
        tierOverrides: {
          BRA: 0, CHN: 0, DEU: 0, JPN: 0, MEX: 0, RUS: 0, GBR: 0, USA: 0,
          CAN: 1, EGY: 1, ITA: 1, PHL: 1, ESP: 1, TUR: 1,
          ARG: 2, AUS: 2, BGD: 2, CZE: 2, NZL: 2, ROU: 2, KOR: 2,
          ISL: 3, MYS: 3, NPL: 3, UGA: 3,
          MCO: 4,
        },
        terrarumNotes: {
          MCO: 'Iron Man 2 filmed driving plates in Monaco for its Grand Prix sequence, after permission to shoot during the race was withdrawn.',
        },
        fact: (country) => `A Marvel movie was filmed in ${country.name}.`,
      },
      {
        id: 'oscar-international',
        prompt: 'Name a country that has won an Oscar for Best International Feature Film.',
        clue: 'An Oscar for Best International Feature Film.',
        scope: 'A win for Best International Feature Film, including the earlier Best Foreign Language Film award. A Czechoslovakia win counts for Czechia or Slovakia, a Soviet win for Russia, and a West German win for Germany.',
        kind: 'country',
        pick: (country) => OSCAR_INTERNATIONAL.has(country.id),
        tierOverrides: {
          BRA: 0, FRA: 0, DEU: 0, ITA: 0, JPN: 0, MEX: 0, RUS: 0, ESP: 0, GBR: 0,
          DZA: 1, ARG: 1, CAN: 1, IRN: 1, NLD: 1, POL: 1, ZAF: 1, KOR: 1,
          AUT: 2, CHL: 2, CZE: 2, DNK: 2, HUN: 2, NOR: 2, SWE: 2, CHE: 2,
          BIH: 3, CIV: 3, TWN: 3,
          SVK: 4,
        },
        terrarumNotes: {
          SVK: 'The Shop on Main Street, filmed in Sabinov, Slovakia, won the Oscar for Best Foreign Language Film in 1966.',
        },
        fact: (country) => `${country.name} has won an Oscar for Best International Feature Film.`,
      },
      {
        id: 'wimbledon-singles',
        prompt: 'Name a country that has produced a Wimbledon singles champion.',
        clue: 'A Wimbledon singles champion.',
        scope: 'A player representing the country won the men’s or women’s singles title. Jan Kodeš’s win for Czechoslovakia counts for Czechia.',
        aside: 'Men’s and women’s singles both count.',
        kind: 'country',
        pick: (country) => WIMBLEDON_SINGLES.has(country.id),
        tierOverrides: {
          BRA: 0, FRA: 0, DEU: 0, RUS: 0, GBR: 0, USA: 0,
          AUS: 1, EGY: 1, ITA: 1, POL: 1, ESP: 1,
          CZE: 2, NLD: 2, ROU: 2, SWE: 2, CHE: 2,
          HRV: 3, NZL: 3, SRB: 3,
          KAZ: 4,
        },
        terrarumNotes: {
          KAZ: 'Elena Rybakina won the 2022 Wimbledon women’s singles title, the first Grand Slam singles title for a player from Kazakhstan.',
        },
        fact: (country) => `${country.name} has produced a Wimbledon singles champion.`,
      },
      {
        id: 'unesco-dish',
        prompt: 'Name a country that has a dish or cuisine on UNESCO’s intangible cultural heritage list.',
        clue: 'A dish or cuisine on the UNESCO list.',
        scope: 'A dish, cuisine, bread, cheese, or named culinary tradition is on the Representative List or the Urgent Safeguarding List. Drinks do not count.',
        aside: 'Drinks do not count.',
        kind: 'country',
        pick: (country) => UNESCO_DISH.has(country.id),
        tierOverrides: {
          BRA: 0, CHN: 0, EGY: 0, FRA: 0, IDN: 0, IRN: 0, ITA: 0, JPN: 0, MEX: 0, MAR: 0, KOR: 0, ESP: 0, THA: 0, TUR: 0, UKR: 0,
          DZA: 1, AZE: 1, BEL: 1, CUB: 1, DOM: 1, GRC: 1, LBN: 1, MYS: 1, PRK: 1, PER: 1, PRT: 1, SAU: 1, SGP: 1, ARE: 1, VEN: 1,
          CMR: 2, HRV: 2, HTI: 2, HND: 2, CIV: 2, JOR: 2, KAZ: 2, MRT: 2, OMN: 2, PSE: 2, QAT: 2, SEN: 2, TJK: 2, TUN: 2,
          ARM: 3, CYP: 3, KGZ: 3, LAO: 3, MWI: 3, MLT: 3,
          EST: 4,
        },
        terrarumNotes: {
          EST: 'In 2024 UNESCO inscribed cooking and eating Mulgi puder, a mashed potato and barley dish from Estonia’s Mulgimaa region.',
        },
        fact: (country) => `${country.name} has a dish or cuisine on UNESCO’s intangible cultural heritage list.`,
      },
      {
        id: 'starts-c',
        prompt: 'Name a country that starts with C.',
        clue: 'The first letter of the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).startsWith('c'),
        tierOverrides: {
          CAN: 0, CHN: 0, COL: 0, CUB: 0,
          CHL: 1, CRI: 1, HRV: 1, CZE: 1,
          KHM: 2, CMR: 2, TCD: 2, CYP: 2,
          CAF: 3, COM: 3, COG: 3,
          CPV: 4,
        },
        terrarumNotes: {
          CPV: 'Cape Verde became independent from Portugal in 1975. The islands sit in the Atlantic, west of Senegal.',
        },
        fact: (country) => `${country.name} starts with C.`,
      },
      {
        id: 'rugby-world-cup',
        prompt: 'Name a country whose national team has played at the Rugby World Cup.',
        clue: 'A Rugby World Cup appearance.',
        scope: 'The national team has played at the Rugby World Cup. England, Scotland, and Wales count for the United Kingdom. Hong Kong counts for China.',
        kind: 'country',
        pick: (country) => RUGBY_WORLD_CUP.has(country.id),
        extraAliases: {
          GBR: ['England', 'Scotland', 'Wales'],
          CHN: ['Hong Kong'],
        },
        tierOverrides: {
          CHN: 0, FRA: 0, ITA: 0, JPN: 0, RUS: 0, GBR: 0, USA: 0,
          ARG: 1, AUS: 1, CAN: 1, CHL: 1, PRT: 1, ZAF: 1, ESP: 1,
          IRL: 2, CIV: 2, NAM: 2, NZL: 2, ROU: 2, URY: 2, ZWE: 2,
          FJI: 3, GEO: 3, WSM: 3,
          TON: 4,
        },
        terrarumNotes: {
          TON: 'Tonga played at the first Rugby World Cup in 1987 and has appeared at every tournament since, missing only 1991.',
        },
        fact: (country) => `${country.name}’s national team has played at the Rugby World Cup.`,
      },
      {
        id: 'chess-grandmaster',
        prompt: 'Name a country that has a chess grandmaster.',
        clue: 'A chess grandmaster.',
        scope: 'A grandmaster on the FIDE December 2026 list. England and Scotland count for the United Kingdom. The Faroe Islands count for Denmark. Chinese Taipei counts for Taiwan.',
        kind: 'country',
        pick: (country) => CHESS_GRANDMASTER.has(country.id),
        extraAliases: {
          GBR: ['England', 'Scotland'],
          DNK: ['Faroe Islands', 'Faroes'],
          TWN: ['Chinese Taipei'],
        },
        tierOverrides: {
          AUS: 0, BRA: 0, CAN: 0, CHN: 0, FRA: 0, IND: 0, ITA: 0, MEX: 0, NOR: 0, POL: 0, RUS: 0, KOR: 0, ESP: 0, GBR: 0, USA: 0,
          DZA: 1, ARG: 1, AUT: 1, BGD: 1, BEL: 1, BOL: 1, BGR: 1, CHL: 1, CUB: 1, CZE: 1, DNK: 1, ECU: 1, EGY: 1, FIN: 1, DEU: 1, GRC: 1, HUN: 1, IDN: 1, IRL: 1, ISR: 1, MYS: 1, NLD: 1, NZL: 1, PER: 1, PHL: 1, PRT: 1, ROU: 1, SGP: 1, ZAF: 1, SWE: 1, CHE: 1, TUR: 1, UKR: 1, ARE: 1, VEN: 1, VNM: 1,
          ALB: 2, ARM: 2, AZE: 2, BLR: 2, BIH: 2, COL: 2, CRI: 2, HRV: 2, CYP: 2, DOM: 2, GEO: 2, ISL: 2, IRN: 2, JOR: 2, KAZ: 2, LTU: 2, MNG: 2, MAR: 2, PRY: 2, QAT: 2, SEN: 2, SRB: 2, SVK: 2, TWN: 2, TJK: 2, TUN: 2, TKM: 2, URY: 2, UZB: 2, ZMB: 2,
          EST: 3, LVA: 3, MDA: 3, MCO: 3, MKD: 3, SVN: 3,
          AND: 4, MNE: 4,
        },
        terrarumNotes: {
          AND: 'Óscar de la Riva Aguado has represented Andorra as a chess grandmaster since receiving the title in 2004.',
          MNE: 'Nikola Djukic became a chess grandmaster in 2005 and represents Montenegro.',
        },
        fact: (country) => `${country.name} has a chess grandmaster.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'jurassic-filmed',
        prompt: 'Name a country that was used to film the Jurassic Park series.',
        clue: 'A Jurassic Park filming location.',
        scope: 'One of the seven feature films was filmed in the country. A country that was only scouted, or that a scene was set in, does not count.',
        aside: 'Only the seven feature films count. A country that was only scouted, or that a scene was set in, does not count.',
        kind: 'country',
        minAnswers: 6,
        pick: (country) => JURASSIC_FILMED.has(country.id),
        tierOverrides: {
          GBR: 0, USA: 0,
          CAN: 1,
          THA: 2,
          CHE: 3,
          MLT: 4,
        },
        terrarumNotes: {
          MLT: 'Jurassic World Dominion filmed its Valletta chase in Malta, and Rebirth filmed the Mosasaurus attack at Malta Film Studios.',
        },
        fact: (country) => `A Jurassic Park series film was filmed in ${country.name}.`,
      },
      {
        id: 'palme-dor',
        prompt: 'Name a country that has won the Palme d’Or.',
        clue: 'A Palme d’Or winner.',
        scope: 'Only years when the top prize was the Palme d’Or count. A co-production country listed for the winning film counts. A Soviet win counts for Russia, a West German win for Germany, and a Hong Kong win for China. The 1985 Yugoslav win counts for Bosnia and Herzegovina, and the 1995 Yugoslav win counts for Serbia.',
        kind: 'country',
        pick: (country) => PALME_DOR.has(country.id),
        tierOverrides: {
          BRA: 0, CHN: 0, FRA: 0, DEU: 0, ITA: 0, JPN: 0, RUS: 0, GBR: 0, USA: 0,
          DZA: 1, AUS: 1, IRN: 1, POL: 1, KOR: 1, ESP: 1, THA: 1, TUR: 1,
          AUT: 2, BEL: 2, DNK: 2, GRC: 2, IRL: 2, NOR: 2, ROU: 2, SWE: 2,
          LUX: 3, NZL: 3, SRB: 3,
          BIH: 4,
        },
        terrarumNotes: {
          BIH: 'When Father Was Away on Business, produced by Sarajevo companies, won the Palme d’Or at Cannes in 1985.',
        },
        fact: (country) => `${country.name} has won the Palme d’Or.`,
      },
      {
        id: 'davis-cup',
        prompt: 'Name a country that has won the Davis Cup.',
        clue: 'A Davis Cup champion.',
        scope: 'Australasia counts for Australia and New Zealand. Czechoslovakia counts for Czechia. West Germany counts for Germany. British Isles and Great Britain count for the United Kingdom.',
        kind: 'country',
        pick: (country) => DAVIS_CUP.has(country.id),
        tierOverrides: {
          FRA: 0, DEU: 0, RUS: 0, GBR: 0, USA: 0,
          CAN: 1, ITA: 1, ZAF: 1, ESP: 1,
          ARG: 2, AUS: 2, SWE: 2, CHE: 2,
          CZE: 3, NZL: 3, SRB: 3,
          HRV: 4,
        },
        terrarumNotes: {
          HRV: 'Croatia won its first Davis Cup in 2005, defeating Slovakia 3–2 in the final in Bratislava.',
        },
        fact: (country) => `${country.name} has won the Davis Cup.`,
      },
      {
        id: 'wild-gorilla',
        prompt: 'Name a country that has wild gorillas.',
        clue: 'Wild gorillas.',
        scope: 'Wild gorillas live in the country. Zoo animals do not count.',
        aside: 'Wild gorillas only. Zoo animals do not count.',
        kind: 'country',
        pick: (country) => WILD_GORILLA.has(country.id),
        tierOverrides: {
          COD: 0, NGA: 0, UGA: 0,
          AGO: 1, RWA: 1,
          CMR: 2, COG: 2,
          GNQ: 3, GAB: 3,
          CAF: 4,
        },
        terrarumNotes: {
          CAF: 'Western lowland gorillas live wild in the Dzanga-Sangha forest of the Central African Republic.',
        },
        fact: (country) => `Wild gorillas live in ${country.name}.`,
      },
      {
        id: 'starts-m',
        prompt: 'Name a country that starts with M.',
        clue: 'The first letter of the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).startsWith('m'),
        tierOverrides: {
          MDG: 0, MYS: 0, MEX: 0, MAR: 0, MMR: 0,
          MWI: 1, MLI: 1, MNG: 1,
          MLT: 2, MRT: 2, MDA: 2, MCO: 2, MOZ: 2,
          MDV: 3, MHL: 3, FSM: 3, MNE: 3,
          MUS: 4,
        },
        terrarumNotes: {
          MUS: 'Mauritius starts with M and is an island country in the Indian Ocean, east of Madagascar.',
        },
        fact: (country) => `${country.name} starts with M.`,
      },
      {
        id: 'rome-settlement',
        prompt: 'Name a country that contains a settlement named Rome or Roma.',
        clue: 'A settlement named Rome or Roma.',
        scope: 'The settlement must be named exactly Rome or Roma.',
        kind: 'country',
        pick: (country) => ROME_SETTLEMENT.has(country.id),
        tierOverrides: {
          IDN: 0, ITA: 0, MEX: 0, USA: 0,
          AUS: 1, PER: 1, ZAF: 1, ESP: 1,
          BEL: 2, NLD: 2, ROU: 2, SWE: 2,
          JAM: 3, ZMB: 3,
          LSO: 4,
        },
        terrarumNotes: {
          LSO: 'Roma in Lesotho was founded in 1862 by Catholic missionaries and later housed the National University of Lesotho.',
        },
        fact: (country) => `${country.name} contains a settlement named Rome or Roma.`,
      },
      {
        id: 'islands-1000',
        prompt: 'Name a country that has at least 1,000 islands.',
        clue: 'At least 1,000 islands.',
        scope: 'The country has at least 1,000 islands.',
        kind: 'country',
        pick: (country) => ISLANDS_1000.has(country.id),
        tierOverrides: {
          BRA: 0, CHN: 0, IND: 0, IDN: 0, JPN: 0, MEX: 0, RUS: 0, GBR: 0, USA: 0,
          AUS: 1, CAN: 1, EGY: 1, FRA: 1, PHL: 1, KOR: 1, THA: 1, VNM: 1,
          CHL: 2, CUB: 2, FIN: 2, GRC: 2, PRK: 2, NOR: 2, SWE: 2,
          HRV: 3, EST: 3, ISL: 3, LAO: 3, SAU: 3,
          MDV: 4,
        },
        terrarumNotes: {
          MDV: 'The Maldives has 1,192 islands across its atolls, and 187 of those islands are inhabited.',
        },
        fact: (country) => `${country.name} has at least 1,000 islands.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'royal-palace',
        prompt: 'Name a country that has a royal palace.',
        clue: 'A palace still used by a reigning monarch.',
        scope: 'Only a palace still used by a reigning monarch counts. Former palaces do not count.',
        aside: 'Only a palace still used by a reigning monarch counts.',
        kind: 'country',
        pick: (country) => ROYAL_PALACE.has(country.id),
        tierOverrides: {
          JPN: 0, MYS: 0, MAR: 0, NLD: 0, SAU: 0, ESP: 0, THA: 0, GBR: 0,
          BEL: 1, DNK: 1, KWT: 1, LUX: 1, NOR: 1, QAT: 1, SWE: 1, ARE: 1,
          BTN: 2, BRN: 2, KHM: 2, JOR: 2, MCO: 2, OMN: 2,
          BHR: 3, LSO: 3, LIE: 3, TON: 3,
          SWZ: 4,
        },
        terrarumNotes: {
          SWZ: 'King Mswati III uses Lozitha Palace in Eswatini for official receptions.',
        },
        fact: (country) => `${country.name} has a royal palace still used by a reigning monarch.`,
      },
      {
        id: 'tour-de-france',
        prompt: 'Name a country that has produced a Tour de France winner.',
        clue: 'A Tour de France winner.',
        scope: 'The rider represented the country when winning the Tour de France general classification.',
        kind: 'country',
        pick: (country) => TOUR_DE_FRANCE.has(country.id),
        tierOverrides: {
          FRA: 0, DEU: 0, GBR: 0, USA: 0,
          AUS: 1, COL: 1, ITA: 1, ESP: 1,
          BEL: 2, IRL: 2, NLD: 2, CHE: 2,
          DNK: 3, LUX: 3,
          SVN: 4,
        },
        terrarumNotes: {
          SVN: 'Tadej Pogačar won the Tour de France for Slovenia in 2020, 2021, 2024, 2025, and 2026.',
        },
        fact: (country) => `${country.name} has produced a Tour de France winner.`,
      },
      {
        id: 'three-hemispheres',
        prompt: 'Name a country that lies in at least three of the four hemispheres, including its overseas territories.',
        clue: 'Land in at least three hemispheres.',
        scope: 'Overseas territories count. A country can qualify by crossing the equator, the prime meridian, or the 180th meridian.',
        aside: 'Overseas territories count, and a country can qualify by crossing the equator, the prime meridian, or the 180th meridian.',
        kind: 'country',
        pick: (country) => THREE_HEMISPHERES.has(country.id),
        tierOverrides: {
          BRA: 0, COL: 0, FRA: 0, IDN: 0, KEN: 0, RUS: 0, ESP: 0, GBR: 0, USA: 0,
          DZA: 1, DNK: 1, ECU: 1, GHA: 1, NLD: 1, NZL: 1, NOR: 1, UGA: 1,
          BFA: 2, COD: 2, FJI: 2, MDV: 2, MLI: 2, COG: 2, SOM: 2,
          GNQ: 3, GAB: 3, STP: 3, TGO: 3,
          KIR: 4,
        },
        terrarumNotes: {
          KIR: 'Kiribati is the only country whose own islands lie in all four hemispheres.',
        },
        fact: (country) => `${country.name} lies in at least three of the four hemispheres.`,
      },
      {
        id: 'winter-olympics-host',
        prompt: 'Name a country that has hosted the Winter Olympics.',
        clue: 'A Winter Olympics host.',
        scope: 'Only Games already held, through 2026. Sarajevo counts for Bosnia and Herzegovina.',
        kind: 'country',
        pick: (country) => WINTER_OLYMPICS_HOST.has(country.id),
        tierOverrides: {
          CHN: 0, JPN: 0, RUS: 0, USA: 0,
          FRA: 1, DEU: 1, ITA: 1,
          CAN: 2, KOR: 2, CHE: 2,
          AUT: 3, NOR: 3,
          BIH: 4,
        },
        terrarumNotes: {
          BIH: 'Sarajevo hosted the 1984 Winter Olympics and is in Bosnia and Herzegovina.',
        },
        fact: (country) => `${country.name} has hosted the Winter Olympics.`,
      },
      {
        id: 'starts-b',
        prompt: 'Name a country that starts with B.',
        clue: 'The first letter of the English name.',
        scope: 'The common English name.',
        kind: 'country',
        pick: (country) => named(country).startsWith('b'),
        tierOverrides: {
          BGD: 0, BEL: 0, BOL: 0, BRA: 0, BGR: 0,
          BHR: 1, BLR: 1, BIH: 1, BWA: 1,
          BRB: 2, BEN: 2, BRN: 2, BFA: 2,
          BLZ: 3, BTN: 3, BHS: 3,
          BDI: 4,
        },
        terrarumNotes: {
          BDI: 'Burundi lies on the northeastern shore of Lake Tanganyika.',
        },
        fact: (country) => `${country.name} starts with B.`,
      },
      {
        id: 'roman-amphitheater',
        prompt: 'Name a country that has an ancient Roman amphitheater.',
        clue: 'An ancient Roman amphitheater.',
        scope: 'A Roman theatre does not count. The building has to be an amphitheater.',
        aside: 'A Roman theatre does not count. The building has to be an amphitheater.',
        kind: 'country',
        pick: (country) => ROMAN_AMPHITHEATER.has(country.id),
        tierOverrides: {
          FRA: 0, DEU: 0, ITA: 0, MAR: 0, ESP: 0, TUR: 0, GBR: 0,
          DZA: 1, AUT: 1, GRC: 1, ISR: 1, PRT: 1, ROU: 1, CHE: 1,
          BGR: 2, HRV: 2, HUN: 2, LBY: 2, SRB: 2, SYR: 2,
          ALB: 3, PSE: 3, TUN: 3,
          CYP: 4,
        },
        terrarumNotes: {
          CYP: 'Salamis in Cyprus has the excavated remains of a Roman amphitheatre.',
        },
        fact: (country) => `${country.name} has an ancient Roman amphitheater.`,
      },
      {
        id: 'ancient-pyramid',
        prompt: 'Name a country that has an ancient pyramid.',
        clue: 'An ancient pyramid.',
        scope: 'Ancient pyramids outside Egypt count, including stepped temple pyramids.',
        aside: 'Ancient pyramids outside Egypt count, including stepped temple pyramids.',
        kind: 'country',
        pick: (country) => ANCIENT_PYRAMID.has(country.id),
        tierOverrides: {
          CHN: 0, EGY: 0, IDN: 0, MEX: 0,
          ITA: 1, PER: 1, SDN: 1,
          BOL: 2, KHM: 2, GTM: 2,
          BLZ: 3, HND: 3,
          SLV: 4,
        },
        terrarumNotes: {
          SLV: 'Tazumal in El Salvador has a stepped Maya pyramid known as Structure 1.',
        },
        fact: (country) => `${country.name} has an ancient pyramid.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'danube',
        prompt: 'Name a country that shares the Danube River.',
        clue: 'The Danube’s main course.',
        scope: 'The main river must flow through the country or along its border. Tributaries do not count.',
        kind: 'country',
        pick: (country) => DANUBE.has(country.id),
        tierOverrides: {
          DEU: 0,
          AUT: 1, HUN: 1,
          ROU: 2, BGR: 2, SRB: 2, SVK: 2,
          HRV: 3, UKR: 3,
          MDA: 4,
        },
        terrarumNotes: {
          MDA: 'Moldova has a tiny Danube frontage at Giurgiulești, giving the country access to the river.',
        },
        fact: (country) => `${country.name} shares the Danube River.`,
      },
      {
        id: 'capital-p',
        prompt: 'Name a country whose capital begins with P.',
        clue: 'The first letter of the capital’s English name.',
        scope: 'The game’s stored primary capital spelling. Type the country, not the city.',
        kind: 'country',
        pick: (country) => capitalOf(country).startsWith('p'),
        tierOverrides: {
          FRA: 0, CZE: 0,
          PRK: 1, KHM: 1, PAN: 1,
          ZAF: 2, HTI: 2, UNK: 2, MNE: 2, PNG: 2, TTO: 2,
          SUR: 3, MUS: 3, VUT: 3, BEN: 3, FSM: 3,
          CPV: 4,
        },
        terrarumNotes: {
          CPV: 'Praia stands on the island of Santiago.',
        },
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'g20-2025',
        prompt: 'Name a country that was an individual member of the G20 in 2025.',
        clue: 'An individual G20 member in 2025.',
        scope: 'Individual sovereign members. The EU and African Union are organizations, not country answers.',
        kind: 'country',
        pick: (country) => G20_2025.has(country.id),
        tierOverrides: {
          USA: 0, CHN: 0,
          GBR: 1, DEU: 1, JPN: 1,
          IND: 2, FRA: 2, RUS: 2, ITA: 2, CAN: 2, AUS: 2, BRA: 2,
          KOR: 3, MEX: 3, SAU: 3, ZAF: 3, ARG: 3, TUR: 3,
          IDN: 4,
        },
        terrarumNotes: {
          IDN: 'Indonesia hosted the G20 summit in Bali in 2022.',
        },
        fact: (country) => `${country.name} was an individual member of the G20 in 2025.`,
      },
      {
        id: 'megadiverse',
        prompt: 'Name a country that is one of the countries recognized as megadiverse.',
        clue: 'A recognized megadiverse country.',
        scope: 'The standard 17-country biodiversity classification, not the Like-Minded Megadiverse Countries group.',
        kind: 'country',
        pick: (country) => MEGADIVERSE.has(country.id),
        tierOverrides: {
          BRA: 0, AUS: 0,
          CHN: 1, USA: 1, IND: 1,
          IDN: 2, MEX: 2, ZAF: 2, COL: 2, PER: 2, VEN: 2,
          PHL: 3, MYS: 3, MDG: 3, ECU: 3, COD: 3,
          PNG: 4,
        },
        terrarumNotes: {
          PNG: 'Papua New Guinea is one of the recognized megadiverse countries, reflecting its exceptional biodiversity.',
        },
        fact: (country) => `${country.name} is one of the recognized megadiverse countries.`,
      },
      {
        id: 'flag-five-stars',
        prompt: 'Name a country whose national flag contains at least 5 stars.',
        clue: 'At least five stars on the national flag.',
        scope: 'Distinct star motifs outside coats of arms or seals. Five complete stars suffice, and cropped stars still count.',
        kind: 'country',
        pick: (country) => FLAG_FIVE_STARS.has(country.id),
        tierOverrides: {
          USA: 0, CHN: 0,
          BRA: 1, AUS: 1, SGP: 1,
          HND: 2, VEN: 2, PNG: 2, WSM: 2, BIH: 2, UNK: 2, UZB: 2,
          CPV: 3, TJK: 3, TKM: 3, GRD: 3, SLB: 3, TUV: 3,
          DMA: 4,
        },
        terrarumNotes: {
          DMA: 'Dominica’s flag has ten green stars surrounding the central parrot emblem.',
        },
        fact: (country) => `${country.name}'s national flag contains at least five stars.`,
      },
      {
        id: 'wild-jaguar',
        prompt: 'Name a country with a wild jaguar population.',
        clue: 'A wild jaguar population.',
        scope: 'Established range states. French Guiana counts for France. The United States, El Salvador, and Uruguay do not count.',
        kind: 'country',
        pick: (country) => WILD_JAGUAR.has(country.id),
        tierOverrides: {
          BRA: 0, MEX: 0,
          PER: 1, ARG: 1, COL: 1,
          ECU: 2, BOL: 2, VEN: 2, PAN: 2, CRI: 2, GTM: 2,
          PRY: 3, NIC: 3, HND: 3, GUY: 3, BLZ: 3, SUR: 3,
          FRA: 4,
        },
        terrarumNotes: {
          FRA: 'France qualifies because jaguars occur in its overseas department of French Guiana in South America.',
        },
        fact: (country) => `${country.name} has a wild jaguar population.`,
      },
      {
        id: 'coral-triangle',
        prompt: 'Name a country that is part of the Coral Triangle.',
        clue: 'A Coral Triangle country.',
        scope: 'The six countries designated by the Coral Triangle Initiative.',
        kind: 'country',
        minAnswers: 6,
        pick: (country) => CORAL_TRIANGLE.has(country.id),
        tierOverrides: {
          IDN: 0,
          PHL: 1,
          MYS: 2, PNG: 2,
          SLB: 3,
          TLS: 4,
        },
        terrarumNotes: {
          TLS: 'Timor-Leste is part of the Coral Triangle, one of Earth’s richest regions for marine biodiversity.',
        },
        fact: (country) => `${country.name} is part of the Coral Triangle.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'rupee-currency',
        prompt: 'Name a country whose official currency is called a rupee.',
        clue: 'The official currency is called a rupee.',
        scope: 'The currency name must be rupee. Rupiah and rufiyaa do not count.',
        kind: 'country',
        minAnswers: 6,
        pick: (country) => /\brupee\b/i.test(country.currency ?? ''),
        tierOverrides: {
          IND: 0,
          PAK: 1,
          NPL: 2, LKA: 2,
          MUS: 3,
          SYC: 4,
        },
        terrarumNotes: {
          SYC: 'The Seychellois rupee has the ISO currency code SCR.',
        },
        fact: (country) => `${country.name}'s official currency is called a rupee.`,
      },
      {
        id: 'salt-flat',
        prompt: 'Name a country with a salt flat.',
        clue: 'A natural salt flat.',
        scope: 'A named natural salt flat, pan, salar, chott, or playa. A salt lake counts when it dries to a salt crust. Artificial salt works do not count.',
        kind: 'country',
        pick: (country) => SALT_FLAT.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, USA: 0, RUS: 0, MEX: 0, EGY: 0, PAK: 0, TUR: 0, CAN: 0,
          IRN: 1, ZAF: 1, AUS: 1, ARG: 1, KEN: 1, ETH: 1, SAU: 1, PER: 1, DZA: 1,
          CHL: 2, ARE: 2, BOL: 2, LBY: 2, TUN: 2, UZB: 2, KAZ: 2, OMN: 2,
          NAM: 3, BWA: 3, MNG: 3, ERI: 3,
          DJI: 4,
        },
        terrarumNotes: {
          DJI: 'Lake Assal has a crystallised salt flat of about 68 square kilometres beside the brine lake.',
        },
        fact: (country) => `${country.name} has a salt flat.`,
      },
      {
        id: 'grows-dragon-fruit',
        prompt: 'Name a country that grows dragon fruit.',
        clue: 'Dragon fruit grown as a crop.',
        scope: 'The fruit must be grown in the country. Imported fruit and garden plants do not count. Réunion counts for France.',
        kind: 'country',
        aside: 'The fruit must be grown in the country. Imported fruit does not count.',
        pick: (country) => GROWS_DRAGON_FRUIT.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, USA: 0, BRA: 0, JPN: 0, MEX: 0, IDN: 0, FRA: 0, ITA: 0, ESP: 0, TUR: 0, CAN: 0, VNM: 0, ZAF: 0,
          THA: 1, AUS: 1, KOR: 1, ARG: 1, KEN: 1, COL: 1, SAU: 1, PER: 1, MYS: 1, GRC: 1, VEN: 1, PRT: 1, SGP: 1, ARE: 1, ECU: 1, NGA: 1, PAK: 1, BGD: 1, PHL: 1,
          TZA: 2, NZL: 2, UGA: 2, BOL: 2, DOM: 2, CRI: 2, TWN: 2, PAN: 2, JAM: 2, MMR: 2, LKA: 2, MDG: 2, NPL: 2, PRY: 2, RWA: 2, KHM: 2, GTM: 2, ISR: 2, MAR: 2,
          HND: 3, SLV: 3, NIC: 3, LAO: 3, TLS: 3, CYP: 3,
          MUS: 4,
        },
        terrarumNotes: {
          MUS: 'Mauritius has grown dragon fruit commercially since 2007, and the fruit reached local supermarkets by 2009.',
        },
        fact: (country) => `${country.name} grows dragon fruit.`,
      },
      {
        id: 'ice-cave',
        prompt: 'Name a country that has a naturally occurring ice cave.',
        clue: 'A natural ice cave.',
        scope: 'A natural cave that holds ice year-round. Glacier tunnels do not count.',
        kind: 'country',
        aside: 'The cave must hold ice all year. Glacier tunnels do not count.',
        pick: (country) => ICE_CAVE.has(country.id),
        tierOverrides: {
          CHN: 0, USA: 0, JPN: 0, RUS: 0, DEU: 0, FRA: 0, ITA: 0,
          ESP: 1, CAN: 1, IRN: 1, POL: 1, CHE: 1, ROU: 1, AUT: 1,
          CZE: 2, NOR: 2, HRV: 2, ISL: 2, SVK: 2, GEO: 2,
          KGZ: 3, MNG: 3, SVN: 3,
          MNE: 4,
        },
        terrarumNotes: {
          MNE: 'Ledena pećina on Durmitor keeps ice through the summer.',
        },
        fact: (country) => `${country.name} has a naturally occurring ice cave.`,
      },
      {
        id: 'wild-ostrich',
        prompt: 'Name a country that has wild ostriches.',
        clue: 'Wild ostriches.',
        scope: 'Wild ostriches, including the Somali ostrich and introduced resident populations. Farm birds do not count.',
        kind: 'country',
        pick: (country) => WILD_OSTRICH.has(country.id),
        tierOverrides: {
          NGA: 0, EGY: 0, ZAF: 0, AUS: 0, KEN: 0, ETH: 0, DZA: 0, TZA: 0, SDN: 0,
          UGA: 1, AGO: 1, SOM: 1, SSD: 1, SEN: 1, ZWE: 1, CMR: 1, MRT: 1,
          MOZ: 2, ZMB: 2, NAM: 2, BWA: 2, MLI: 2, NER: 2, BFA: 2, TCD: 2,
          SWZ: 3, CAF: 3, DJI: 3,
          ERI: 4,
        },
        terrarumNotes: {
          ERI: 'Wild ostriches live in Eritrea’s eastern lowlands, including the riverine forest at Mogotaib.',
        },
        fact: (country) => `${country.name} has wild ostriches.`,
      },
      {
        id: 'indiana-jones-filmed',
        prompt: 'Name a country used to film an Indiana Jones movie.',
        clue: 'An Indiana Jones filming location.',
        scope: 'A country used to film an Indiana Jones movie. Macau counts for China.',
        kind: 'country',
        pick: (country) => INDIANA_JONES_FILMED.has(country.id),
        tierOverrides: {
          CHN: 0, USA: 0, BRA: 0, DEU: 0,
          GBR: 1, FRA: 1, ITA: 1,
          ESP: 2, ARG: 2, MAR: 2,
          LKA: 3, TUN: 3,
          JOR: 4,
        },
        terrarumNotes: {
          JOR: 'The Last Crusade filmed the Grail canyon scenes at Petra.',
        },
        fact: (country) => `${country.name} was used to film an Indiana Jones movie.`,
      },
      {
        id: 'medieval-castle',
        prompt: 'Name a country that has a medieval castle standing.',
        clue: 'A surviving medieval castle.',
        scope: 'At least one surviving castle originally built between 500 and 1500, including ruins, that served as a fortified residence or defensive stronghold.',
        kind: 'country',
        aside: 'Castles originally built between 500 and 1500 AD count, including surviving ruins.',
        pick: (country) => MEDIEVAL_CASTLE.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, JPN: 0, RUS: 0, MEX: 0, DEU: 0, GBR: 0, FRA: 0, EGY: 0, ITA: 0, ESP: 0, TUR: 0, VNM: 0, IRN: 0, ARG: 0, IRQ: 0, SAU: 0,
          NLD: 1, BEL: 1, GRC: 1, CHE: 1, PRT: 1, SWE: 1, ISR: 1, ROU: 1, AUT: 1, IRL: 1, CZE: 1, DNK: 1, HUN: 1, NOR: 1, FIN: 1, YEM: 1, LBN: 1, BLR: 1, SRB: 1, PAK: 1, POL: 1, UKR: 1, MAR: 1, PER: 1, DZA: 1, KOR: 1,
          SYR: 2, HRV: 2, LKA: 2, NPL: 2, LUX: 2, TUN: 2, UZB: 2, JOR: 2, ALB: 2, ZWE: 2, OMN: 2, BIH: 2, SVK: 2, GEO: 2, CYP: 2, LTU: 2, ARM: 2, MCO: 2, SVN: 2, LVA: 2, AZE: 2, PRK: 2, BGR: 2, AFG: 2, GHA: 2,
          EST: 3, MKD: 3, MNE: 3, AND: 3, LIE: 3, SMR: 3, UNK: 3, MDA: 3, MLT: 3, VAT: 3,
          BFA: 4,
        },
        terrarumNotes: {
          BFA: 'The Ruins of Loropéni have laterite walls up to six metres high, and radiocarbon dates place the enclosure in the 11th century.',
        },
        fact: (country) => `${country.name} has a medieval castle standing.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'has-fjord',
        prompt: 'Name a country that has a fjord.',
        clue: 'A fjord.',
        scope: 'A sea inlet carved by glaciers. Scottish sea lochs count for the United Kingdom. Greenland and the Faroe Islands count for Denmark. Bays and rias do not count.',
        kind: 'country',
        aside: 'A fjord is a sea inlet carved by glaciers. Bays and rias do not count.',
        pick: (country) => HAS_FJORD.has(country.id),
        tierOverrides: {
          USA: 0, RUS: 0, GBR: 0,
          CAN: 1, ARG: 1, CHL: 1,
          SWE: 2, IRL: 2, DNK: 2,
          NOR: 3, ISL: 3,
          NZL: 4,
        },
        terrarumNotes: {
          NZL: 'Milford Sound, or Piopiotahi, is a fiord carved by glaciers and later flooded by the Tasman Sea.',
        },
        fact: (country) => `${country.name} has a fjord.`,
      },
      {
        id: 'flag-one-star',
        prompt: 'Name a country with one star on its flag.',
        clue: 'Exactly one star on the flag.',
        scope: 'The national flag shows exactly one star. A star in the coat of arms counts.',
        kind: 'country',
        aside: 'The flag must show exactly one star. A star in the coat of arms counts.',
        pick: (country) => FLAG_ONE_STAR.has(country.id),
        tierOverrides: {
          PAK: 0, TUR: 0, VNM: 0, ETH: 0, MAR: 0, DZA: 0, MYS: 0, GHA: 0, CUB: 0, CHL: 0, ISR: 0,
          COD: 1, AGO: 1, AZE: 1, LBY: 1, PRK: 1, MMR: 1, SOM: 1, PRY: 1, TUN: 1, SSD: 1, JOR: 1,
          SEN: 2, ZWE: 2, CMR: 2, MRT: 2, MOZ: 2, TLS: 2, BFA: 2, GNB: 2, TGO: 2, LBR: 2,
          CAF: 3, DJI: 3, SUR: 3, MHL: 3,
          NRU: 4,
        },
        terrarumNotes: {
          NRU: 'Nauru’s flag has one twelve-pointed star below the line that marks the equator.',
        },
        fact: (country) => `${country.name} has one star on its flag.`,
      },
      {
        id: 'oscar-best-picture-filmed',
        prompt: 'Name a country that was used to film an Oscar winning best picture.',
        clue: 'Filming for a Best Picture winner.',
        scope: 'The film must have won Best Picture, and filming must have happened in the country. Switzerland is left out because sources disagree on Oppenheimer.',
        kind: 'country',
        pick: (country) => OSCAR_BEST_PICTURE_FILMED.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, USA: 0, JPN: 0, MEX: 0, GBR: 0, FRA: 0, PAK: 0, ITA: 0,
          ESP: 1, BGD: 1, TUR: 1, CAN: 1, PHL: 1, THA: 1, KOR: 1, KEN: 1, POL: 1,
          MAR: 2, GRC: 2, ISR: 2, AUT: 2, IRL: 2, CZE: 2, TZA: 2, NZL: 2,
          DOM: 3, LKA: 3, TUN: 3, JOR: 3,
          MLT: 4,
        },
        terrarumNotes: {
          MLT: 'Gladiator filmed the Rome and Colosseum scenes at Fort Ricasoli in Malta.',
        },
        fact: (country) => `${country.name} was used to film an Oscar winning best picture.`,
      },
      {
        id: 'has-baobab',
        prompt: 'Name a country that has Baobab trees.',
        clue: 'Baobab trees.',
        scope: 'Wild or long-naturalized baobabs count. A single planted tree does not.',
        kind: 'country',
        aside: 'Wild or long-naturalized baobabs count. A single planted tree does not.',
        pick: (country) => HAS_BAOBAB.has(country.id),
        tierOverrides: {
          IND: 0, NGA: 0, ZAF: 0, AUS: 0, KEN: 0, ETH: 0, GHA: 0, TZA: 0, SDN: 0, COD: 0, YEM: 0, AGO: 0, LKA: 0,
          SOM: 1, MDG: 1, SSD: 1, CIV: 1, SEN: 1, ZWE: 1, CMR: 1, OMN: 1, MRT: 1, MOZ: 1, ZMB: 1, NAM: 1, BWA: 1,
          MLI: 2, NER: 2, MWI: 2, BFA: 2, GIN: 2, TCD: 2, COG: 2, GMB: 2, ERI: 2, BEN: 2, GNB: 2, SLE: 2,
          COM: 3, GNQ: 3, CAF: 3, STP: 3,
          TGO: 4,
        },
        terrarumNotes: {
          TGO: 'African baobabs grow in the savannas of northern Togo, including around the Kéran prefecture.',
        },
        fact: (country) => `${country.name} has baobab trees.`,
      },
      {
        id: 'legoland-park',
        prompt: 'Name a country with a LEGOLAND theme park.',
        clue: 'A LEGOLAND park.',
        scope: 'A full LEGOLAND theme park. Discovery Centres do not count.',
        kind: 'country',
        minAnswers: 9,
        pick: (country) => LEGOLAND_PARK.has(country.id),
        tierOverrides: {
          CHN: 0, USA: 0,
          JPN: 1, DEU: 1,
          GBR: 2, KOR: 2,
          MYS: 3, ARE: 3,
          DNK: 4,
        },
        terrarumNotes: {
          DNK: 'LEGOLAND Billund opened in Denmark in 1968 as the first LEGOLAND park.',
        },
        fact: (country) => `${country.name} has a LEGOLAND theme park.`,
      },
      {
        id: 'worlds-fair-host',
        prompt: 'Name a country that hosted a worlds fair.',
        clue: 'Hosted a world’s fair.',
        scope: 'The country must have hosted a BIE World Expo. Taking part does not count. Specialised and horticultural expos are left out.',
        kind: 'country',
        aside: 'The country must have hosted a world’s fair. Taking part does not count.',
        pick: (country) => WORLDS_FAIR_HOST.has(country.id),
        tierOverrides: {
          CHN: 0, USA: 0, JPN: 0, DEU: 0,
          GBR: 1, FRA: 1, ITA: 1, ESP: 1,
          CAN: 2, AUS: 2, BEL: 2,
          AUT: 3, ARE: 3,
          HTI: 4,
        },
        terrarumNotes: {
          HTI: 'Haiti hosted Expo 1949 in Port-au-Prince, a world’s fair recognized by the BIE.',
        },
        fact: (country) => `${country.name} hosted a worlds fair.`,
      },
      {
        id: 'grammy-winner',
        prompt: 'Name a country that produced a Grammy award winning artist.',
        clue: 'A Grammy-winning artist.',
        scope: 'A Grammy win by an artist, group, producer, or other credited winner from the country. Latin Grammys alone do not count. Through the 2026 ceremony. Puerto Rico counts for the United States.',
        kind: 'country',
        aside: 'A Grammy win counts. A Latin Grammy alone does not.',
        pick: (country) => GRAMMY_WINNER.has(country.id),
        tierOverrides: {
          IND: 0, CHN: 0, USA: 0, BRA: 0, JPN: 0, RUS: 0, MEX: 0, DEU: 0, NGA: 0, GBR: 0, FRA: 0, EGY: 0, PAK: 0, ITA: 0, ESP: 0, CAN: 0, VNM: 0, PHL: 0, IRN: 0, ZAF: 0,
          AUS: 1, KOR: 1, ARG: 1, POL: 1, COL: 1, UKR: 1, MAR: 1, PER: 1, NLD: 1, MYS: 1, BEL: 1, CUB: 1, CHL: 1, CHE: 1, VEN: 1, PRT: 1, SWE: 1, ISR: 1, ROU: 1, AUT: 1,
          IRL: 2, CZE: 2, DNK: 2, HUN: 2, NOR: 2, NZL: 2, FIN: 2, LBN: 2, DOM: 2, AZE: 2, TWN: 2, PAN: 2, JAM: 2, LUX: 2, SEN: 2, HTI: 2, KAZ: 2, ISL: 2, CMR: 2, MLI: 2,
          MNG: 3, LVA: 3, BEN: 3, EST: 3, BHS: 3, BRB: 3,
          CPV: 4,
        },
        terrarumNotes: {
          CPV: 'Cesária Évora, born in Mindelo, won the 2004 Grammy for Best Contemporary World Music Album.',
        },
        fact: (country) => `${country.name} produced a Grammy award winning artist.`,
      },
    ],
  },
  {
    title: 'Journey',
    legs: [
      {
        id: 'fifa-world-cup-host',
        prompt: 'Name a country that has hosted the FIFA World Cup.',
        clue: 'A FIFA World Cup host.',
        scope: 'Men’s World Cup hosts through 2026 count, including co-hosts.',
        kind: 'country',
        aside: 'Men’s World Cup hosts through 2026 count, including co-hosts.',
        pick: (country) => FIFA_WORLD_CUP_HOST.has(country.id),
        tierOverrides: { CHL: 4 },
        terrarumNotes: {
          CHL: 'Chile hosted the 1962 FIFA World Cup, and Brazil beat Czechoslovakia 3–1 in the final in Santiago.',
        },
        fact: (country) => `${country.name} has hosted the FIFA World Cup.`,
      },
      {
        id: 'cricket-world-cup-host',
        prompt: 'Name a country that has hosted the men’s Cricket World Cup.',
        clue: 'A men’s Cricket World Cup host.',
        scope: 'Hosts count, including countries that staged official matches.',
        kind: 'country',
        aside: 'Hosts count, including countries that staged official matches.',
        pick: (country) => CRICKET_WORLD_CUP_HOST.has(country.id),
        tierOverrides: { NLD: 4 },
        terrarumNotes: {
          NLD: 'The Netherlands staged a 1999 Cricket World Cup match, when South Africa beat Kenya at the VRA Ground in Amstelveen.',
        },
        fact: (country) => `${country.name} has hosted the men’s Cricket World Cup.`,
      },
      {
        id: 'grows-cocoa',
        prompt: 'Name a country that grows cocoa.',
        clue: 'Cocoa growers.',
        scope: 'Commercial cocoa harvests count. A trial planting does not.',
        kind: 'country',
        aside: 'Commercial cocoa harvests count. A trial planting does not.',
        pick: (country) => GROWS_COCOA.has(country.id),
        tierOverrides: { FSM: 4 },
        terrarumNotes: {
          FSM: 'FAO still records commercial cocoa-bean harvests in Micronesia, including 31 tonnes in 2025.',
        },
        fact: (country) => `${country.name} grows cocoa.`,
      },
      {
        id: 'produces-tea',
        prompt: 'Name a country that produces tea.',
        clue: 'Tea producers.',
        scope: 'Commercial Camellia sinensis tea counts. Herbal tea does not. Montenegro is left out because its reported tea figure is herbal tea.',
        kind: 'country',
        aside: 'Commercial Camellia sinensis tea counts. Herbal tea does not.',
        pick: (country) => PRODUCES_TEA.has(country.id),
        tierOverrides: { MUS: 4 },
        terrarumNotes: {
          MUS: 'Bois Chéri has produced tea on Mauritius since the nineteenth century and still processes tea on the island.',
        },
        fact: (country) => `${country.name} produces tea.`,
      },
      {
        id: 'nobel-literature',
        prompt: 'Name a country that has produced a Nobel Prize winner in Literature.',
        clue: 'A Nobel Prize in Literature.',
        scope: 'A Nobel Prize winner in Literature through the 2026 prize. Iceland counts because of Halldór Laxness. The 2026 prize counts for Canada.',
        kind: 'country',
        pick: (country) => NOBEL_LITERATURE.has(country.id),
        tierOverrides: { LCA: 4 },
        terrarumNotes: {
          LCA: 'Derek Walcott of Saint Lucia won the Nobel Prize in Literature in 1992 for poetry of great luminosity.',
        },
        fact: (country) => `${country.name} has produced a Nobel Prize winner in Literature.`,
      },
      {
        id: 'hard-rock-cafe',
        prompt: 'Name a country that has a Hard Rock Cafe.',
        clue: 'A Hard Rock Cafe.',
        scope: 'An operating cafe on the official locations page counts. A Rock Shop alone does not. India and Suriname are left out.',
        kind: 'country',
        pick: (country) => HARD_ROCK_CAFE.has(country.id),
        tierOverrides: { GUY: 4 },
        terrarumNotes: {
          GUY: 'Hard Rock Cafe Guyana is listed as an operating cafe on the official Hard Rock Cafe locations page.',
        },
        fact: (country) => `${country.name} has a Hard Rock Cafe.`,
      },
      {
        id: 'volcano-since-2000',
        prompt: 'Name a country that has had a volcano erupt since 2000.',
        clue: 'A volcanic eruption since 2000.',
        scope: 'A confirmed eruption since 2000 counts, including on a territory.',
        kind: 'country',
        aside: 'A confirmed eruption since 2000 counts, including on a territory.',
        pick: (country) => VOLCANO_SINCE_2000.has(country.id),
        tierOverrides: { CPV: 4 },
        terrarumNotes: {
          CPV: 'Fogo erupted in Cape Verde in 2014 and sent lava through the villages of Chã das Caldeiras.',
        },
        fact: (country) => `${country.name} has had a volcano erupt since 2000.`,
      },
    ],
  },
]

function withTier(answer: TableAnswer, tier: 0 | 1 | 2 | 3 | 4, aboutCapital: boolean): TableAnswer {
  const rarity = rarityByIndex(tier)
  const country = COUNTRIES.find((item) => item.id === answer.countryId)
  return {
    ...answer,
    tier,
    points: rarity.points,
    rarityName: rarity.name,
    note: tier === 4 && country ? terrarumNote(country, aboutCapital) : '',
  }
}

function diversifyTerrarum(legs: readonly LegPrompt[]) {
  const claimed = new Set<string>()
  return legs.map((leg) => {
    const hardestFirst = [...leg.answers].sort((a, b) => {
      const pinned = Number(b.tier === 4) - Number(a.tier === 4)
      if (pinned !== 0) return pinned
      const left = COUNTRIES.find((country) => country.id === a.countryId)
      const right = COUNTRIES.find((country) => country.id === b.countryId)
      return (right && left ? recallDifficulty(right) - recallDifficulty(left) : 0) || a.label.localeCompare(b.label)
    })
    const slotCount = hardestFirst.filter((answer) => answer.tier === 4).length
    const chosen: TableAnswer[] = []
    for (const answer of hardestFirst) {
      if (chosen.length >= slotCount) break
      if (claimed.has(answer.countryId)) continue
      chosen.push(answer)
    }
    for (const answer of chosen) claimed.add(answer.countryId)
    const chosenIds = new Set(chosen.map((answer) => answer.countryId))
    const displaced = hardestFirst.filter((answer) => answer.tier === 4 && !chosenIds.has(answer.countryId))
    const replacements = chosen.filter((answer) => answer.tier !== 4)
    const tierById = new Map<string, 0 | 1 | 2 | 3 | 4>()
    for (let index = 0; index < replacements.length; index += 1) {
      tierById.set(displaced[index].countryId, replacements[index].tier)
      tierById.set(replacements[index].countryId, 4)
    }
    if (tierById.size === 0) return leg
    const aboutCapital = leg.prompt.toLowerCase().includes('capital')
    return {
      ...leg,
      answers: leg.answers.map((answer) => {
        const tier = tierById.get(answer.countryId)
        return tier == null ? answer : withTier(answer, tier, aboutCapital)
      }),
    }
  })
}

const HISTORICAL_DAYS = 5

const MIXED_DAYS: readonly (readonly string[])[] = [
  ['europe', 'pop-over-10m', 'borders-russia', 'two-languages', 'letter-y', 'capital-four', 'euro'],
  ['asia', 'coastline', 'same-letter', 'flag-creature', 'mongol', 'letter-r', 'northern'],
  ['drives-left', 'summer-gold', 'spanish', 'time-zones', 'renamed', 'capital-ends-a', 'franc'],
  ['atlantic', 'flag-words', 'dollar-currency', 'five-letters', 'monarchy', 'flag-no-white', 'conflict'],
  ['peace-top-50', 'two-vowels', 'active-volcano', 'football', 'wonders', 'med-coast', 'double-letter'],
  ['flag-over-three', 'winter-gold', 'desert', 'female-leader', 'soviet-independence', 'no-letter-n', 'third-world'],
  ['flag-vertical', 'middle-east', 'two-oceans', 'leopard', 'capital-island', 'peak-5000', 'world-cup-win'],
  ['wild-penguins', 'glaciers', 'taco-bell', 'flag-exactly-two', 'bond-filmed', 'nobel-peace', 'air-quality-50'],
  ['pink-lake', 'ottoman', 'un-founding', 'communist', 'coral-reef', 'miss-universe', 'star-wars'],
  ['heritage-danger', 'no-river', 'no-letter-u', 'flag-sun-moon', 'eurovision-host', 'native-monkey', 'drinking-age'],
  ['indian-ocean', 'building-300', 'wild-elephant', 'borders-germany', 'three-syllables', 'nolan-filmed', 'roman-empire'],
  ['coast-5000', 'no-military', 'portuguese-colony', 'flag-plant', 'more-vowels', 'wild-cobra', 'michelin-restaurant'],
  ['rainforest', 'flag-coat-of-arms', 'ten-letters', 'tropic-capricorn', 'nba-player', 'high-speed-rail', 'capital-m'],
  ['letter-d', 'wild-rhino', 'ufc-host', 'ikea-store', 'citizen-space', 'natural-geyser', 'eurovision-winner'],
  ['flag-black', 'mi-filmed', 'nuclear-power', 'grows-beets', 'flag-triangle', 'mlb-player', 'wild-flamingo'],
  ['pacific', 'wild-reindeer', 'f1-host', 'grows-cranberries', 'metro-system', 'produces-nutmeg', 'christmas-summer'],
  ['capital-not-largest', 'wild-tiger', 'olympic-host', 'produces-olive-oil', 'grows-coffee', 'fast-filmed', 'portuguese-official'],
  ['marvel-filmed', 'oscar-international', 'wimbledon-singles', 'unesco-dish', 'starts-c', 'rugby-world-cup', 'chess-grandmaster'],
  ['jurassic-filmed', 'palme-dor', 'davis-cup', 'wild-gorilla', 'starts-m', 'rome-settlement', 'islands-1000'],
  ['royal-palace', 'tour-de-france', 'three-hemispheres', 'winter-olympics-host', 'starts-b', 'roman-amphitheater', 'ancient-pyramid'],
  ['danube', 'capital-p', 'g20-2025', 'megadiverse', 'flag-five-stars', 'wild-jaguar', 'coral-triangle'],
  ['rupee-currency', 'salt-flat', 'grows-dragon-fruit', 'ice-cave', 'wild-ostrich', 'indiana-jones-filmed', 'medieval-castle'],
  ['has-fjord', 'flag-one-star', 'oscar-best-picture-filmed', 'has-baobab', 'legoland-park', 'worlds-fair-host', 'grammy-winner'],
  ['fifa-world-cup-host', 'cricket-world-cup-host', 'grows-cocoa', 'produces-tea', 'nobel-literature', 'hard-rock-cafe', 'volcano-since-2000'],
]

const TERRARUM_PINS: readonly Record<string, readonly string[]>[] = [
  {},
  {
    coastline: ['FSM', 'MCO'],
    'same-letter': ['ATG'],
    mongol: ['ARM'],
    northern: ['VAT', 'KIR'],
  },
  {
    'drives-left': ['KNA'],
    'summer-gold': ['GRD', 'LCA'],
    spanish: ['BLZ'],
    'time-zones': ['MNG'],
    renamed: ['BEN'],
  },
  {},
  {},
  {},
  {
    'flag-vertical': ['KAZ'],
    'middle-east': ['BHR'],
    leopard: ['GNB'],
    'capital-island': ['GMB'],
    'peak-5000': ['TJK'],
  },
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {
    'fifa-world-cup-host': ['CHL'],
    'cricket-world-cup-host': ['NLD'],
    'grows-cocoa': ['FSM'],
    'produces-tea': ['MUS'],
    'nobel-literature': ['LCA'],
    'hard-rock-cafe': ['GUY'],
    'volcano-since-2000': ['CPV'],
  },
]

const recipeById = new Map(CHAPTER_RECIPES.flatMap((chapter) => chapter.legs).map((recipe) => [recipe.id, recipe]))

function recipesFor(ids: readonly string[]) {
  const used = new Set<string>()
  return ids.map((id) => {
    const recipe = recipeById.get(id)
    if (!recipe || used.has(id)) throw new Error(`Mixed day cannot use ${id}`)
    used.add(id)
    return recipe
  })
}

const historicalIds = new Set(
  CHAPTER_RECIPES.slice(0, HISTORICAL_DAYS).flatMap((chapter) => chapter.legs.map((recipe) => recipe.id)),
)
const mixedRecipes = MIXED_DAYS.map((ids, day) =>
  recipesFor(ids).map((recipe) => ({ ...recipe, pinnedTerrarum: TERRARUM_PINS[day]?.[recipe.id] })),
)
const mixedIds = mixedRecipes.flat().map((recipe) => recipe.id)
if (new Set(mixedIds).size !== mixedIds.length) throw new Error('A prompt is repeated in the upcoming days')
for (const id of mixedIds) {
  if (historicalIds.has(id)) throw new Error(`${id} already appeared on an earlier day`)
}

function chapterFrom(index: number, title: string, recipes: readonly Recipe[]): Chapter {
  return {
    id: `chapter-${index + 1}`,
    number: index + 1,
    title,
    legs: diversifyTerrarum(recipes.map(buildLeg)),
  }
}

export const CHAPTERS: readonly Chapter[] = [
  ...CHAPTER_RECIPES.slice(0, HISTORICAL_DAYS).map((chapter, index) => chapterFrom(index, chapter.title, chapter.legs)),
  ...mixedRecipes.map((recipes, index) => chapterFrom(HISTORICAL_DAYS + index, 'Journey', recipes)),
]

export function chapterById(id: string) {
  return CHAPTERS.find((chapter) => chapter.id === id) ?? CHAPTERS[0]
}

export function utcDate(now = new Date()) {
  return now.toISOString().slice(0, 10)
}

export function easternDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

function chapterForElapsed(elapsed: number) {
  if (elapsed < HISTORICAL_DAYS) return CHAPTERS[Math.max(0, elapsed)]
  const mixedIndex = (elapsed - HISTORICAL_DAYS) % MIXED_DAYS.length
  return CHAPTERS[HISTORICAL_DAYS + mixedIndex]
}

export function dailyChapter(now = new Date()) {
  const elapsed = dayNumber(easternDate(now)) - dayNumber(FIRST_UNLOCK)
  return chapterForElapsed(elapsed)
}

function dayNumber(iso: string) {
  return Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000)
}

export function chapterUnlockDate(index: number) {
  return new Date(Date.parse(`${FIRST_UNLOCK}T00:00:00Z`) + index * 86_400_000).toISOString().slice(0, 10)
}

export function unlockedChapterCount(today = utcDate()) {
  const days = dayNumber(today) - dayNumber(FIRST_UNLOCK)
  if (days < 0) return 1
  return Math.min(CHAPTERS.length, days + 1)
}

export function isUnlocked(chapter: Chapter, today = utcDate()) {
  return chapter.number <= unlockedChapterCount(today)
}

export type ArchiveDay = {
  date: string
  chapterId: string
  title: string
}

export type CalendarDay = {
  date: string
  day: number
  chapterId: string | null
  state: 'before' | 'open' | 'today' | 'ahead'
}

export type CalendarMonth = {
  id: string
  label: string
  cells: (CalendarDay | null)[]
}

export function archiveCalendar(today = easternDate()): readonly CalendarMonth[] {
  const startMonth = FIRST_UNLOCK.slice(0, 7)
  const endMonth = today < FIRST_UNLOCK ? startMonth : today.slice(0, 7)
  const months: CalendarMonth[] = []
  let year = Number(startMonth.slice(0, 4))
  let month = Number(startMonth.slice(5, 7))
  const endKey = endMonth
  while (`${year}-${String(month).padStart(2, '0')}` <= endKey) {
    months.push(calendarMonth(year, month, today))
    month += 1
    if (month === 13) {
      month = 1
      year += 1
    }
  }
  return months
}

function calendarMonth(year: number, month: number, today: string): CalendarMonth {
  const key = `${year}-${String(month).padStart(2, '0')}`
  const first = `${key}-01`
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const lead = new Date(`${first}T00:00:00Z`).getUTCDay()
  const cells: (CalendarDay | null)[] = Array.from({ length: lead }, () => null)
  for (let day = 1; day <= count; day += 1) {
    const date = `${key}-${String(day).padStart(2, '0')}`
    const elapsed = dayNumber(date) - dayNumber(FIRST_UNLOCK)
    const state = date > today ? 'ahead' : date === today ? 'today' : elapsed < 0 ? 'before' : 'open'
    cells.push({
      date,
      day,
      chapterId: elapsed >= 0 && date <= today ? chapterForElapsed(elapsed).id : null,
      state,
    })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return {
    id: key,
    label: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${first}T00:00:00Z`),
    ),
    cells,
  }
}

export function previousDays(today = easternDate()): readonly ArchiveDay[] {
  const elapsed = dayNumber(today) - dayNumber(FIRST_UNLOCK)
  if (elapsed <= 0) return []
  const days: ArchiveDay[] = []
  for (let index = elapsed - 1; index >= 0; index -= 1) {
    const chapter = chapterForElapsed(index)
    days.push({
      date: chapterUnlockDate(index),
      chapterId: chapter.id,
      title: chapter.title,
    })
  }
  return days
}
