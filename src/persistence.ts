import { choices } from './test-definition'
import type { Answers, TestDefinition } from './test-definition'

export const attemptKey = 'when-i-attempt'

export interface Attempt {
  version: number
  step: number
  answers: Answers
}

export function loadAttempt(definition: TestDefinition): Attempt | null {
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

    const answers: Answers = {}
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

export function saveAttempt(attempt: Attempt): void {
  try {
    localStorage.setItem(attemptKey, JSON.stringify(attempt))
  } catch {
    // The current attempt remains available in React state.
  }
}

export function clearAttempt(): void {
  try {
    localStorage.removeItem(attemptKey)
  } catch {
    // Starting over still replaces the attempt in React state.
  }
}
