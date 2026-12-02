const attemptKey = 'when-i-attempt'

function loadAttempt(definition) {
  try {
    const stored = localStorage.getItem(attemptKey)
    if (!stored) return null

    const attempt = JSON.parse(stored)
    if (
      attempt?.version !== definition.version ||
      !Number.isInteger(attempt.step) ||
      attempt.step < 0 ||
      attempt.step > definition.questions.length ||
      !attempt.answers ||
      typeof attempt.answers !== 'object' ||
      Array.isArray(attempt.answers)
    ) {
      return null
    }

    const answers = {}
    for (const [index, question] of definition.questions.entries()) {
      const storedScore = Object.hasOwn(attempt.answers, question.id)
        ? attempt.answers[question.id]
        : undefined
      const choice = choices.find(({ score }) => score === storedScore)
      if (choice) {
        answers[question.id] = choice.score
      } else if (storedScore !== undefined || index < attempt.step) {
        return null
      }
    }
    return { version: definition.version, step: attempt.step, answers }
  } catch {
    return null
  }
}

function saveAttempt(attempt) {
  try {
    localStorage.setItem(attemptKey, JSON.stringify(attempt))
  } catch {
    // The current attempt remains available in React state.
  }
}

function clearAttempt() {
  try {
    localStorage.removeItem(attemptKey)
  } catch {
    // Starting over still replaces the attempt in React state.
  }
}
