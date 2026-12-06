import { COUNTRIES, type Country } from '../data/countries.ts'
import { rarityByIndex, type RarityLevel } from './scoring.ts'

export type QuestionTemplate = {
  id: string
  prompt: string
  accepts: (country: Country) => boolean
}

const french = (country: Country) => country.languages.some((language) => language.toLowerCase() === 'french')
const spanish = (country: Country) => country.languages.some((language) => language.toLowerCase() === 'spanish')
const arabic = (country: Country) => country.languages.some((language) => language.toLowerCase() === 'arabic')
const letter = (character: string) => (country: Country) => country.name.toLowerCase().includes(character)

export const QUESTION_BANK: readonly QuestionTemplate[] = [
  { id: 'letter-b', prompt: 'Name a country that contains the letter B.', accepts: letter('b') },
  {
    id: 'population-under-million',
    prompt: 'Name a country with a population under one million.',
    accepts: (country) => country.population !== null && country.population < 1_000_000,
  },
  { id: 'french', prompt: 'Name a country where French is an official language.', accepts: french },
  {
    id: 'south-america',
    prompt: 'Name a country in South America.',
    accepts: (country) => country.continent === 'South America',
  },
  { id: 'landlocked', prompt: 'Name a landlocked country.', accepts: (country) => country.landlocked },
  { id: 'letter-z', prompt: 'Name a country that contains the letter Z.', accepts: letter('z') },
  { id: 'spanish', prompt: 'Name a country where Spanish is an official language.', accepts: spanish },
  { id: 'africa', prompt: 'Name a country in Africa.', accepts: (country) => country.continent === 'Africa' },
  { id: 'europe', prompt: 'Name a country in Europe.', accepts: (country) => country.continent === 'Europe' },
  { id: 'asia', prompt: 'Name a country in Asia.', accepts: (country) => country.continent === 'Asia' },
  {
    id: 'population-over-50',
    prompt: 'Name a country with a population over 50 million.',
    accepts: (country) => country.population !== null && country.population > 50_000_000,
  },
  { id: 'arabic', prompt: 'Name a country where Arabic is an official language.', accepts: arabic },
  {
    id: 'oceania',
    prompt: 'Name a country in Oceania.',
    accepts: (country) => country.continent === 'Oceania',
  },
  {
    id: 'north-america',
    prompt: 'Name a country in North America.',
    accepts: (country) => country.continent === 'North America',
  },
]

const ANSWERS = new Map(QUESTION_BANK.map((question) => [question.id, COUNTRIES.filter(question.accepts)]))

export function answersFor(questionId: string) {
  return ANSWERS.get(questionId) ?? []
}

/**
 * Provisional rarity until real submission counts exist.
 * Among the valid answers, a smaller recorded population is treated as rarer.
 * This is not a player statistic.
 */
export function provisionalRarity(questionId: string, countryId: string): RarityLevel {
  const answers = answersFor(questionId).slice().sort((left, right) => {
    const leftPop = left.population ?? Number.MAX_SAFE_INTEGER
    const rightPop = right.population ?? Number.MAX_SAFE_INTEGER
    return leftPop - rightPop || left.id.localeCompare(right.id)
  })
  const rank = answers.findIndex((country) => country.id === countryId)
  if (rank < 0 || answers.length < 2) return rarityByIndex(0)
  const fromCommon = Math.round((rank / (answers.length - 1)) * 4)
  return rarityByIndex(4 - fromCommon)
}

export function rarestAnswer(questionId: string) {
  const answers = answersFor(questionId).slice().sort((left, right) => {
    const leftPop = left.population ?? Number.MAX_SAFE_INTEGER
    const rightPop = right.population ?? Number.MAX_SAFE_INTEGER
    return leftPop - rightPop || left.id.localeCompare(right.id)
  })
  return answers[0] ?? null
}

function hashDate(date: string) {
  let hash = 2166136261
  for (const character of date) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  return hash >>> 0
}

function mulberry32(seed: number) {
  let value = seed
  return () => {
    value = (value + 0x6d2b79f5) | 0
    let mixed = Math.imul(value ^ (value >>> 15), 1 | value)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

export function questionsForDate(date: string) {
  const random = mulberry32(hashDate(date))
  const bag = [...QUESTION_BANK]
  for (let index = bag.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    const current = bag[index]
    bag[index] = bag[swap]
    bag[swap] = current
  }
  return bag.slice(0, 6)
}

export function utcDate(now = new Date()) {
  return now.toISOString().slice(0, 10)
}

export const QUESTION_SECONDS = 30
export const QUESTION_COUNT = 6
