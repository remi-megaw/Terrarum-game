import { describe, expect, it } from 'vitest'
import { COUNTRIES } from '../data/countries.ts'
import { COUNTRY_SHAPES } from './countryShapes.ts'

describe('country outlines', () => {
  it('has a closed outline for every country', () => {
    for (const country of COUNTRIES) {
      const outline = COUNTRY_SHAPES[country.id]?.[0]?.[0]
      expect(outline, country.id).toBeDefined()
      expect(outline.length).toBeGreaterThanOrEqual(6)
      expect(outline.length % 2).toBe(0)
    }
  })
})
