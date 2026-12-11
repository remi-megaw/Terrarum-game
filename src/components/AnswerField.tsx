import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'

type AnswerFieldProps = {
  labelledBy: string
  disabled?: boolean
  shakeKey?: number
  buttonLabel?: string
  placeholder?: string
  onSubmit?: (answer: string) => void
}

export function AnswerField({
  labelledBy,
  disabled = false,
  shakeKey = 0,
  buttonLabel = 'TREK',
  placeholder = 'Place',
  onSubmit,
}: AnswerFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const openedAt = useRef(shakeKey)
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [shake, setShake] = useState(false)

  useLayoutEffect(() => {
    if (disabled) return
    inputRef.current?.focus()
  }, [disabled])

  useEffect(() => {
    if (!shake) return
    const id = window.setTimeout(() => setShake(false), 180)
    return () => window.clearTimeout(id)
  }, [shake])

  useEffect(() => {
    if (shakeKey === openedAt.current) return
    openedAt.current = shakeKey
    setInvalid(true)
    setShake(false)
    inputRef.current?.focus()
    window.requestAnimationFrame(() => setShake(true))
  }, [shakeKey])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const answer = value.trim()
    if (!answer) {
      setInvalid(true)
      setShake(false)
      window.requestAnimationFrame(() => setShake(true))
      return
    }
    setInvalid(false)
    setValue('')
    onSubmit?.(answer)
  }

  return (
    <form className={shake ? 'answer-form is-shaking' : 'answer-form'} onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        id="country-answer"
        name="country"
        aria-labelledby={labelledBy}
        aria-invalid={invalid}
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="send"
        maxLength={60}
        placeholder={placeholder}
        spellCheck={false}
        disabled={disabled}
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          if (invalid) setInvalid(false)
        }}
      />
      <button type="submit" className="pixel-button" disabled={disabled}>
        {buttonLabel}
      </button>
    </form>
  )
}
