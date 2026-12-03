const TOTAL_STEPS = 4

export interface Step {
  current: number
  label: string
}

export function StepIndicator({ current, label }: Step) {
  const caption = `Passo ${current} de ${TOTAL_STEPS}: ${label}`

  return (
    <div className="steps" role="img" aria-label={caption}>
      <div className="steps__segments">
        {Array.from({ length: TOTAL_STEPS }, (_, index) => (
          <i
            key={index}
            className={`steps__segment ${index < current ? 'steps__segment--reached' : ''}`}
          />
        ))}
      </div>
      <p className="steps__caption">
        Passo {current} de {TOTAL_STEPS}: <b>{label}</b>
      </p>
    </div>
  )
}
