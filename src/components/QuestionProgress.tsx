type QuestionProgressProps = {
  current: number
  total: number
  complete?: boolean
  colors?: readonly (string | null)[]
}

export function QuestionProgress({ current, total, complete = false, colors = [] }: QuestionProgressProps) {
  return (
    <div className="progress flight-progress">
      <p className="progress-label">{current > 0 && !complete ? `FLIGHT ${current}` : 'ORBIT'}</p>
      <ol className="pips" aria-label="Flight progress">
        {Array.from({ length: total }, (_, index) => {
          const number = index + 1
          const answered = index < colors.length || complete
          const state = answered ? 'done' : number === current ? 'current' : 'upcoming'
          const detail = state === 'current' ? 'current' : state === 'done' ? 'complete' : 'upcoming'
          const color = colors[index]
          return (
            <li
              key={number}
              className="pip"
              data-state={state}
              style={color ? { background: color } : undefined}
              aria-current={state === 'current' ? 'step' : undefined}
              aria-label={`Flight ${number}, ${detail}`}
            />
          )
        })}
      </ol>
    </div>
  )
}
