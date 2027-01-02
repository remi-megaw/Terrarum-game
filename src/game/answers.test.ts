import { describe, expect, it } from 'vitest'
import { COUNTRIES, COUNTRY_COUNT } from '../data/countries.ts'
import { countryEntries, matchTable, normalizeAnswer } from './answers.ts'
import { archiveCalendar, CHAPTERS, dailyChapter, isUnlocked, previousDays, unlockedChapterCount } from './expeditions.ts'
import { PERFECT_CHAPTER, RARITY_LEVELS, distanceKilometers } from './scoring.ts'

const COUNTRY_TABLE = countryEntries()

describe('country database', () => {
  it('contains the 197-country set', () => {
    expect(COUNTRY_COUNT).toBe(197)
    expect(new Set(COUNTRIES.map((country) => country.id)).size).toBe(197)
    expect(COUNTRIES.some((country) => country.id === 'PSE')).toBe(true)
    expect(COUNTRIES.some((country) => country.id === 'VAT')).toBe(true)
    expect(COUNTRIES.some((country) => country.id === 'TWN')).toBe(true)
    expect(COUNTRIES.some((country) => country.id === 'UNK')).toBe(true)
  })

  it('recognizes every common name exactly', () => {
    for (const country of COUNTRIES) {
      if (country.id === 'COG') continue
      const match = matchTable(country.name, COUNTRY_TABLE)
      expect(match.ok && match.id).toBe(country.id)
      if (match.ok) expect(match.corrected).toBe(false)
    }
    expect(matchTable('Congo-Brazzaville', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'COG' })
    expect(matchTable('Republic of the Congo', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'COG' })
  })
})

describe('answer matching', () => {
  it('normalizes case, accents, punctuation, and a leading the', () => {
    expect(normalizeAnswer("  Côte d'Ivoire!! ")).toBe('cote d ivoire')
    expect(normalizeAnswer('The Gambia')).toBe('gambia')
    const ivory = matchTable("cote d'ivoire", COUNTRY_TABLE)
    expect(ivory.ok && ivory.id).toBe('CIV')
    const gambia = matchTable('the gambia', COUNTRY_TABLE)
    expect(gambia.ok && gambia.id).toBe('GMB')
  })

  it('accepts aliases and rejects ambiguous names', () => {
    expect(matchTable('USA', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'USA', corrected: false })
    expect(matchTable('UK', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'GBR', corrected: false })
    expect(matchTable('Congo', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'COD', corrected: false })
    expect(matchTable('the Congo', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'COD' })
    const vowels = dailyChapter(new Date('2026-12-14T17:00:00-05:00')).legs.find((leg) => leg.id === 'two-vowels')
    expect(vowels).toBeTruthy()
    if (vowels) {
      expect(matchTable('Congo', vowels.answers)).toMatchObject({ ok: true, id: 'COD' })
      expect(matchTable('Republic of the Congo', vowels.answers)).toMatchObject({ ok: true, id: 'COG' })
    }
    expect(matchTable('Korea', COUNTRY_TABLE)).toMatchObject({ ok: false, reason: 'ambiguous' })
    expect(matchTable('DR Congo', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'COD', corrected: false })
  })

  it('expands st to saint and marks the answer corrected', () => {
    expect(matchTable('st lucia', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'LCA', corrected: true })
    expect(matchTable('St. Lucia', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'LCA', corrected: true })
    expect(matchTable('Saint Lucia', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'LCA', corrected: false })
    expect(matchTable('st kitts and nevis', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'KNA', corrected: true })
    expect(matchTable('st vincent and the grenadines', COUNTRY_TABLE)).toMatchObject({
      ok: true,
      id: 'VCT',
      corrected: true,
    })
  })

  it('accepts one clear slip on a long name and leaves short names exact', () => {
    expect(matchTable('Ireland', COUNTRY_TABLE.filter((entry) => entry.id === 'ISL'))).toEqual({
      ok: false,
      reason: 'unknown',
    })
    expect(matchTable('Icelnad', COUNTRY_TABLE.filter((entry) => entry.id === 'ISL'))).toMatchObject({
      ok: true,
      id: 'ISL',
      corrected: true,
    })
    expect(matchTable('Frnace', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'FRA', corrected: true })
    expect(matchTable('Germny', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'DEU', corrected: true })
    expect(matchTable('Mali', COUNTRY_TABLE)).toMatchObject({ ok: true, id: 'MLI', corrected: false })
    expect(matchTable('Maly', COUNTRY_TABLE).ok).toBe(false)
    expect(matchTable('zzzzland', COUNTRY_TABLE).ok).toBe(false)
  })

  it('does not retarget a spelled country just because another answer fits', () => {
    const africa = CHAPTERS.flatMap((chapter) => chapter.legs).find((leg) => leg.id === 'mainland-africa')
    expect(africa).toBeTruthy()
    if (!africa) return
    const mali = matchTable('Mali', africa.answers)
    const brazil = matchTable('Brazil', africa.answers)
    expect(mali).toMatchObject({ ok: true, id: 'MLI' })
    expect(brazil.ok).toBe(false)
  })
})

