import { RARITY_LEVELS } from '../game/scoring.ts'

export function RarityScale() {
  return (
    <ol className="rarity-scale" aria-label="Rarity, from common to rarest">
      {RARITY_LEVELS.map((tier) => (
        <li
          key={tier.id}
          className="rarity-tier"
          style={{ borderTopColor: tier.swatch, color: tier.swatch }}
        >
          <span className="rarity-name">{tier.name}</span>
          <span className="rarity-rank">{tier.points}</span>
        </li>
      ))}
    </ol>
  )
}
