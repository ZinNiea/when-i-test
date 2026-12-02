import type { Answers, Score, TestDefinition } from './test-definition'

interface SupportingAnswer {
  questionId: string
  score: Score
}

interface TestResult {
  nickname: string
  summary: string
  supportingAnswers: SupportingAnswer[]
}

export function scoreTest(definition: TestDefinition, answers: Answers): TestResult {
  const supportingAnswers = definition.questions
    .filter((question) => question.behaviorId === 'first-suggestion')
    .map(({ id }) => {
      const score = answers[id]
      if (score === undefined) throw new Error(`Missing answer for ${id}`)
      return { questionId: id, score }
    })

  const first = supportingAnswers[0]
  if (!first) throw new Error('No questions for first-suggestion')

  let highest = first
  let lowest = first
  for (const answer of supportingAnswers) {
    if (answer.score > highest.score) highest = answer
    if (answer.score < lowest.score) lowest = answer
  }

  if (highest.score - lowest.score >= 2) {
    return {
      nickname: '장면마다 달라지는 제안',
      summary: '먼저 제안할 것 같다고 답한 정도가 장면에 따라 달랐어요. 아래는 제안할 가능성을 가장 높게, 그리고 가장 낮게 답한 장면이에요.',
      supportingAnswers: [highest, lowest],
    }
  }

  if (highest.score <= 3 && lowest.score <= 2) {
    return {
      nickname: '한 박자 기다리는 편',
      summary: '어느 장면에서도 먼저 제안할 가능성을 높게 보지 않았어요. 아래 답변들은 모두 같은 눈금이거나 한 칸 차이예요.',
      supportingAnswers,
    }
  }

  if (lowest.score >= 3 && highest.score >= 4) {
    return {
      nickname: '먼저 말을 꺼내는 편',
      summary: '장면이 바뀌어도 먼저 제안할 가능성을 반반이거나 그보다 높게 봤어요. 아래 답변들은 모두 같은 눈금이거나 한 칸 차이예요.',
      supportingAnswers,
    }
  }

  return {
    nickname: '반반쯤인 첫 제안',
    summary: '모든 장면에서 먼저 제안할지 반반이라고 답했어요.',
    supportingAnswers,
  }
}