describe('expeditions', () => {
  it('gives every leg several sourced answers and a 700-point ceiling', () => {
    expect(PERFECT_CHAPTER).toBe(700)
    expect(RARITY_LEVELS.map((level) => level.points)).toEqual([10, 30, 60, 85, 100])
    expect(RARITY_LEVELS.map((level) => distanceKilometers(level.points))).toEqual([500, 1500, 3000, 4250, 5000])
    for (const chapter of CHAPTERS) {
      expect(chapter.legs).toHaveLength(7)
      for (const leg of chapter.legs) {
        const minimum = leg.id === 'flag-no-rwb' ? 1 : leg.id === 'jurassic-filmed' || leg.id === 'coral-triangle' || leg.id === 'rupee-currency' ? 6 : leg.id === 'borders-germany' || leg.id === 'wild-reindeer' || leg.id === 'legoland-park' ? 9 : 10
        expect(leg.answers.length).toBeGreaterThanOrEqual(minimum)
        expect(leg.answers.some((answer) => answer.id === leg.exampleId)).toBe(true)
        const terrarum = leg.answers.filter((answer) => answer.tier === 4)
        expect(terrarum.length).toBeGreaterThan(0)
        for (const answer of terrarum) {
          const country = COUNTRIES.find((item) => item.id === answer.countryId)
          expect(country).toBeTruthy()
          if (!country) continue
          const aboutCapital = leg.prompt.toLowerCase().includes('capital')
          if (aboutCapital && country.capital) {
            expect(answer.note).toContain(country.capital)
            expect(answer.note.toLowerCase()).toContain('capital')
          } else {
            expect(answer.note.toLowerCase()).not.toContain('capital of')
          }
          expect(answer.note.length).toBeGreaterThan(30)
        }
        for (const answer of leg.answers) {
          expect(answer.points).toBe(RARITY_LEVELS[answer.tier].points)
          expect(COUNTRIES.some((country) => country.id === answer.countryId)).toBe(true)
        }
      }
    }
  })

  it('reserves terrarum and odyssey for the rarest answers in each prompt', () => {
    for (const chapter of CHAPTERS) {
      for (const leg of chapter.legs) {
        const count = leg.answers.length
        const terrarum = leg.answers.filter((answer) => answer.tier === 4).length
        const odyssey = leg.answers.filter((answer) => answer.tier === 3).length
        const terrarumCount = count >= 85 ? 2 : 1
        const odysseyWanted = count >= 45 ? 6 : count >= 30 ? 4 : count >= 16 ? 3 : count >= 8 ? 2 : 1
        expect(terrarum).toBe(terrarumCount)
        const placedByHand = new Set([
          'atlantic',
          'flag-words',
          'dollar-currency',
          'monarchy',
          'flag-no-white',
          'conflict',
          'football',
          'wonders',
          'flag-over-three',
          'winter-gold',
          'flag-vertical',
          'middle-east',
          'capital-island',
          'peak-5000',
          'leopard',
          'glaciers',
          'taco-bell',
          'flag-exactly-two',
          'bond-filmed',
          'nobel-peace',
          'air-quality-50',
          'pink-lake',
          'ottoman',
          'un-founding',
          'communist',
          'coral-reef',
          'miss-universe',
          'star-wars',
          'heritage-danger',
          'no-river',
          'no-letter-u',
          'flag-sun-moon',
          'eurovision-host',
          'native-monkey',
          'drinking-age',
          'indian-ocean',
          'building-300',
          'wild-elephant',
          'borders-germany',
          'three-syllables',
          'nolan-filmed',
          'roman-empire',
          'coast-5000',
          'no-military',
          'portuguese-colony',
          'flag-plant',
          'more-vowels',
          'wild-cobra',
          'michelin-restaurant',
          'rainforest',
          'flag-coat-of-arms',
          'ten-letters',
          'tropic-capricorn',
          'nba-player',
          'high-speed-rail',
          'capital-m',
          'letter-d',
          'wild-rhino',
          'ufc-host',
          'ikea-store',
          'citizen-space',
          'natural-geyser',
          'eurovision-winner',
          'flag-black',
          'mi-filmed',
          'nuclear-power',
          'grows-beets',
          'flag-triangle',
          'mlb-player',
          'wild-flamingo',
          'pacific',
          'wild-reindeer',
          'f1-host',
          'grows-cranberries',
          'metro-system',
          'produces-nutmeg',
          'christmas-summer',
          'capital-not-largest',
          'wild-tiger',
          'olympic-host',
          'produces-olive-oil',
          'grows-coffee',
          'fast-filmed',
          'portuguese-official',
          'marvel-filmed',
          'oscar-international',
          'wimbledon-singles',
          'unesco-dish',
          'starts-c',
          'rugby-world-cup',
          'chess-grandmaster',
          'jurassic-filmed',
          'palme-dor',
          'davis-cup',
          'wild-gorilla',
          'starts-m',
          'rome-settlement',
          'islands-1000',
          'royal-palace',
          'tour-de-france',
          'three-hemispheres',
          'winter-olympics-host',
          'starts-b',
          'roman-amphitheater',
          'ancient-pyramid',
          'danube',
          'capital-p',
          'g20-2025',
          'megadiverse',
          'flag-five-stars',
          'wild-jaguar',
          'coral-triangle',
          'rupee-currency',
          'salt-flat',
          'grows-dragon-fruit',
          'ice-cave',
          'wild-ostrich',
          'indiana-jones-filmed',
          'medieval-castle',
          'has-fjord',
          'flag-one-star',
          'oscar-best-picture-filmed',
          'has-baobab',
          'legoland-park',
          'worlds-fair-host',
          'grammy-winner',
          'fifa-world-cup-host',
          'cricket-world-cup-host',
          'grows-cocoa',
          'produces-tea',
          'nobel-literature',
          'hard-rock-cafe',
          'volcano-since-2000',
        ])
        if (!placedByHand.has(leg.id)) {
          expect(odyssey).toBe(Math.max(0, Math.min(count - terrarumCount - 1, odysseyWanted)))
        }
        expect(chapter.title).not.toBe('Long coast')
        if (leg.id === 'letter-b') {
          const central = leg.answers.find((answer) => answer.id === 'CAF')
          expect(central?.tier).toBeGreaterThanOrEqual(3)
        }
      }
      const terrarumIds = chapter.legs.flatMap((leg) =>
        leg.answers.filter((answer) => answer.tier === 4).map((answer) => answer.countryId),
      )
      expect(new Set(terrarumIds).size).toBe(terrarumIds.length)
    }
  })

  it('mentions territories in prompt hints and does not name a country', () => {
    for (const chapter of CHAPTERS) {
      for (const leg of chapter.legs) {
        if (!leg.aside) continue
        if (leg.id === 'conflict') {
          expect(leg.aside).toBe("The conflict has to be inside the country's borders.")
        } else if (leg.aside === 'Territories do not count.') {
          expect(leg.aside).toBe('Territories do not count.')
        }
        expect(leg.aside).not.toMatch(/Timor-Leste|Belize|Madagascar|Gambia|Bahamas/)
      }
    }
    const southeast = CHAPTERS.flatMap((chapter) => chapter.legs).find((leg) => leg.id === 'southeast-asia')
    expect(southeast?.aside).toBe('Territories do not count.')
    expect(southeast?.scope).not.toContain('Timor-Leste')
  })

  it('counts The Gambia as a two-word country', () => {
    const leg = CHAPTERS.flatMap((chapter) => chapter.legs).find((item) => item.id === 'two-words')
    const gambia = leg?.answers.find((answer) => answer.id === 'GMB')
    expect(gambia?.label).toBe('The Gambia')
    expect(matchTable('The Gambia', leg?.answers ?? [])).toEqual({ ok: true, id: 'GMB', corrected: false })
    expect(matchTable('Gambia', leg?.answers ?? []).ok).toBe(true)
  })

  it('keeps the same seven prompts until midnight Eastern', () => {
    const lateEvening = dailyChapter(new Date('2026-12-06T04:30:00Z'))
    const justBefore = dailyChapter(new Date('2026-12-06T04:59:00Z'))
    const midnight = dailyChapter(new Date('2026-12-06T05:00:00Z'))
    const afternoon = dailyChapter(new Date('2026-12-06T17:00:00Z'))
    expect(lateEvening.id).toBe(justBefore.id)
    expect(midnight.id).toBe(afternoon.id)
    expect(midnight.id).not.toBe(lateEvening.id)
    expect(lateEvening.legs).toHaveLength(7)
  })

  it('builds a month calendar with playable days through today', () => {
    const [month] = archiveCalendar('2026-12-09')
    expect(month.label).toBe('December 2026')
    expect(month.cells.slice(0, 2)).toEqual([null, null])
    const byDate = new Map(month.cells.filter((cell) => cell).map((cell) => [cell!.date, cell!]))
    expect(byDate.get('2026-12-01')?.state).toBe('before')
    expect(byDate.get('2026-12-05')).toMatchObject({ state: 'open', chapterId: 'chapter-1' })
    expect(byDate.get('2026-12-08')).toMatchObject({ state: 'open', chapterId: 'chapter-4' })
    expect(byDate.get('2026-12-09')?.state).toBe('today')
    expect(byDate.get('2026-12-10')?.state).toBe('ahead')
    expect(byDate.get('2026-12-10')?.chapterId).toBeNull()
  })

  it('lists earlier days and leaves today out of the archive', () => {
    expect(previousDays('2026-12-05')).toEqual([])
    expect(previousDays('2026-12-09').map((day) => [day.date, day.chapterId, day.title])).toEqual([
      ['2026-12-08', 'chapter-4', 'Scale'],
      ['2026-12-07', 'chapter-3', 'Farther out'],
      ['2026-12-06', 'chapter-2', 'Close reading'],
      ['2026-12-05', 'chapter-1', 'Island roads'],
    ])
  })

  it('does not repeat an earlier prompt on tomorrow’s journey', () => {
    const seen = new Set(CHAPTERS.slice(0, 5).flatMap((chapter) => chapter.legs.map((leg) => leg.id)))
    const tomorrow = dailyChapter(new Date('2026-12-10T17:00:00-05:00'))
    expect(tomorrow.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country in Europe.',
      'Name a country with a population over 10 million.',
      'Name a country that borders Russia.',
      'Name a country with exactly two official languages.',
      'Name a country that contains the letter Y.',
      'Name a country whose capital contains exactly four letters.',
      'Name a country that uses the euro.',
    ])
    expect(tomorrow.legs.every((leg) => !seen.has(leg.id))).toBe(true)
    const terrarumIds = tomorrow.legs.flatMap((leg) =>
      leg.answers.filter((answer) => answer.tier === 4).map((answer) => answer.countryId),
    )
    expect(new Set(terrarumIds).size).toBe(terrarumIds.length)
  })

  it('pins the December 11 journey', () => {
    const day = dailyChapter(new Date('2026-12-11T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country in Asia.',
      'Name a country with a sea coast.',
      'Name a country that starts and ends with the same letter.',
      'Name a country with an animal on its flag.',
      'Name a country that was part of the Mongol Empire.',
      'Name a country that contains the letter R.',
      'Name a country in the Northern Hemisphere.',
    ])
    expect(day.legs.map((leg) => leg.aside)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ])
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([
      ['MDV'],
      ['FSM', 'MCO'],
      ['ATG'],
      ['DMA'],
      ['ARM'],
      ['NRU', 'SMR'],
      ['KIR', 'VAT'],
    ])
    const monaco = day.legs[1].answers.find((answer) => answer.countryId === 'MCO')
    expect(monaco?.note).toContain('shortest coastline')
  })

  it('pins the December 12 journey', () => {
    const day = dailyChapter(new Date('2026-12-12T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that drives on the left side of the road.',
      'Name a country that has won a gold medal in the summer olympics',
      'Name a country where Spanish is an official language.',
      'Name a country with more than one time zone.',
      'Name a country that has changed its name since 1950.',
      'Name a country whose capital ends in A.',
      'Name a country that uses a currency called the franc.',
    ])
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['KNA'], ['GRD', 'LCA'], ['BLZ'], ['MNG'], ['BEN'], ['SYC'], ['LIE']])
    const grenada = day.legs[1].answers.find((answer) => answer.countryId === 'GRD')
    const lucia = day.legs[1].answers.find((answer) => answer.countryId === 'LCA')
    expect(grenada?.note).toContain('Kirani James')
    expect(lucia?.note).toContain('Julien Alfred')
  })

  it('builds the December 13 journey with the requested rarities', () => {
    const day = dailyChapter(new Date('2026-12-13T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that borders the Atlantic Ocean.',
      'Name a country that has words on its flag.',
      'Name a country that uses the dollar currency.',
      "Name a country that's exactly 5 letters long.",
      'Name a country that is a monarchy.',
      "Name a country that doesn't contain the color white on its flag.",
      'Name a country that is currently in an ongoing conflict.',
    ])
    expect(day.legs[6].aside).toBe("The conflict has to be inside the country's borders.")
    const rarity = (legIndex: number, countryId: string) =>
      day.legs[legIndex].answers.find((answer) => answer.countryId === countryId)?.rarityName
    expect(rarity(0, 'SLE')).toBe('TERRARUM')
    expect(rarity(0, 'KNA')).toBe('ODYSSEY')
    expect(rarity(0, 'MRT')).toBe('TRAILBLAZER')
    expect(rarity(1, 'MLT')).toBe('TERRARUM')
    expect(rarity(1, 'SMR')).toBe('ODYSSEY')
    expect(rarity(2, 'NAM')).toBe('ODYSSEY')
    expect(rarity(2, 'FSM')).toBeTruthy()
    expect(rarity(3, 'TON')).toBe('TERRARUM')
    expect(rarity(3, 'NRU')).toBe('ODYSSEY')
    expect(rarity(4, 'VAT')).toBe('EXPLORER')
    expect(rarity(4, 'BHR')).toBe('TRAILBLAZER')
    expect(rarity(4, 'BRN')).toBe('TRAILBLAZER')
    expect(rarity(4, 'AND')).toBe('TERRARUM')
    expect(rarity(5, 'PLW')).toBe('ODYSSEY')
    expect(rarity(5, 'ERI')).toBe('TERRARUM')
    expect(rarity(6, 'BFA')).toBe('TERRARUM')
    expect(rarity(6, 'CAF')).toBe('ODYSSEY')
    expect(rarity(6, 'ISR')).toBe('TOURIST')
    expect(rarity(6, 'PSE')).toBe('TOURIST')
    const conflict = day.legs[6].answers
    expect(conflict.map((answer) => answer.countryId).sort()).toEqual(
      [
        'AFG', 'BFA', 'CAF', 'COD', 'COL', 'ETH', 'HTI', 'IRN', 'IRQ', 'ISR', 'LBN', 'LBY', 'MLI',
        'MMR', 'MOZ', 'NER', 'NGA', 'PAK', 'PSE', 'RUS', 'SDN', 'SOM', 'SSD', 'SYR', 'UKR', 'YEM',
      ].sort(),
    )
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'TUV')?.note).toBe(
      'Tuvalu uses the Australian dollar.',
    )
  })

  it('builds the December 14 journey', () => {
    const day = dailyChapter(new Date('2026-12-14T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country ranked in the top 50 of the Global Peace Index.',
      'Name a country that has exactly 2 vowels (y does not count as a vowel).',
      'Name a country who has an active volcano.',
      'Name a country whose most popular sport is football (soccer).',
      'Name a country that has been home to one of the Seven Wonders of the Ancient or Modern World.',
      'Name a country that has a coastline on the Mediterranean Sea.',
      'Name a country whose name contains a double letter.',
    ])
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['MNE'], ['BTN'], ['GEO'], ['MUS', 'UNK'], ['IRQ'], ['MLT'], ['MHL']])
  })

  it('builds the December 15 journey', () => {
    const day = dailyChapter(new Date('2026-12-15T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has more than 3 colors on its flag.',
      'Name a country that has won gold in the Winter Olympics.',
      'Name a country that has a desert.',
      'Name a country that has a female leader.',
      'Name a country that gained independence from the Soviet Union.',
      "Name a country that doesn't contain the letter n.",
      'Name a country that is classified as a 3rd world country.',
    ])
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['MUS'], ['UZB'], ['DJI'], ['VAT'], ['EST'], ['TUV'], ['KIR']])
    expect(day.legs[1].answers.some((answer) => answer.countryId === 'BRA')).toBe(true)
    expect(day.legs[1].answers.some((answer) => answer.countryId === 'GEO')).toBe(false)
    expect(day.legs[4].answers.map((answer) => answer.countryId).sort()).toEqual(
      ['ARM', 'AZE', 'BLR', 'EST', 'GEO', 'KAZ', 'KGZ', 'LTU', 'LVA', 'MDA', 'RUS', 'TJK', 'TKM', 'UKR', 'UZB'].sort(),
    )
  })

  it('builds the December 16 journey', () => {
    const day = dailyChapter(new Date('2026-12-16T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country whose flag has vertical stripes.',
      'Name a country in the Middle East.',
      'Name a country that borders two or more oceans.',
      'Name a country that has leopards living in the wild.',
      'Name a country whose capital is on an island.',
      'Name a country that has a mountain range exceeding 5,000 meters in elevation.',
      'Name a country that has won a FIFA World Cup match.',
    ])
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['KAZ'], ['BHR'], ['TLS'], ['GNB'], ['GMB'], ['TJK'], ['SVN']])
    expect(day.legs[2].answers.map((answer) => answer.countryId).sort()).toEqual(
      ['ARG', 'AUS', 'CAN', 'CHL', 'COL', 'CRI', 'EGY', 'GTM', 'HND', 'IDN', 'ISL', 'ISR', 'MEX', 'MYS', 'NIC', 'NOR', 'PAN', 'RUS', 'THA', 'TLS', 'USA', 'ZAF'].sort(),
    )
    expect(day.legs[3].answers.some((answer) => answer.countryId === 'MLI')).toBe(false)
    expect(day.legs[4].answers.some((answer) => answer.countryId === 'GNQ')).toBe(false)
    expect(day.legs[5].answers.some((answer) => answer.countryId === 'IDN')).toBe(false)
    expect(day.legs[6].answers.some((answer) => answer.countryId === 'CPV')).toBe(false)
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'GBR')?.aliases).toContain('England')
  })

  it('builds the December 17 journey from the stated criteria', () => {
    const day = dailyChapter(new Date('2026-12-17T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has wild penguins.',
      'Name a country that has glaciers.',
      'Name a country that has a Taco Bell.',
      'Name a country whose national flag contains exactly two colors.',
      'Name a country where a James Bond movie was filmed.',
      'Name a country that has produced a Nobel Peace Prize winner.',
      'Name a country that ranks among the 50 worst countries for air quality.',
    ])
    const ids = (leg: number) => day.legs[leg].answers.map((answer) => answer.countryId)
    const has = (leg: number, id: string) => ids(leg).includes(id)
    expect(has(0, 'ZAF')).toBe(true)
    expect(has(0, 'NAM')).toBe(true)
    expect(has(0, 'BRA')).toBe(false)
    expect(has(1, 'ISL')).toBe(true)
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'ISL')?.tier).toBe(1)
    expect(has(1, 'DNK')).toBe(true)
    expect(has(1, 'DEU')).toBe(true)
    expect(has(1, 'VEN')).toBe(false)
    expect(has(1, 'SVN')).toBe(false)
    expect(has(2, 'USA')).toBe(true)
    expect(has(2, 'DEU')).toBe(true)
    expect(has(2, 'SGP')).toBe(false)
    expect(has(2, 'ARE')).toBe(false)
    expect(has(3, 'PER')).toBe(true)
    expect(has(3, 'CHN')).toBe(true)
    expect(has(3, 'VAT')).toBe(false)
    expect(has(3, 'MLT')).toBe(false)
    expect(has(3, 'FRA')).toBe(false)
    expect(has(4, 'JAM')).toBe(true)
    expect(has(4, 'AUS')).toBe(false)
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'GBR')?.aliases).toEqual(
      expect.arrayContaining(['England', 'Scotland', 'Wales', 'Northern Ireland', 'Gibraltar']),
    )
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'CHN')?.aliases).toEqual(
      expect.arrayContaining(['Hong Kong', 'Macau']),
    )
    expect(has(5, 'ZAF')).toBe(true)
    expect(has(5, 'VEN')).toBe(true)
    expect(has(5, 'TUN')).toBe(false)
    expect(has(5, 'UKR')).toBe(false)
    expect(has(6, 'PAK')).toBe(true)
    expect(has(6, 'ZMB')).toBe(true)
    expect(has(6, 'MEX')).toBe(true)
    expect(has(6, 'TZA')).toBe(false)
    expect(has(6, 'BDI')).toBe(false)
    expect(ids(6)).toHaveLength(50)
  })

  it('builds the December 18 journey', () => {
    const day = dailyChapter(new Date('2026-12-18T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has a naturally occurring pink lake.',
      'Name a country that was once part of the Ottoman Empire.',
      'Name a country that was a founding member of the United Nations.',
      'Name a country that has had a communist government.',
      'Name a country that has coral reefs.',
      'Name a country that has won Miss Universe.',
      'Name a country where a Star Wars project was filmed.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'AUS')).toBe(true)
    expect(has(0, 'ESP')).toBe(false)
    expect(tier(0, 'ROU')).toBe(4)
    expect(has(1, 'TUR')).toBe(true)
    expect(has(1, 'MAR')).toBe(false)
    expect(tier(1, 'ERI')).toBe(4)
    expect(has(2, 'USA')).toBe(true)
    expect(has(2, 'DEU')).toBe(false)
    expect(has(2, 'SWE')).toBe(false)
    expect(has(2, 'SVK')).toBe(true)
    expect(tier(2, 'LBR')).toBe(4)
    expect(has(3, 'CUB')).toBe(true)
    expect(has(3, 'USA')).toBe(false)
    expect(has(3, 'FIN')).toBe(true)
    expect(tier(3, 'NPL')).toBe(4)
    expect(has(4, 'AUS')).toBe(true)
    expect(has(4, 'CHE')).toBe(false)
    expect(has(4, 'GBR')).toBe(true)
    expect(tier(4, 'JOR')).toBe(4)
    expect(has(5, 'VEN')).toBe(true)
    expect(has(5, 'ITA')).toBe(false)
    expect(has(5, 'RUS')).toBe(true)
    expect(tier(5, 'BWA')).toBe(4)
    expect(has(6, 'TUN')).toBe(true)
    expect(has(6, 'NZL')).toBe(false)
    expect(has(6, 'IRL')).toBe(true)
    expect(tier(6, 'BOL')).toBe(4)
    for (const leg of day.legs) expect(leg.aside).toBeUndefined()
  })

  it('builds the December 19 journey', () => {
    const day = dailyChapter(new Date('2026-12-19T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has a UNESCO World Heritage Site in danger.',
      'Name a country that has no permanent natural rivers.',
      'Name a country that does not contain the letter u.',
      'Name a country that has a sun or a moon on its flag.',
      'Name a country that hosted a Eurovision contest.',
      'Name a country that has a native species of monkey.',
      'Name a country that has a legal drinking age below 18.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'USA')).toBe(true)
    expect(has(0, 'ISR')).toBe(false)
    expect(has(0, 'UNK')).toBe(true)
    expect(tier(0, 'FSM')).toBe(4)
    expect(has(1, 'SAU')).toBe(true)
    expect(has(1, 'OMN')).toBe(false)
    expect(has(1, 'LIE')).toBe(false)
    expect(tier(1, 'MLT')).toBe(4)
    expect(tier(1, 'NRU')).toBe(3)
    expect(has(2, 'CAN')).toBe(true)
    expect(has(2, 'AUS')).toBe(false)
    expect(has(2, 'TUR')).toBe(false)
    expect(tier(2, 'VAT')).toBe(2)
    expect(tier(2, 'STP')).toBe(4)
    expect(tier(2, 'KIR')).toBe(4)
    expect(tier(2, 'MKD')).toBe(3)
    expect(has(3, 'JPN')).toBe(true)
    expect(has(3, 'IND')).toBe(false)
    expect(has(3, 'PLW')).toBe(true)
    expect(has(3, 'LAO')).toBe(true)
    expect(tier(3, 'PLW')).toBe(3)
    expect(tier(3, 'LAO')).toBe(3)
    expect(tier(3, 'MWI')).toBe(4)
    expect(has(4, 'GBR')).toBe(true)
    expect(has(4, 'HRV')).toBe(true)
    expect(has(4, 'BGR')).toBe(false)
    expect(tier(4, 'LVA')).toBe(4)
    expect(has(5, 'JPN')).toBe(true)
    expect(has(5, 'FRA')).toBe(true)
    expect(has(5, 'MDG')).toBe(false)
    expect(has(5, 'AUS')).toBe(false)
    expect(tier(5, 'TLS')).toBe(4)
    expect(tier(5, 'LSO')).toBe(4)
    expect(tier(5, 'KHM')).toBe(1)
    expect(tier(5, 'NPL')).toBe(1)
    expect(tier(5, 'BFA')).toBe(3)
    expect(tier(5, 'CAF')).toBe(3)
    expect(tier(5, 'GNB')).toBe(3)
    expect(tier(5, 'GMB')).toBe(3)
    expect(has(5, 'COM')).toBe(false)
    expect(has(6, 'DEU')).toBe(true)
    expect(has(6, 'MLT')).toBe(true)
    expect(has(6, 'USA')).toBe(false)
    expect(has(6, 'GBR')).toBe(false)
    expect(tier(6, 'SMR')).toBe(4)
  })

  it('builds the December 20 journey', () => {
    const day = dailyChapter(new Date('2026-12-20T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country with a coastline on the Indian Ocean.',
      'Name a country that has a building taller than 300m (984 ft).',
      'Name a country that has a wild elephant population.',
      'Name a country that has a land border with Germany.',
      'Name a country that has 3 syllables in their english name.',
      'Name a country that was used to film a Christopher Nolan movie.',
      'Name a country that was once part of the Roman Empire.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'KEN')).toBe(true)
    expect(has(0, 'FRA')).toBe(true)
    expect(has(0, 'GBR')).toBe(true)
    expect(has(0, 'ETH')).toBe(false)
    expect(tier(0, 'BHR')).toBe(3)
    expect(tier(0, 'COM')).toBe(3)
    expect(tier(0, 'SYC')).toBe(4)
    expect(has(1, 'TWN')).toBe(true)
    expect(has(1, 'CHL')).toBe(false)
    expect(has(1, 'SGP')).toBe(false)
    expect(tier(1, 'PRK')).toBe(4)
    expect(has(2, 'SEN')).toBe(true)
    expect(has(2, 'TGO')).toBe(true)
    expect(has(2, 'USA')).toBe(false)
    expect(tier(2, 'SEN')).toBe(4)
    expect(day.legs[3].answers).toHaveLength(9)
    expect(has(3, 'DEU')).toBe(false)
    expect(has(3, 'LIE')).toBe(false)
    expect(tier(3, 'LUX')).toBe(4)
    expect(tier(3, 'CZE')).toBe(3)
    expect(has(4, 'AUS')).toBe(true)
    expect(has(4, 'IRL')).toBe(false)
    expect(has(4, 'KHM')).toBe(false)
    expect(has(4, 'KOR')).toBe(false)
    expect(tier(4, 'TUV')).toBe(3)
    expect(tier(4, 'MUS')).toBe(4)
    expect(tier(4, 'GMB')).toBe(3)
    expect(tier(4, 'SGP')).toBe(3)
    expect(tier(4, 'LCA')).toBe(3)
    expect(tier(4, 'LSO')).toBe(3)
    expect(tier(4, 'BDI')).toBe(3)
    expect(tier(4, 'CPV')).toBe(3)
    expect(tier(4, 'WSM')).toBe(3)
    expect(day.legs[1].aside).toBeUndefined()
    expect(day.legs[2].aside).toBeUndefined()
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[5].aside).toBeUndefined()
    expect(day.legs[6].aside).toBeUndefined()
    expect(has(5, 'CHN')).toBe(true)
    expect(has(5, 'MLT')).toBe(true)
    expect(has(5, 'IRL')).toBe(false)
    expect(tier(5, 'MLT')).toBe(4)
    expect(tier(5, 'ISL')).toBe(2)
    expect(tier(5, 'MAR')).toBe(3)
    expect(has(6, 'DEU')).toBe(true)
    expect(has(6, 'SVK')).toBe(false)
    expect(has(6, 'UKR')).toBe(false)
    expect(tier(6, 'LIE')).toBe(4)
    expect(tier(6, 'MLT')).toBe(3)
    expect(tier(6, 'MNE')).toBe(3)
    expect(tier(6, 'MKD')).toBe(3)
    expect(tier(6, 'VAT')).toBe(2)
  })

  it('builds the December 21 journey', () => {
    const day = dailyChapter(new Date('2026-12-21T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has a coastline longer than 5,000 kilometers (16,404,200 ft).',
      'Name a country that does not have a standing military.',
      'Name a country that was formerly a Portuguese colony.',
      'Name a country whose flag features a plant.',
      'Name a country whose English name contains more vowels than consonants.',
      'Name a country that has wild cobras.',
      'Name a country that has a Michelin restaurant.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'CAN')).toBe(true)
    expect(has(0, 'ARG')).toBe(false)
    expect(tier(0, 'SLB')).toBe(4)
    expect(tier(0, 'HRV')).toBe(3)
    expect(has(1, 'CRI')).toBe(true)
    expect(has(1, 'ISL')).toBe(true)
    expect(has(1, 'HTI')).toBe(false)
    expect(tier(1, 'VUT')).toBe(4)
    expect(tier(1, 'PLW')).toBe(2)
    expect(tier(1, 'TUV')).toBe(2)
    expect(tier(1, 'LIE')).toBe(3)
    expect(tier(1, 'NRU')).toBe(3)
    expect(has(2, 'BRA')).toBe(true)
    expect(has(2, 'CHN')).toBe(true)
    expect(has(2, 'IND')).toBe(true)
    expect(has(2, 'PRT')).toBe(false)
    expect(tier(2, 'GNQ')).toBe(4)
    expect(has(3, 'CAN')).toBe(true)
    expect(has(3, 'SAU')).toBe(false)
    expect(tier(3, 'TKM')).toBe(4)
    expect(tier(3, 'VUT')).toBe(3)
    expect(day.legs[2].aside).toBeUndefined()
    expect(day.legs[3].aside).toBeUndefined()
    expect(has(4, 'IND')).toBe(true)
    expect(has(4, 'USA')).toBe(false)
    expect(has(4, 'EGY')).toBe(false)
    expect(tier(4, 'PNG')).toBe(4)
    expect(tier(4, 'GNQ')).toBe(3)
    expect(tier(4, 'PLW')).toBe(3)
    expect(tier(4, 'SLE')).toBe(3)
    expect(has(5, 'IND')).toBe(true)
    expect(has(5, 'TWN')).toBe(true)
    expect(has(5, 'USA')).toBe(false)
    expect(has(5, 'IRQ')).toBe(false)
    expect(tier(5, 'BRN')).toBe(4)
    expect(has(6, 'FRA')).toBe(true)
    expect(has(6, 'CHN')).toBe(true)
    expect(has(6, 'SAU')).toBe(true)
    expect(has(6, 'IND')).toBe(false)
    expect(tier(6, 'LIE')).toBe(4)
  })

  it('builds the December 22 journey', () => {
    const day = dailyChapter(new Date('2026-12-22T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has a rainforest.',
      'Name a country whose national flag contains a coat of arms.',
      'Name a country whose name contains exactly 10 letters.',
      'Name a country that the Tropic of Capricorn passes through.',
      'Name a country that has produced an NBA player.',
      'Name a country that has an operational high-speed railway reaching 200 km/h (124 mph).',
      'Name a country whose capital starts with an M.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'BRA')).toBe(true)
    expect(has(0, 'NZL')).toBe(true)
    expect(has(0, 'FRA')).toBe(true)
    expect(has(0, 'KEN')).toBe(true)
    expect(has(0, 'ZWE')).toBe(false)
    expect(tier(0, 'TGO')).toBe(4)
    expect(tier(0, 'BRN')).toBe(3)
    expect(tier(0, 'AZE')).toBe(3)
    expect(tier(0, 'BIH')).toBe(3)
    expect(tier(0, 'SGP')).toBe(3)
    expect(tier(0, 'SLE')).toBe(3)
    expect(tier(0, 'PRK')).toBe(3)
    expect(tier(0, 'GAB')).toBe(3)
    expect(has(1, 'MEX')).toBe(true)
    expect(has(1, 'ESP')).toBe(true)
    expect(has(1, 'PER')).toBe(false)
    expect(has(1, 'CRI')).toBe(false)
    expect(has(1, 'LIE')).toBe(false)
    expect(tier(1, 'VAT')).toBe(4)
    expect(tier(1, 'MNE')).toBe(3)
    expect(tier(1, 'GNQ')).toBe(3)
    expect(has(2, 'NZL')).toBe(true)
    expect(has(2, 'CIV')).toBe(true)
    expect(has(2, 'BHS')).toBe(false)
    expect(tier(2, 'AZE')).toBe(2)
    expect(tier(2, 'MRT')).toBe(3)
    expect(tier(2, 'SYC')).toBe(3)
    expect(tier(2, 'TLS')).toBe(4)
    expect(has(3, 'BRA')).toBe(true)
    expect(has(3, 'BWA')).toBe(true)
    expect(has(3, 'BOL')).toBe(false)
    expect(tier(3, 'NAM')).toBe(4)
    expect(day.legs[3].aside).toBeUndefined()
    expect(has(4, 'USA')).toBe(true)
    expect(has(4, 'FRA')).toBe(true)
    expect(has(4, 'TWN')).toBe(true)
    expect(has(4, 'IND')).toBe(false)
    expect(tier(4, 'ISL')).toBe(4)
    expect(tier(4, 'CPV')).toBe(4)
    expect(tier(4, 'COD')).toBe(3)
    expect(tier(4, 'CYP')).toBe(3)
    expect(tier(4, 'LVA')).toBe(3)
    expect(tier(4, 'MLI')).toBe(3)
    expect(tier(4, 'COG')).toBe(3)
    expect(tier(4, 'TTO')).toBe(3)
    expect(tier(4, 'TUN')).toBe(3)
    expect(has(5, 'JPN')).toBe(true)
    expect(has(5, 'CZE')).toBe(true)
    expect(has(5, 'IND')).toBe(false)
    expect(tier(5, 'CZE')).toBe(4)
    expect(tier(5, 'UZB')).toBe(3)
    expect(tier(5, 'FIN')).toBe(3)
    expect(tier(5, 'DNK')).toBe(3)
    expect(tier(5, 'TWN')).toBe(3)
    expect(tier(5, 'NOR')).toBe(3)
    expect(has(6, 'RUS')).toBe(true)
    expect(has(6, 'MEX')).toBe(true)
    expect(has(6, 'USA')).toBe(false)
    expect(tier(6, 'MHL')).toBe(4)
  })

  it('builds the December 23 journey', () => {
    const day = dailyChapter(new Date('2026-12-23T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that contains the letter D in its English name.',
      'Name a country that has wild rhinos.',
      'Name a country that has hosted a UFC event.',
      'Name a country that has an IKEA store.',
      'Name a country that has sent a citizen to space.',
      'Name a country that has naturally occurring geysers.',
      'Name a country that has a Eurovision winner.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'IND')).toBe(true)
    expect(has(0, 'FRA')).toBe(false)
    expect(tier(0, 'MHL')).toBe(4)
    expect(tier(0, 'ISL')).toBe(1)
    expect(tier(0, 'GRD')).toBe(2)
    expect(tier(0, 'DMA')).toBe(2)
    expect(has(1, 'ZAF')).toBe(true)
    expect(has(1, 'AGO')).toBe(false)
    expect(tier(1, 'CIV')).toBe(4)
    expect(tier(1, 'MWI')).toBe(3)
    expect(has(2, 'USA')).toBe(true)
    expect(has(2, 'CHN')).toBe(true)
    expect(tier(2, 'URY')).toBe(4)
    expect(has(3, 'SWE')).toBe(true)
    expect(has(3, 'UKR')).toBe(false)
    expect(has(3, 'RUS')).toBe(false)
    expect(tier(3, 'CYP')).toBe(4)
    expect(tier(3, 'EST')).toBe(3)
    expect(tier(3, 'LVA')).toBe(3)
    expect(tier(3, 'LTU')).toBe(3)
    expect(tier(3, 'SVN')).toBe(3)
    expect(tier(3, 'QAT')).toBe(3)
    expect(tier(3, 'KWT')).toBe(3)
    expect(tier(3, 'DOM')).toBe(3)
    expect(has(4, 'USA')).toBe(true)
    expect(has(4, 'IRN')).toBe(true)
    expect(has(4, 'ATG')).toBe(false)
    expect(tier(4, 'KNA')).toBe(4)
    expect(tier(4, 'SVK')).toBe(3)
    expect(tier(4, 'NOR')).toBe(3)
    expect(tier(4, 'DNK')).toBe(3)
    expect(tier(4, 'CUB')).toBe(3)
    expect(tier(4, 'SYR')).toBe(3)
    expect(day.legs[4].aside).toBeUndefined()
    expect(has(5, 'ISL')).toBe(true)
    expect(has(5, 'PRT')).toBe(true)
    expect(has(5, 'PHL')).toBe(false)
    expect(tier(5, 'SLB')).toBe(4)
    expect(has(6, 'SWE')).toBe(true)
    expect(has(6, 'BGR')).toBe(true)
    expect(has(6, 'HRV')).toBe(false)
    expect(tier(6, 'MCO')).toBe(4)
  })

  it('builds the December 24 journey', () => {
    const day = dailyChapter(new Date('2026-12-24T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has black on its flag.',
      'Name a country where a Mission: Impossible movie was filmed.',
      'Name a country that has an operational nuclear power plant.',
      'Name a country that grows beets.',
      'Name a country whose flag features a triangular design.',
      'Name a country that has produced an MLB player.',
      'Name a country that has wild flamingos.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'DEU')).toBe(true)
    expect(has(0, 'FRA')).toBe(false)
    expect(tier(0, 'STP')).toBe(4)
    expect(has(1, 'USA')).toBe(true)
    expect(has(1, 'BLR')).toBe(false)
    expect(tier(1, 'VAT')).toBe(4)
    expect(tier(1, 'RUS')).toBe(1)
    expect(tier(1, 'CZE')).toBe(3)
    expect(tier(1, 'HUN')).toBe(3)
    expect(day.legs[1].aside).toBeUndefined()
    expect(has(2, 'FRA')).toBe(true)
    expect(has(2, 'EGY')).toBe(false)
    expect(has(2, 'DEU')).toBe(false)
    expect(tier(2, 'ARM')).toBe(4)
    expect(tier(2, 'FIN')).toBe(3)
    expect(tier(2, 'BGR')).toBe(3)
    expect(tier(2, 'BLR')).toBe(3)
    expect(tier(2, 'IRN')).toBe(3)
    expect(day.legs[2].aside).toBeUndefined()
    expect(has(3, 'FRA')).toBe(true)
    expect(has(3, 'NZL')).toBe(true)
    expect(has(3, 'IRL')).toBe(false)
    expect(tier(3, 'MKD')).toBe(4)
    expect(tier(3, 'LUX')).toBe(3)
    expect(has(4, 'NPL')).toBe(true)
    expect(has(4, 'QAT')).toBe(true)
    expect(has(4, 'BHR')).toBe(true)
    expect(has(4, 'COG')).toBe(true)
    expect(has(4, 'MHL')).toBe(true)
    expect(has(4, 'MKD')).toBe(false)
    expect(has(4, 'FRA')).toBe(false)
    expect(tier(4, 'SYC')).toBe(4)
    expect(has(5, 'DOM')).toBe(true)
    expect(has(5, 'IND')).toBe(false)
    expect(tier(5, 'BLZ')).toBe(4)
    expect(tier(5, 'PER')).toBe(2)
    expect(tier(5, 'SGP')).toBe(2)
    expect(tier(5, 'NOR')).toBe(2)
    expect(day.legs[5].aside).toBeUndefined()
    expect(has(6, 'KEN')).toBe(true)
    expect(has(6, 'DEU')).toBe(false)
    expect(tier(6, 'MDV')).toBe(4)
    expect(tier(6, 'CPV')).toBe(4)
  })

  it('builds the December 25 journey', () => {
    const day = dailyChapter(new Date('2026-12-25T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that borders the Pacific Ocean.',
      'Name a country that has wild reindeer.',
      'Name a country that has hosted a Formula 1 Grand Prix.',
      'Name a country that grows cranberries.',
      'Name a country that has a metro system.',
      'Name a country that produces nutmeg.',
      'Name a country that celebrates Christmas during the summer.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'USA')).toBe(true)
    expect(has(0, 'BRA')).toBe(false)
    expect(has(0, 'FRA')).toBe(true)
    expect(tier(0, 'BRN')).toBe(4)
    expect(tier(0, 'NRU')).toBe(3)
    expect(has(1, 'CAN')).toBe(true)
    expect(has(1, 'SWE')).toBe(false)
    expect(has(1, 'CHN')).toBe(false)
    expect(tier(1, 'MNG')).toBe(4)
    expect(day.legs[1].answers).toHaveLength(9)
    expect(has(2, 'ITA')).toBe(true)
    expect(has(2, 'CHE')).toBe(true)
    expect(has(2, 'LUX')).toBe(false)
    expect(tier(2, 'BHR')).toBe(4)
    expect(tier(2, 'MAR')).toBe(3)
    expect(tier(2, 'SAU')).toBe(2)
    expect(has(3, 'USA')).toBe(true)
    expect(has(3, 'CHL')).toBe(true)
    expect(has(3, 'FRA')).toBe(false)
    expect(tier(3, 'TUN')).toBe(4)
    expect(has(4, 'GBR')).toBe(true)
    expect(has(4, 'CIV')).toBe(false)
    expect(has(4, 'SRB')).toBe(false)
    expect(tier(4, 'PRK')).toBe(4)
    expect(has(5, 'IDN')).toBe(true)
    expect(has(5, 'GTM')).toBe(false)
    expect(tier(5, 'DMA')).toBe(4)
    expect(has(6, 'AUS')).toBe(true)
    expect(has(6, 'BRA')).toBe(false)
    expect(has(6, 'COM')).toBe(false)
    expect(tier(6, 'TUV')).toBe(4)
    expect(day.legs[6].aside).toBeUndefined()
  })

  it('builds the December 26 journey', () => {
    const day = dailyChapter(new Date('2026-12-26T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country whose capital isn’t the most populous city.',
      'Name a country that has wild tigers.',
      'Name a country that has hosted the Olympic Games.',
      'Name a country that produces olive oil.',
      'Name a country that grows coffee.',
      'Name a country that was used to film the Fast and Furious series.',
      'Name a country where Portuguese is an official language.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(has(0, 'USA')).toBe(true)
    expect(has(0, 'FRA')).toBe(false)
    expect(tier(0, 'GMB')).toBe(4)
    expect(tier(0, 'PLW')).toBe(3)
    expect(tier(0, 'BLZ')).toBe(2)
    expect(tier(0, 'BEN')).toBe(2)
    expect(day.legs[0].aside).toBeUndefined()
    expect(has(1, 'IND')).toBe(true)
    expect(has(1, 'KHM')).toBe(false)
    expect(tier(1, 'MMR')).toBe(4)
    expect(day.legs[1].answers).toHaveLength(10)
    expect(has(2, 'FRA')).toBe(true)
    expect(has(2, 'BIH')).toBe(true)
    expect(tier(2, 'BIH')).toBe(4)
    expect(tier(2, 'BEL')).toBe(3)
    expect(tier(2, 'AUT')).toBe(3)
    expect(has(3, 'ESP')).toBe(true)
    expect(has(3, 'PER')).toBe(false)
    expect(tier(3, 'MKD')).toBe(4)
    expect(tier(3, 'SLV')).toBe(3)
    expect(has(4, 'BRA')).toBe(true)
    expect(has(4, 'FRA')).toBe(true)
    expect(tier(4, 'ZMB')).toBe(4)
    expect(tier(4, 'STP')).toBe(3)
    expect(tier(4, 'KHM')).toBe(2)
    expect(tier(4, 'DMA')).toBe(2)
    expect(tier(4, 'FJI')).toBe(2)
    expect(tier(4, 'SAU')).toBe(2)
    expect(tier(4, 'TWN')).toBe(2)
    expect(day.legs[4].aside).toBeUndefined()
    expect(has(5, 'USA')).toBe(true)
    expect(has(5, 'DOM')).toBe(false)
    expect(tier(5, 'GEO')).toBe(4)
    expect(tier(5, 'ISL')).toBe(3)
    expect(has(6, 'PRT')).toBe(true)
    expect(has(6, 'CHN')).toBe(true)
    expect(tier(6, 'GNQ')).toBe(4)
    expect(day.legs[6].aside).toBeUndefined()
  })

  it('builds the December 27 journey', () => {
    const day = dailyChapter(new Date('2026-12-27T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country where a Marvel movie was filmed.',
      'Name a country that has won an Oscar for Best International Feature Film.',
      'Name a country that has produced a Wimbledon singles champion.',
      'Name a country that has a dish or cuisine on UNESCO’s intangible cultural heritage list.',
      'Name a country that starts with C.',
      'Name a country whose national team has played at the Rugby World Cup.',
      'Name a country that has a chess grandmaster.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(day.legs[0].answers).toHaveLength(26)
    expect(has(0, 'USA')).toBe(true)
    expect(has(0, 'FRA')).toBe(false)
    expect(tier(0, 'BGD')).toBe(2)
    expect(tier(0, 'MYS')).toBe(3)
    expect(tier(0, 'MCO')).toBe(4)
    expect(day.legs[0].aside).toBe('A scene set there but filmed elsewhere does not count.')
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'MCO')?.note).toContain('Iron Man 2')
    expect(day.legs[1].answers).toHaveLength(29)
    expect(has(1, 'SVK')).toBe(true)
    expect(has(1, 'ISL')).toBe(false)
    expect(tier(1, 'SVK')).toBe(4)
    expect(tier(1, 'TWN')).toBe(3)
    expect(day.legs[1].aside).toBeUndefined()
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'SVK')?.note).toContain('Shop on Main Street')
    expect(day.legs[2].answers).toHaveLength(20)
    expect(has(2, 'KAZ')).toBe(true)
    expect(has(2, 'TUN')).toBe(false)
    expect(tier(2, 'KAZ')).toBe(4)
    expect(day.legs[2].aside).toBe('Men’s and women’s singles both count.')
    expect(day.legs[3].answers).toHaveLength(51)
    expect(has(3, 'EST')).toBe(true)
    expect(has(3, 'KEN')).toBe(false)
    expect(tier(3, 'EST')).toBe(4)
    expect(day.legs[3].aside).toBe('Drinks do not count.')
    expect(day.legs[4].answers).toHaveLength(16)
    expect(has(4, 'CAN')).toBe(true)
    expect(has(4, 'BRA')).toBe(false)
    expect(tier(4, 'CPV')).toBe(4)
    expect(tier(4, 'COG')).toBe(3)
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'COG')?.label).toBe('Republic of the Congo')
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[5].answers).toHaveLength(25)
    expect(has(5, 'TON')).toBe(true)
    expect(has(5, 'KEN')).toBe(false)
    expect(tier(5, 'TON')).toBe(4)
    expect(day.legs[5].aside).toBeUndefined()
    expect(day.legs[6].answers).toHaveLength(89)
    expect(has(6, 'NOR')).toBe(true)
    expect(has(6, 'KGZ')).toBe(false)
    expect(tier(6, 'NOR')).toBe(0)
    expect(tier(6, 'VNM')).toBe(1)
    expect(tier(6, 'UKR')).toBe(1)
    expect(tier(6, 'TUR')).toBe(1)
    expect(tier(6, 'PHL')).toBe(1)
    expect(tier(6, 'IDN')).toBe(1)
    expect(tier(6, 'DEU')).toBe(1)
    expect(tier(6, 'EGY')).toBe(1)
    expect(tier(6, 'BGD')).toBe(1)
    expect(tier(6, 'MAR')).toBe(2)
    expect(tier(6, 'IRN')).toBe(2)
    expect(tier(6, 'COL')).toBe(2)
    expect(tier(6, 'ARG')).toBe(1)
    expect(tier(6, 'ZAF')).toBe(1)
    expect(tier(6, 'AND')).toBe(4)
    expect(tier(6, 'MNE')).toBe(4)
    expect(day.legs[6].aside).toBeUndefined()
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'AND')?.note).toContain('grandmaster')
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'MNE')?.note).toContain('Djukic')
  })

  it('builds the December 28 journey', () => {
    const day = dailyChapter(new Date('2026-12-28T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that was used to film the Jurassic Park series.',
      'Name a country that has won the Palme d’Or.',
      'Name a country that has won the Davis Cup.',
      'Name a country that has wild gorillas.',
      'Name a country that starts with M.',
      'Name a country that contains a settlement named Rome or Roma.',
      'Name a country that has at least 1,000 islands.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    expect(day.legs[0].answers).toHaveLength(6)
    expect(has(0, 'USA')).toBe(true)
    expect(has(0, 'NZL')).toBe(false)
    expect(tier(0, 'CAN')).toBe(1)
    expect(tier(0, 'THA')).toBe(2)
    expect(tier(0, 'CHE')).toBe(3)
    expect(tier(0, 'MLT')).toBe(4)
    expect(day.legs[0].aside).toBe('Only the seven feature films count. A country that was only scouted, or that a scene was set in, does not count.')
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'MLT')?.note).toContain('Malta Film Studios')
    expect(day.legs[1].answers).toHaveLength(29)
    expect(has(1, 'BIH')).toBe(true)
    expect(has(1, 'MEX')).toBe(false)
    expect(tier(1, 'BIH')).toBe(4)
    expect(tier(1, 'LUX')).toBe(3)
    expect(day.legs[1].aside).toBeUndefined()
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'BIH')?.note).toContain('Palme d’Or')
    expect(day.legs[2].answers).toHaveLength(17)
    expect(has(2, 'NZL')).toBe(true)
    expect(has(2, 'IND')).toBe(false)
    expect(tier(2, 'HRV')).toBe(4)
    expect(tier(2, 'CZE')).toBe(3)
    expect(day.legs[2].aside).toBeUndefined()
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'HRV')?.note).toContain('2005')
    expect(day.legs[3].answers).toHaveLength(10)
    expect(has(3, 'CAF')).toBe(true)
    expect(has(3, 'KEN')).toBe(false)
    expect(tier(3, 'CAF')).toBe(4)
    expect(day.legs[3].aside).toBe('Wild gorillas only. Zoo animals do not count.')
    expect(day.legs[3].answers.find((answer) => answer.countryId === 'COG')?.label).toBe('Republic of the Congo')
    expect(day.legs[4].answers).toHaveLength(18)
    expect(has(4, 'MUS')).toBe(true)
    expect(has(4, 'CAN')).toBe(false)
    expect(tier(4, 'MUS')).toBe(4)
    expect(tier(4, 'MHL')).toBe(3)
    expect(tier(4, 'MRT')).toBe(2)
    expect(tier(4, 'MOZ')).toBe(2)
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'MUS')?.note).toContain('starts with M')
    expect(day.legs[5].answers).toHaveLength(15)
    expect(has(5, 'LSO')).toBe(true)
    expect(has(5, 'BRA')).toBe(false)
    expect(tier(5, 'LSO')).toBe(4)
    expect(tier(5, 'JAM')).toBe(3)
    expect(day.legs[5].aside).toBeUndefined()
    expect(day.legs[5].answers.find((answer) => answer.countryId === 'LSO')?.note).toContain('Roma in Lesotho')
    expect(day.legs[6].answers).toHaveLength(30)
    expect(has(6, 'MDV')).toBe(true)
    expect(has(6, 'SLB')).toBe(false)
    expect(tier(6, 'MDV')).toBe(4)
    expect(tier(6, 'SAU')).toBe(3)
    expect(day.legs[6].aside).toBeUndefined()
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'MDV')?.note).toContain('1,192')
  })

  it('builds the December 29 journey', () => {
    const day = dailyChapter(new Date('2026-12-29T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has a royal palace.',
      'Name a country that has produced a Tour de France winner.',
      'Name a country that lies in at least three of the four hemispheres, including its overseas territories.',
      'Name a country that has hosted the Winter Olympics.',
      'Name a country that starts with B.',
      'Name a country that has an ancient Roman amphitheater.',
      'Name a country that has an ancient pyramid.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['SWZ'], ['SVN'], ['KIR'], ['BIH'], ['BDI'], ['CYP'], ['SLV']])
    expect(new Set(terrarum.flat()).size).toBe(7)
    for (const leg of day.legs) {
      for (const answer of leg.answers.filter((item) => item.tier === 4)) {
        expect(answer.note.length).toBeGreaterThan(30)
        expect(answer.note.toLowerCase()).not.toContain('capital of')
      }
    }
    expect(day.legs[0].answers).toHaveLength(27)
    expect(has(0, 'GBR')).toBe(true)
    expect(has(0, 'CAN')).toBe(false)
    expect(tier(0, 'JPN')).toBe(0)
    expect(tier(0, 'BEL')).toBe(1)
    expect(tier(0, 'BTN')).toBe(2)
    expect(tier(0, 'LIE')).toBe(3)
    expect(tier(0, 'SWZ')).toBe(4)
    expect(day.legs[0].aside).toBe('Only a palace still used by a reigning monarch counts.')
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'SWZ')?.note).toBe(
      'King Mswati III uses Lozitha Palace in Eswatini for official receptions.',
    )
    expect(day.legs[1].answers).toHaveLength(15)
    expect(has(1, 'FRA')).toBe(true)
    expect(has(1, 'POL')).toBe(false)
    expect(tier(1, 'USA')).toBe(0)
    expect(tier(1, 'COL')).toBe(1)
    expect(tier(1, 'IRL')).toBe(2)
    expect(tier(1, 'LUX')).toBe(3)
    expect(tier(1, 'SVN')).toBe(4)
    expect(day.legs[1].aside).toBeUndefined()
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'SVN')?.note).toBe(
      'Tadej Pogačar won the Tour de France for Slovenia in 2020, 2021, 2024, 2025, and 2026.',
    )
    expect(day.legs[2].answers).toHaveLength(29)
    expect(has(2, 'FRA')).toBe(true)
    expect(has(2, 'BRA')).toBe(true)
    expect(has(2, 'AUS')).toBe(false)
    expect(tier(2, 'USA')).toBe(0)
    expect(tier(2, 'NZL')).toBe(1)
    expect(tier(2, 'COD')).toBe(2)
    expect(tier(2, 'COG')).toBe(2)
    expect(tier(2, 'STP')).toBe(3)
    expect(tier(2, 'KIR')).toBe(4)
    expect(day.legs[2].aside).toBe(
      'Overseas territories count, and a country can qualify by crossing the equator, the prime meridian, or the 180th meridian.',
    )
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'COG')?.label).toBe('Republic of the Congo')
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'KIR')?.note).toBe(
      'Kiribati is the only country whose own islands lie in all four hemispheres.',
    )
    expect(day.legs[3].answers).toHaveLength(13)
    expect(has(3, 'BIH')).toBe(true)
    expect(has(3, 'SWE')).toBe(false)
    expect(tier(3, 'USA')).toBe(0)
    expect(tier(3, 'ITA')).toBe(1)
    expect(tier(3, 'CAN')).toBe(2)
    expect(tier(3, 'NOR')).toBe(3)
    expect(tier(3, 'BIH')).toBe(4)
    expect(day.legs[3].aside).toBeUndefined()
    expect(day.legs[3].answers.find((answer) => answer.countryId === 'BIH')?.note).toBe(
      'Sarajevo hosted the 1984 Winter Olympics and is in Bosnia and Herzegovina.',
    )
    expect(day.legs[4].answers).toHaveLength(17)
    expect(has(4, 'BRA')).toBe(true)
    expect(has(4, 'CAN')).toBe(false)
    expect(tier(4, 'BGD')).toBe(0)
    expect(tier(4, 'BIH')).toBe(1)
    expect(tier(4, 'BRN')).toBe(2)
    expect(tier(4, 'BHS')).toBe(3)
    expect(tier(4, 'BDI')).toBe(4)
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'BHS')?.label).toBe('The Bahamas')
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'BDI')?.note).toBe(
      'Burundi lies on the northeastern shore of Lake Tanganyika.',
    )
    expect(day.legs[5].answers).toHaveLength(24)
    expect(has(5, 'ITA')).toBe(true)
    expect(has(5, 'EGY')).toBe(false)
    expect(tier(5, 'TUR')).toBe(0)
    expect(tier(5, 'GRC')).toBe(1)
    expect(tier(5, 'HRV')).toBe(2)
    expect(tier(5, 'PSE')).toBe(3)
    expect(tier(5, 'CYP')).toBe(4)
    expect(day.legs[5].aside).toBe('A Roman theatre does not count. The building has to be an amphitheater.')
    expect(day.legs[5].answers.find((answer) => answer.countryId === 'CYP')?.note).toBe(
      'Salamis in Cyprus has the excavated remains of a Roman amphitheatre.',
    )
    expect(day.legs[6].answers).toHaveLength(13)
    expect(has(6, 'EGY')).toBe(true)
    expect(has(6, 'SDN')).toBe(true)
    expect(has(6, 'GRC')).toBe(false)
    expect(tier(6, 'MEX')).toBe(0)
    expect(tier(6, 'PER')).toBe(1)
    expect(tier(6, 'GTM')).toBe(2)
    expect(tier(6, 'HND')).toBe(3)
    expect(tier(6, 'SLV')).toBe(4)
    expect(day.legs[6].aside).toBe('Ancient pyramids outside Egypt count, including stepped temple pyramids.')
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'SLV')?.note).toBe(
      'Tazumal in El Salvador has a stepped Maya pyramid known as Structure 1.',
    )
  })

  it('builds the December 30 journey', () => {
    const day = dailyChapter(new Date('2026-12-30T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that shares the Danube River.',
      'Name a country whose capital begins with P.',
      'Name a country that was an individual member of the G20 in 2025.',
      'Name a country that is one of the countries recognized as megadiverse.',
      'Name a country whose national flag contains at least 5 stars.',
      'Name a country with a wild jaguar population.',
      'Name a country that is part of the Coral Triangle.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['MDA'], ['CPV'], ['IDN'], ['PNG'], ['DMA'], ['FRA'], ['TLS']])
    expect(new Set(terrarum.flat()).size).toBe(7)
    for (const leg of day.legs) expect(leg.aside).toBeUndefined()
    expect(day.legs[0].answers).toHaveLength(10)
    expect(has(0, 'DEU')).toBe(true)
    expect(has(0, 'SVN')).toBe(false)
    expect(tier(0, 'DEU')).toBe(0)
    expect(tier(0, 'AUT')).toBe(1)
    expect(tier(0, 'ROU')).toBe(2)
    expect(tier(0, 'HRV')).toBe(3)
    expect(tier(0, 'MDA')).toBe(4)
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'MDA')?.note).toBe(
      'Moldova has a tiny Danube frontage at Giurgiulești, giving the country access to the river.',
    )
    expect(day.legs[1].answers).toHaveLength(17)
    expect(has(1, 'FRA')).toBe(true)
    expect(has(1, 'ESP')).toBe(false)
    expect(tier(1, 'CZE')).toBe(0)
    expect(tier(1, 'PAN')).toBe(1)
    expect(tier(1, 'PNG')).toBe(2)
    expect(tier(1, 'FSM')).toBe(3)
    expect(tier(1, 'CPV')).toBe(4)
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'CPV')?.note).toBe(
      'Praia is the capital of Cape Verde. Praia stands on the island of Santiago.',
    )
    expect(day.legs[2].answers).toHaveLength(19)
    expect(has(2, 'USA')).toBe(true)
    expect(has(2, 'ESP')).toBe(false)
    expect(tier(2, 'CHN')).toBe(0)
    expect(tier(2, 'JPN')).toBe(1)
    expect(tier(2, 'BRA')).toBe(2)
    expect(tier(2, 'TUR')).toBe(3)
    expect(tier(2, 'IDN')).toBe(4)
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'IDN')?.note).toBe(
      'Indonesia hosted the G20 summit in Bali in 2022.',
    )
    expect(day.legs[3].answers).toHaveLength(17)
    expect(has(3, 'BRA')).toBe(true)
    expect(has(3, 'CRI')).toBe(false)
    expect(tier(3, 'AUS')).toBe(0)
    expect(tier(3, 'IND')).toBe(1)
    expect(tier(3, 'VEN')).toBe(2)
    expect(tier(3, 'COD')).toBe(3)
    expect(tier(3, 'PNG')).toBe(4)
    expect(day.legs[3].answers.find((answer) => answer.countryId === 'PNG')?.note).toBe(
      'Papua New Guinea is one of the recognized megadiverse countries, reflecting its exceptional biodiversity.',
    )
    expect(day.legs[4].answers).toHaveLength(19)
    expect(has(4, 'USA')).toBe(true)
    expect(has(4, 'NZL')).toBe(false)
    expect(tier(4, 'CHN')).toBe(0)
    expect(tier(4, 'SGP')).toBe(1)
    expect(tier(4, 'UZB')).toBe(2)
    expect(tier(4, 'TUV')).toBe(3)
    expect(tier(4, 'DMA')).toBe(4)
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'DMA')?.note).toBe(
      'Dominica’s flag has ten green stars surrounding the central parrot emblem.',
    )
    expect(day.legs[5].answers).toHaveLength(18)
    expect(has(5, 'BRA')).toBe(true)
    expect(has(5, 'USA')).toBe(false)
    expect(has(5, 'SLV')).toBe(false)
    expect(tier(5, 'MEX')).toBe(0)
    expect(tier(5, 'COL')).toBe(1)
    expect(tier(5, 'GTM')).toBe(2)
    expect(tier(5, 'SUR')).toBe(3)
    expect(tier(5, 'FRA')).toBe(4)
    expect(day.legs[5].answers.find((answer) => answer.countryId === 'FRA')?.note).toBe(
      'France qualifies because jaguars occur in its overseas department of French Guiana in South America.',
    )
    expect(day.legs[6].answers).toHaveLength(6)
    expect(has(6, 'IDN')).toBe(true)
    expect(has(6, 'AUS')).toBe(false)
    expect(tier(6, 'IDN')).toBe(0)
    expect(tier(6, 'PHL')).toBe(1)
    expect(tier(6, 'PNG')).toBe(2)
    expect(tier(6, 'SLB')).toBe(3)
    expect(tier(6, 'TLS')).toBe(4)
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'TLS')?.note).toBe(
      'Timor-Leste is part of the Coral Triangle, one of Earth’s richest regions for marine biodiversity.',
    )
  })

  it('builds the December 31 journey', () => {
    const day = dailyChapter(new Date('2026-12-31T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country whose official currency is called a rupee.',
      'Name a country with a salt flat.',
      'Name a country that grows dragon fruit.',
      'Name a country that has a naturally occurring ice cave.',
      'Name a country that has wild ostriches.',
      'Name a country used to film an Indiana Jones movie.',
      'Name a country that has a medieval castle standing.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['SYC'], ['DJI'], ['MUS'], ['MNE'], ['ERI'], ['JOR'], ['BFA']])
    expect(new Set(terrarum.flat()).size).toBe(7)
    expect(day.legs[0].aside).toBeUndefined()
    expect(day.legs[1].aside).toBeUndefined()
    expect(day.legs[2].aside).toBe('The fruit must be grown in the country. Imported fruit does not count.')
    expect(day.legs[3].aside).toBe('The cave must hold ice all year. Glacier tunnels do not count.')
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[5].aside).toBeUndefined()
    expect(day.legs[6].aside).toBe('Castles originally built between 500 and 1500 AD count, including surviving ruins.')
    expect(day.legs[0].answers).toHaveLength(6)
    expect(has(0, 'IND')).toBe(true)
    expect(has(0, 'IDN')).toBe(false)
    expect(has(0, 'MDV')).toBe(false)
    expect(has(0, 'BTN')).toBe(false)
    expect(tier(0, 'IND')).toBe(0)
    expect(tier(0, 'PAK')).toBe(1)
    expect(tier(0, 'NPL')).toBe(2)
    expect(tier(0, 'MUS')).toBe(3)
    expect(tier(0, 'SYC')).toBe(4)
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'SYC')?.note).toBe(
      'The Seychellois rupee has the ISO currency code SCR.',
    )
    expect(day.legs[1].answers).toHaveLength(31)
    expect(has(1, 'BOL')).toBe(true)
    expect(has(1, 'FRA')).toBe(false)
    expect(tier(1, 'USA')).toBe(0)
    expect(tier(1, 'CHL')).toBe(2)
    expect(tier(1, 'ERI')).toBe(3)
    expect(tier(1, 'DJI')).toBe(4)
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'DJI')?.note).toBe(
      'Lake Assal has a crystallised salt flat of about 68 square kilometres beside the brine lake.',
    )
    expect(day.legs[2].answers).toHaveLength(59)
    expect(has(2, 'MAR')).toBe(true)
    expect(has(2, 'NGA')).toBe(true)
    expect(has(2, 'ETH')).toBe(false)
    expect(tier(2, 'NGA')).toBe(1)
    expect(tier(2, 'PAK')).toBe(1)
    expect(tier(2, 'BGD')).toBe(1)
    expect(tier(2, 'PHL')).toBe(1)
    expect(tier(2, 'ISR')).toBe(2)
    expect(tier(2, 'MAR')).toBe(2)
    expect(tier(2, 'MUS')).toBe(4)
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'MUS')?.note).toBe(
      'Mauritius has grown dragon fruit commercially since 2007, and the fruit reached local supermarkets by 2009.',
    )
    expect(day.legs[3].answers).toHaveLength(24)
    expect(has(3, 'MNE')).toBe(true)
    expect(has(3, 'AUS')).toBe(false)
    expect(tier(3, 'CHN')).toBe(0)
    expect(tier(3, 'ISL')).toBe(2)
    expect(tier(3, 'SVN')).toBe(3)
    expect(tier(3, 'MNE')).toBe(4)
    expect(day.legs[3].answers.find((answer) => answer.countryId === 'MNE')?.note).toBe(
      'Ledena pećina on Durmitor keeps ice through the summer.',
    )
    expect(day.legs[4].answers).toHaveLength(29)
    expect(has(4, 'SOM')).toBe(true)
    expect(has(4, 'LBY')).toBe(false)
    expect(tier(4, 'AUS')).toBe(0)
    expect(tier(4, 'DJI')).toBe(3)
    expect(tier(4, 'ERI')).toBe(4)
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'ERI')?.note).toBe(
      'Wild ostriches live in Eritrea’s eastern lowlands, including the riverine forest at Mogotaib.',
    )
    expect(day.legs[5].answers).toHaveLength(13)
    expect(has(5, 'JOR')).toBe(true)
    expect(has(5, 'PER')).toBe(false)
    expect(tier(5, 'USA')).toBe(0)
    expect(tier(5, 'MAR')).toBe(2)
    expect(tier(5, 'TUN')).toBe(3)
    expect(tier(5, 'JOR')).toBe(4)
    expect(day.legs[5].answers.find((answer) => answer.countryId === 'JOR')?.note).toBe(
      'The Last Crusade filmed the Grail canyon scenes at Petra.',
    )
    expect(day.legs[6].answers).toHaveLength(79)
    expect(has(6, 'JPN')).toBe(true)
    expect(has(6, 'TWN')).toBe(false)
    expect(tier(6, 'PAK')).toBe(1)
    expect(tier(6, 'POL')).toBe(1)
    expect(tier(6, 'UKR')).toBe(1)
    expect(tier(6, 'MAR')).toBe(1)
    expect(tier(6, 'PER')).toBe(1)
    expect(tier(6, 'DZA')).toBe(1)
    expect(tier(6, 'KOR')).toBe(1)
    expect(tier(6, 'AZE')).toBe(2)
    expect(tier(6, 'PRK')).toBe(2)
    expect(tier(6, 'BGR')).toBe(2)
    expect(tier(6, 'AFG')).toBe(2)
    expect(tier(6, 'GHA')).toBe(2)
    expect(tier(6, 'UNK')).toBe(3)
    expect(tier(6, 'MDA')).toBe(3)
    expect(tier(6, 'MLT')).toBe(3)
    expect(tier(6, 'VAT')).toBe(3)
    expect(tier(6, 'BFA')).toBe(4)
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'BFA')?.note).toBe(
      'The Ruins of Loropéni have laterite walls up to six metres high, and radiocarbon dates place the enclosure in the 11th century.',
    )
  })

  it('builds the January 1 journey', () => {
    const day = dailyChapter(new Date('2027-01-01T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has a fjord.',
      'Name a country with one star on its flag.',
      'Name a country that was used to film an Oscar winning best picture.',
      'Name a country that has Baobab trees.',
      'Name a country with a LEGOLAND theme park.',
      'Name a country that hosted a worlds fair.',
      'Name a country that produced a Grammy award winning artist.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['NZL'], ['NRU'], ['MLT'], ['TGO'], ['DNK'], ['HTI'], ['CPV']])
    expect(new Set(terrarum.flat()).size).toBe(7)
    expect(day.legs[0].aside).toBe('A fjord is a sea inlet carved by glaciers. Bays and rias do not count.')
    expect(day.legs[1].aside).toBe('The flag must show exactly one star. A star in the coat of arms counts.')
    expect(day.legs[2].aside).toBeUndefined()
    expect(day.legs[3].aside).toBe('Wild or long-naturalized baobabs count. A single planted tree does not.')
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[5].aside).toBe('The country must have hosted a world’s fair. Taking part does not count.')
    expect(day.legs[6].aside).toBe('A Grammy win counts. A Latin Grammy alone does not.')
    expect(day.legs[0].answers).toHaveLength(12)
    expect(has(0, 'NZL')).toBe(true)
    expect(has(0, 'ISL')).toBe(true)
    expect(has(0, 'FRA')).toBe(false)
    expect(tier(0, 'USA')).toBe(0)
    expect(tier(0, 'CAN')).toBe(1)
    expect(tier(0, 'SWE')).toBe(2)
    expect(tier(0, 'NOR')).toBe(3)
    expect(tier(0, 'ISL')).toBe(3)
    expect(tier(0, 'NZL')).toBe(4)
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'NZL')?.note).toBe(
      'Milford Sound, or Piopiotahi, is a fiord carved by glaciers and later flooded by the Tasman Sea.',
    )
    expect(day.legs[1].answers).toHaveLength(37)
    expect(has(1, 'NRU')).toBe(true)
    expect(has(1, 'USA')).toBe(false)
    expect(tier(1, 'PAK')).toBe(0)
    expect(tier(1, 'COD')).toBe(1)
    expect(tier(1, 'SEN')).toBe(2)
    expect(tier(1, 'MHL')).toBe(3)
    expect(tier(1, 'NRU')).toBe(4)
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'NRU')?.note).toBe(
      'Nauru’s flag has one twelve-pointed star below the line that marks the equator.',
    )
    expect(day.legs[2].answers).toHaveLength(31)
    expect(has(2, 'MLT')).toBe(true)
    expect(has(2, 'CHE')).toBe(false)
    expect(tier(2, 'USA')).toBe(0)
    expect(tier(2, 'ESP')).toBe(1)
    expect(tier(2, 'MAR')).toBe(2)
    expect(tier(2, 'JOR')).toBe(3)
    expect(tier(2, 'MLT')).toBe(4)
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'MLT')?.note).toBe(
      'Gladiator filmed the Rome and Colosseum scenes at Fort Ricasoli in Malta.',
    )
    expect(day.legs[3].answers).toHaveLength(43)
    expect(has(3, 'TGO')).toBe(true)
    expect(has(3, 'COM')).toBe(true)
    expect(has(3, 'USA')).toBe(false)
    expect(tier(3, 'IND')).toBe(0)
    expect(tier(3, 'SOM')).toBe(1)
    expect(tier(3, 'MLI')).toBe(2)
    expect(tier(3, 'COM')).toBe(3)
    expect(tier(3, 'TGO')).toBe(4)
    expect(day.legs[3].answers.find((answer) => answer.countryId === 'TGO')?.note).toBe(
      'African baobabs grow in the savannas of northern Togo, including around the Kéran prefecture.',
    )
    expect(day.legs[4].answers).toHaveLength(9)
    expect(has(4, 'DNK')).toBe(true)
    expect(has(4, 'FRA')).toBe(false)
    expect(tier(4, 'USA')).toBe(0)
    expect(tier(4, 'JPN')).toBe(1)
    expect(tier(4, 'GBR')).toBe(2)
    expect(tier(4, 'MYS')).toBe(3)
    expect(tier(4, 'DNK')).toBe(4)
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'DNK')?.note).toBe(
      'LEGOLAND Billund opened in Denmark in 1968 as the first LEGOLAND park.',
    )
    expect(day.legs[5].answers).toHaveLength(14)
    expect(has(5, 'HTI')).toBe(true)
    expect(has(5, 'SAU')).toBe(false)
    expect(tier(5, 'USA')).toBe(0)
    expect(tier(5, 'FRA')).toBe(1)
    expect(tier(5, 'CAN')).toBe(2)
    expect(tier(5, 'ARE')).toBe(3)
    expect(tier(5, 'HTI')).toBe(4)
    expect(day.legs[5].answers.find((answer) => answer.countryId === 'HTI')?.note).toBe(
      'Haiti hosted Expo 1949 in Port-au-Prince, a world’s fair recognized by the BIE.',
    )
    expect(day.legs[6].answers).toHaveLength(67)
    expect(has(6, 'CPV')).toBe(true)
    expect(has(6, 'URY')).toBe(false)
    expect(has(6, 'GHA')).toBe(false)
    expect(tier(6, 'USA')).toBe(0)
    expect(tier(6, 'AUS')).toBe(1)
    expect(tier(6, 'IRL')).toBe(2)
    expect(tier(6, 'BHS')).toBe(3)
    expect(tier(6, 'CPV')).toBe(4)
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'CPV')?.note).toBe(
      'Cesária Évora, born in Mindelo, won the 2004 Grammy for Best Contemporary World Music Album.',
    )
  })

  it('builds the January 2 journey', () => {
    const day = dailyChapter(new Date('2027-01-02T17:00:00-05:00'))
    expect(day.legs.map((leg) => leg.prompt)).toEqual([
      'Name a country that has hosted the FIFA World Cup.',
      'Name a country that has hosted the men’s Cricket World Cup.',
      'Name a country that grows cocoa.',
      'Name a country that produces tea.',
      'Name a country that has produced a Nobel Prize winner in Literature.',
      'Name a country that has a Hard Rock Cafe.',
      'Name a country that has had a volcano erupt since 2000.',
    ])
    const tier = (leg: number, id: string) => day.legs[leg].answers.find((answer) => answer.countryId === id)?.tier
    const has = (leg: number, id: string) => tier(leg, id) != null
    const terrarum = day.legs.map((leg) =>
      leg.answers
        .filter((answer) => answer.tier === 4)
        .map((answer) => answer.countryId)
        .sort(),
    )
    expect(terrarum).toEqual([['CHL'], ['NLD'], ['FSM'], ['MUS'], ['LCA'], ['GUY'], ['CPV']])
    expect(new Set(terrarum.flat()).size).toBe(7)
    expect(day.legs[0].aside).toBe('Men’s World Cup hosts through 2026 count, including co-hosts.')
    expect(day.legs[1].aside).toBe('Hosts count, including countries that staged official matches.')
    expect(day.legs[2].aside).toBe('Commercial cocoa harvests count. A trial planting does not.')
    expect(day.legs[3].aside).toBe('Commercial Camellia sinensis tea counts. Herbal tea does not.')
    expect(day.legs[4].aside).toBeUndefined()
    expect(day.legs[5].aside).toBeUndefined()
    expect(day.legs[6].aside).toBe('A confirmed eruption since 2000 counts, including on a territory.')
    expect(day.legs[0].answers).toHaveLength(19)
    expect(has(0, 'CHL')).toBe(true)
    expect(has(0, 'NLD')).toBe(false)
    expect(tier(0, 'USA')).toBe(0)
    expect(tier(0, 'FRA')).toBe(1)
    expect(tier(0, 'ARG')).toBe(2)
    expect(tier(0, 'QAT')).toBe(3)
    expect(tier(0, 'CHL')).toBe(4)
    expect(day.legs[0].answers.find((answer) => answer.countryId === 'CHL')?.note).toBe(
      'Chile hosted the 1962 FIFA World Cup, and Brazil beat Czechoslovakia 3–1 in the final in Santiago.',
    )
    expect(day.legs[1].answers).toHaveLength(20)
    expect(has(1, 'NLD')).toBe(true)
    expect(has(1, 'USA')).toBe(false)
    expect(tier(1, 'IND')).toBe(0)
    expect(tier(1, 'NZL')).toBe(1)
    expect(tier(1, 'LKA')).toBe(2)
    expect(tier(1, 'GUY')).toBe(3)
    expect(tier(1, 'NLD')).toBe(4)
    expect(day.legs[1].answers.find((answer) => answer.countryId === 'NLD')?.note).toBe(
      'The Netherlands staged a 1999 Cricket World Cup match, when South Africa beat Kenya at the VRA Ground in Amstelveen.',
    )
    expect(day.legs[2].answers).toHaveLength(64)
    expect(has(2, 'FSM')).toBe(true)
    expect(has(2, 'GBR')).toBe(false)
    expect(tier(2, 'BRA')).toBe(0)
    expect(tier(2, 'GHA')).toBe(0)
    expect(tier(2, 'CIV')).toBe(1)
    expect(tier(2, 'TGO')).toBe(2)
    expect(tier(2, 'GRD')).toBe(3)
    expect(tier(2, 'FSM')).toBe(4)
    expect(day.legs[2].answers.find((answer) => answer.countryId === 'FSM')?.note).toBe(
      'FAO still records commercial cocoa-bean harvests in Micronesia, including 31 tonnes in 2025.',
    )
    expect(day.legs[3].answers).toHaveLength(52)
    expect(has(3, 'MUS')).toBe(true)
    expect(has(3, 'MNE')).toBe(false)
    expect(tier(3, 'IND')).toBe(0)
    expect(tier(3, 'KEN')).toBe(1)
    expect(tier(3, 'LKA')).toBe(2)
    expect(tier(3, 'BTN')).toBe(3)
    expect(tier(3, 'MUS')).toBe(4)
    expect(day.legs[3].answers.find((answer) => answer.countryId === 'MUS')?.note).toBe(
      'Bois Chéri has produced tea on Mauritius since the nineteenth century and still processes tea on the island.',
    )
    expect(day.legs[4].answers).toHaveLength(44)
    expect(has(4, 'LCA')).toBe(true)
    expect(has(4, 'CAN')).toBe(true)
    expect(has(4, 'ISL')).toBe(true)
    expect(has(4, 'NLD')).toBe(false)
    expect(tier(4, 'USA')).toBe(0)
    expect(tier(4, 'CAN')).toBe(1)
    expect(tier(4, 'IRL')).toBe(2)
    expect(tier(4, 'ISL')).toBe(3)
    expect(tier(4, 'LCA')).toBe(4)
    expect(day.legs[4].answers.find((answer) => answer.countryId === 'LCA')?.note).toBe(
      'Derek Walcott of Saint Lucia won the Nobel Prize in Literature in 1992 for poetry of great luminosity.',
    )
    expect(day.legs[5].answers).toHaveLength(50)
    expect(has(5, 'GUY')).toBe(true)
    expect(has(5, 'IND')).toBe(false)
    expect(has(5, 'SUR')).toBe(false)
    expect(tier(5, 'USA')).toBe(0)
    expect(tier(5, 'NLD')).toBe(1)
    expect(tier(5, 'IRL')).toBe(2)
    expect(tier(5, 'MLT')).toBe(3)
    expect(tier(5, 'GUY')).toBe(4)
    expect(day.legs[5].answers.find((answer) => answer.countryId === 'GUY')?.note).toBe(
      'Hard Rock Cafe Guyana is listed as an operating cafe on the official Hard Rock Cafe locations page.',
    )
    expect(day.legs[6].answers).toHaveLength(39)
    expect(has(6, 'CPV')).toBe(true)
    expect(has(6, 'CAN')).toBe(false)
    expect(tier(6, 'USA')).toBe(0)
    expect(tier(6, 'ISL')).toBe(2)
    expect(tier(6, 'TON')).toBe(3)
    expect(tier(6, 'CPV')).toBe(4)
    expect(day.legs[6].answers.find((answer) => answer.countryId === 'CPV')?.note).toBe(
      'Fogo erupted in Cape Verde in 2014 and sent lava through the villages of Chã das Caldeiras.',
    )
  })

  it('keeps the first expedition open on the first unlock day and locks the rest', () => {
    expect(unlockedChapterCount('2026-12-05')).toBe(1)
    expect(isUnlocked(CHAPTERS[0], '2026-12-05')).toBe(true)
    expect(isUnlocked(CHAPTERS[1], '2026-12-05')).toBe(false)
    expect(unlockedChapterCount('2026-12-06')).toBe(2)
  })
})
