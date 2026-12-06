import type { Sprite } from '../data/sprites.ts'

type PixelSpriteProps = {
  sprite: Sprite
  scale?: number
  className?: string
}

export function PixelSprite({ sprite, scale = 1, className }: PixelSpriteProps) {
  const width = sprite.rows[0]?.length ?? 0
  const height = sprite.rows.length
  const rects = []

  for (let y = 0; y < height; y += 1) {
    const row = sprite.rows[y] ?? ''
    for (let x = 0; x < width; x += 1) {
      const key = row[x]
      if (!key || key === '.') continue
      const fill = sprite.palette[key]
      if (!fill) continue
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />)
    }
  }

  return (
    <svg
      className={className ? `pixel-sprite ${className}` : 'pixel-sprite'}
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  )
}
