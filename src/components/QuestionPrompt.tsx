type QuestionPromptProps = {
  id: string
  prompt: string
  aside?: string
}

export function QuestionPrompt({ id, prompt, aside }: QuestionPromptProps) {
  return (
    <p id={id} className="question-panel">
      {prompt}
      {aside ? <span className="question-aside"> ({aside})</span> : null}
    </p>
  )
}
