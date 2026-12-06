import { COUNTRIES, type Country } from '../data/countries.ts'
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
}

const populationText = new Intl.NumberFormat('en-US')

function assignTiers(countries: readonly Country[]) {
  const ranked = [...countries].sort(
    (a, b) => (b.population ?? -1) - (a.population ?? -1) || a.name.localeCompare(b.name),
  )
  const count = ranked.length
  const terrarumCount = count >= 45 ? 2 : 1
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

function hasLetter(country: Country, letters: string) {
  const name = country.name.toLowerCase()
  return [...letters].some((letter) => name.includes(letter))
}

function territoryAside(prompt: string) {
  const text = prompt.toLowerCase()
  if (text.includes('north america')) return 'Central America and the Caribbean count. Territories do not.'
  if (text.includes('land border with france')) return 'Overseas territories count.'
  if (/^name a country in (africa|asia|europe|oceania|south america)\b/.test(text)) return 'Territories do not count.'
  return undefined
}

function populationFact(country: Country) {
  return `${country.name} had a recorded population of ${populationText.format(country.population ?? 0)} in ${country.populationYear} (World Bank).`
}

function displayName(country: Country) {
  return country.id === 'COG' ? 'Republic of the Congo' : country.name
}

function terrarumNote(country: Country, kind: Recipe['kind']) {
  const capital = country.capital
  const samePlace = capital != null && capital.toLowerCase() === country.name.toLowerCase()
  if (kind === 'capital' && capital && !samePlace) return `${capital} is the capital of ${displayName(country)}.`
  const fact = TERRARUM_FACTS[country.id]
  if (!fact) throw new Error(`${country.id} needs a Terrarum fact`)
  return fact
}

function buildLeg(recipe: Recipe): LegPrompt {
  const picked = COUNTRIES.filter(recipe.pick)
  if (picked.length < 2) throw new Error(`${recipe.id} needs at least two answers`)
  const tiers = assignTiers(picked)
  const answers: TableAnswer[] = picked.map((country) => {
    const tier = tiers.get(country.id) ?? 0
    const rarity = rarityByIndex(tier)
    const capital = country.capital ?? country.name
    const countryLabel = displayName(country)
    return {
      id: country.id,
      label: recipe.kind === 'capital' ? capital : countryLabel,
      aliases: recipe.kind === 'capital' ? [capital] : [country.name, country.officialName, ...country.aliases],
      tier,
      points: rarity.points,
      rarityName: rarity.name,
      lat: country.lat,
      lon: country.lon,
      countryId: country.id,
      fact: recipe.fact(country),
      note: tier === 4 ? terrarumNote(country, recipe.kind) : '',
    }
  })
  const example = answers.find((answer) => answer.tier === 2) ?? answers[Math.floor(answers.length / 2)]
  return {
    id: recipe.id,
    prompt: recipe.prompt,
    clue: recipe.clue,
    scope: recipe.scope,
    aside: territoryAside(recipe.prompt),
    answers,
    exampleId: example.id,
  }
}

const CHAPTER_RECIPES: { title: string; legs: Recipe[] }[] = [
  {
    title: 'First expedition',
    legs: [
      {
        id: 'africa',
        prompt: 'Name a country in Africa.',
        clue: 'Any country on the African continent counts.',
        scope: 'The 54 African countries in the 197-country list. Territories outside that list do not.',
        kind: 'country',
        pick: (country) => country.continent === 'Africa',
        fact: (country) => `${country.name} is a country in Africa.`,
      },
      {
        id: 'europe-capital',
        prompt: 'Name a European capital.',
        clue: 'Type the city, not the country.',
        scope: 'Capitals of European countries in the 197-country list. The globe marks that country.',
        kind: 'capital',
        pick: (country) => country.continent === 'Europe' && country.capital != null,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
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
        id: 'french',
        prompt: 'Name a country where French is an official language.',
        clue: 'French has to be listed as an official language.',
        scope: 'Official languages stored for each country. A widely spoken language that is not official does not count.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'French'),
        fact: (country) => `French is an official language of ${country.name}.`,
      },
      {
        id: 'letters-jkv',
        prompt: 'Name a country whose English name contains J, K, or V.',
        clue: 'Look at the English country name.',
        scope: 'The common English name, not the official name or a translation.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'jkv'),
        fact: (country) => `${country.name} contains J, K, or V in its English name.`,
      },
      {
        id: 'borders-germany',
        prompt: 'Name a country that shares a land border with Germany.',
        clue: 'A neighbor on land. Sea borders do not count.',
        scope: 'Countries whose recorded land borders include Germany. Germany itself does not.',
        kind: 'country',
        pick: (country) => borders(country, 'DEU'),
        fact: (country) => `${country.name} shares a land border with Germany.`,
      },
      {
        id: 'oceania',
        prompt: 'Name a country in Oceania.',
        clue: 'The Pacific and Australasian countries in the list.',
        scope: 'Countries classified as Oceania. Islands that are not separate countries do not count.',
        kind: 'country',
        pick: (country) => country.continent === 'Oceania',
        fact: (country) => `${country.name} is a country in Oceania.`,
      },
    ],
  },
  {
    title: 'Capital letters',
    legs: [
      {
        id: 'europe',
        prompt: 'Name a country in Europe.',
        clue: 'Any European country in the list.',
        scope: 'Countries classified as Europe.',
        kind: 'country',
        pick: (country) => country.continent === 'Europe',
        fact: (country) => `${country.name} is a country in Europe.`,
      },
      {
        id: 'asia-capital',
        prompt: 'Name an Asian capital.',
        clue: 'Type the city.',
        scope: 'Capitals of Asian countries in the list.',
        kind: 'capital',
        pick: (country) => country.continent === 'Asia' && country.capital != null,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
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
      {
        id: 'borders-brazil',
        prompt: 'Name a country that shares a land border with Brazil.',
        clue: 'A land neighbor of Brazil.',
        scope: 'Countries whose recorded land borders include Brazil.',
        kind: 'country',
        pick: (country) => borders(country, 'BRA'),
        fact: (country) => `${country.name} shares a land border with Brazil.`,
      },
      {
        id: 'letter-y',
        prompt: 'Name a country whose English name contains Y.',
        clue: 'Look at the common English name.',
        scope: 'The common English name only.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'y'),
        fact: (country) => `${country.name} contains Y in its English name.`,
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
        id: 'north-america',
        prompt: 'Name a country in North America.',
        clue: 'Includes Central America and the Caribbean.',
        scope: 'Countries classified as North America in this list.',
        kind: 'country',
        pick: (country) => country.continent === 'North America',
        fact: (country) => `${country.name} is a country in North America.`,
      },
    ],
  },
  {
    title: 'Border country',
    legs: [
      {
        id: 'south-america-2',
        prompt: 'Name a country in South America.',
        clue: 'The continent, not a territory.',
        scope: 'Countries classified as South America.',
        kind: 'country',
        pick: (country) => country.continent === 'South America',
        fact: (country) => `${country.name} is a country in South America.`,
      },
      {
        id: 'na-capital',
        prompt: 'Name a North American capital.',
        clue: 'Type the city. Central America and the Caribbean count.',
        scope: 'Capitals of countries classified as North America.',
        kind: 'capital',
        pick: (country) => country.continent === 'North America' && country.capital != null,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'portuguese',
        prompt: 'Name a country where Portuguese is an official language.',
        clue: 'Portuguese has to be official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'Portuguese'),
        fact: (country) => `Portuguese is an official language of ${country.name}.`,
      },
      {
        id: 'borders-russia',
        prompt: 'Name a country that shares a land border with Russia.',
        clue: 'A land neighbor of Russia.',
        scope: 'Countries whose recorded land borders include Russia.',
        kind: 'country',
        pick: (country) => borders(country, 'RUS'),
        fact: (country) => `${country.name} shares a land border with Russia.`,
      },
      {
        id: 'letter-x',
        prompt: 'Name a country whose English name contains X.',
        clue: 'Very few English country names use X.',
        scope: 'The common English name only.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'x'),
        fact: (country) => `${country.name} contains X in its English name.`,
      },
      {
        id: 'landlocked-europe',
        prompt: 'Name a landlocked country in Europe.',
        clue: 'European, and no ocean coast.',
        scope: 'European countries marked landlocked.',
        kind: 'country',
        pick: (country) => country.continent === 'Europe' && country.landlocked,
        fact: (country) => `${country.name} is a landlocked country in Europe.`,
      },
      {
        id: 'oceania-capital',
        prompt: 'Name a capital in Oceania.',
        clue: 'Type the city.',
        scope: 'Capitals of countries classified as Oceania.',
        kind: 'capital',
        pick: (country) => country.continent === 'Oceania' && country.capital != null,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
    ],
  },
  {
    title: 'Smaller places',
    legs: [
      {
        id: 'north-america-2',
        prompt: 'Name a country in North America.',
        clue: 'Central America and the Caribbean count.',
        scope: 'Countries classified as North America.',
        kind: 'country',
        pick: (country) => country.continent === 'North America',
        fact: (country) => `${country.name} is a country in North America.`,
      },
      {
        id: 'sa-capital',
        prompt: 'Name a South American capital.',
        clue: 'Type the city.',
        scope: 'Capitals of South American countries.',
        kind: 'capital',
        pick: (country) => country.continent === 'South America' && country.capital != null,
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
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
      {
        id: 'borders-india',
        prompt: 'Name a country that shares a land border with India.',
        clue: 'A land neighbor of India.',
        scope: 'Countries whose recorded land borders include India.',
        kind: 'country',
        pick: (country) => borders(country, 'IND'),
        fact: (country) => `${country.name} shares a land border with India.`,
      },
      {
        id: 'letter-q',
        prompt: 'Name a country whose English name contains Q.',
        clue: 'Q is uncommon in English country names.',
        scope: 'The common English name only.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'q'),
        fact: (country) => `${country.name} contains Q in its English name.`,
      },
      {
        id: 'under-10m',
        prompt: 'Name a country with a population under 10 million.',
        clue: 'Recorded population, not a current estimate you have to recall.',
        scope: 'World Bank population under 10,000,000. Countries missing from that series are not accepted here.',
        kind: 'country',
        pick: (country) => country.population != null && country.population < 10_000_000,
        fact: populationFact,
      },
      {
        id: 'africa-2',
        prompt: 'Name a country in Africa.',
        clue: 'Any African country in the list.',
        scope: 'Countries classified as Africa.',
        kind: 'country',
        pick: (country) => country.continent === 'Africa',
        fact: (country) => `${country.name} is a country in Africa.`,
      },
    ],
  },
  {
    title: 'Official tongues',
    legs: [
      {
        id: 'oceania-2',
        prompt: 'Name a country in Oceania.',
        clue: 'Pacific and Australasian countries.',
        scope: 'Countries classified as Oceania.',
        kind: 'country',
        pick: (country) => country.continent === 'Oceania',
        fact: (country) => `${country.name} is a country in Oceania.`,
      },
      {
        id: 'landlocked-capital',
        prompt: 'Name the capital of a landlocked country.',
        clue: 'Type the city. The country has no ocean coast.',
        scope: 'Capitals of countries marked landlocked.',
        kind: 'capital',
        pick: (country) => country.landlocked && country.capital != null,
        fact: (country) => `${country.capital} is the capital of landlocked ${country.name}.`,
      },
      {
        id: 'german',
        prompt: 'Name a country where German is an official language.',
        clue: 'German has to be official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'German'),
        fact: (country) => `German is an official language of ${country.name}.`,
      },
      {
        id: 'borders-france',
        prompt: 'Name a country that shares a land border with France.',
        clue: 'A land neighbor of France.',
        scope: 'Countries whose recorded land borders include France. Overseas borders follow that same list.',
        kind: 'country',
        pick: (country) => borders(country, 'FRA'),
        fact: (country) => `${country.name} shares a land border with France.`,
      },
      {
        id: 'letter-w',
        prompt: 'Name a country whose English name contains W.',
        clue: 'The common English name.',
        scope: 'The common English name only.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'w'),
        fact: (country) => `${country.name} contains W in its English name.`,
      },
      {
        id: 'asia-over-20',
        prompt: 'Name an Asian country with a population over 20 million.',
        clue: 'Asia, and a large recorded population.',
        scope: 'Asian countries with a World Bank population over 20,000,000.',
        kind: 'country',
        pick: (country) => country.continent === 'Asia' && country.population != null && country.population > 20_000_000,
        fact: populationFact,
      },
      {
        id: 'europe-2',
        prompt: 'Name a country in Europe.',
        clue: 'Any European country in the list.',
        scope: 'Countries classified as Europe.',
        kind: 'country',
        pick: (country) => country.continent === 'Europe',
        fact: (country) => `${country.name} is a country in Europe.`,
      },
    ],
  },
  {
    title: 'Inland',
    legs: [
      {
        id: 'landlocked-africa',
        prompt: 'Name a landlocked country in Africa.',
        clue: 'African, and no ocean coast.',
        scope: 'African countries marked landlocked.',
        kind: 'country',
        pick: (country) => country.continent === 'Africa' && country.landlocked,
        fact: (country) => `${country.name} is a landlocked country in Africa.`,
      },
      {
        id: 'china-neighbor-capital',
        prompt: 'Name the capital of a country that borders China.',
        clue: 'Type the city of a land neighbor.',
        scope: 'Capitals of countries whose recorded land borders include China.',
        kind: 'capital',
        pick: (country) => borders(country, 'CHN') && country.capital != null,
        fact: (country) => `${country.capital} is the capital of ${country.name}, which borders China.`,
      },
      {
        id: 'dutch',
        prompt: 'Name a country where Dutch is an official language.',
        clue: 'Dutch has to be official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'Dutch'),
        fact: (country) => `Dutch is an official language of ${country.name}.`,
      },
      {
        id: 'letter-b',
        prompt: 'Name a country whose English name contains B.',
        clue: 'The common English name.',
        scope: 'The common English name only.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'b'),
        fact: (country) => `${country.name} contains B in its English name.`,
      },
      {
        id: 'borders-usa',
        prompt: 'Name a country that shares a land border with the United States.',
        clue: 'Only land neighbors.',
        scope: 'Countries whose recorded land borders include the United States.',
        kind: 'country',
        pick: (country) => borders(country, 'USA'),
        fact: (country) => `${country.name} shares a land border with the United States.`,
      },
      {
        id: 'french-africa',
        prompt: 'Name an African country where French is an official language.',
        clue: 'Both conditions have to hold.',
        scope: 'African countries that list French as an official language.',
        kind: 'country',
        pick: (country) => country.continent === 'Africa' && hasLanguage(country, 'French'),
        fact: (country) => `French is an official language of ${country.name}.`,
      },
      {
        id: 'letter-c-europe',
        prompt: 'Name a European country whose English name contains C.',
        clue: 'Europe, and the letter C.',
        scope: 'European countries whose common English name contains C.',
        kind: 'country',
        pick: (country) => country.continent === 'Europe' && hasLetter(country, 'c'),
        fact: (country) => `${country.name} is a European country whose English name contains C.`,
      },
    ],
  },
  {
    title: 'Wide names',
    legs: [
      {
        id: 'spanish-sa',
        prompt: 'Name a South American country where Spanish is an official language.',
        clue: 'South America, and Spanish is official.',
        scope: 'South American countries that list Spanish as an official language.',
        kind: 'country',
        pick: (country) => country.continent === 'South America' && hasLanguage(country, 'Spanish'),
        fact: (country) => `Spanish is an official language of ${country.name}.`,
      },
      {
        id: 'capital-letter-a',
        prompt: 'Name a capital whose English name contains A.',
        clue: 'Type the city. The letter is in the capital’s name.',
        scope: 'Capitals whose common English spelling contains A.',
        kind: 'capital',
        pick: (country) => country.capital != null && country.capital.toLowerCase().includes('a'),
        fact: (country) => `${country.capital} is the capital of ${country.name}.`,
      },
      {
        id: 'russian',
        prompt: 'Name a country where Russian is an official language.',
        clue: 'Russian has to be official.',
        scope: 'Official languages stored for each country.',
        kind: 'country',
        pick: (country) => hasLanguage(country, 'Russian'),
        fact: (country) => `Russian is an official language of ${country.name}.`,
      },
      {
        id: 'landlocked-asia',
        prompt: 'Name a landlocked country in Asia.',
        clue: 'Asian, and no ocean coast.',
        scope: 'Asian countries marked landlocked.',
        kind: 'country',
        pick: (country) => country.continent === 'Asia' && country.landlocked,
        fact: (country) => `${country.name} is a landlocked country in Asia.`,
      },
      {
        id: 'letter-o',
        prompt: 'Name a country whose English name contains O.',
        clue: 'The common English name.',
        scope: 'The common English name only.',
        kind: 'country',
        pick: (country) => hasLetter(country, 'o'),
        fact: (country) => `${country.name} contains O in its English name.`,
      },
      {
        id: 'english-asia',
        prompt: 'Name an Asian country where English is an official language.',
        clue: 'Both conditions have to hold.',
        scope: 'Asian countries that list English as an official language.',
        kind: 'country',
        pick: (country) => country.continent === 'Asia' && hasLanguage(country, 'English'),
        fact: (country) => `English is an official language of ${country.name}.`,
      },
      {
        id: 'europe-under-5',
        prompt: 'Name a European country with a population under 5 million.',
        clue: 'Europe, and a smaller recorded population.',
        scope: 'European countries with a World Bank population under 5,000,000.',
        kind: 'country',
        pick: (country) =>
          country.continent === 'Europe' && country.population != null && country.population < 5_000_000,
        fact: populationFact,
      },
    ],
  },
]

export const CHAPTERS: readonly Chapter[] = CHAPTER_RECIPES.map((chapter, index) => ({
  id: `chapter-${index + 1}`,
  number: index + 1,
  title: chapter.title,
  legs: chapter.legs.map(buildLeg),
}))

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

export function dailyChapter(now = new Date()) {
  const elapsed = dayNumber(easternDate(now)) - dayNumber(FIRST_UNLOCK)
  if (elapsed <= 0) return CHAPTERS[0]
  return CHAPTERS[elapsed % CHAPTERS.length]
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
