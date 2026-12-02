export const choices = [
  { score: 1, label: '전혀 그럴 것 같지 않다' },
  { score: 2, label: '별로 그럴 것 같지 않다' },
  { score: 3, label: '반반이다' },
  { score: 4, label: '조금 그럴 것 같다' },
  { score: 5, label: '매우 그럴 것 같다' },
] as const

export type Score = (typeof choices)[number]['score']
export type Answers = Partial<Record<string, Score>>

export interface Question {
  id: string
  behaviorId: string
  contextId: string
  contextLabel: string
  prompt: string
}

export interface TestDefinition {
  version: number
  questions: readonly [Question, ...Question[]]
}

export const testDefinition: TestDefinition = {
  version: 1,
  questions: [
    {
      id: 'friends-lunch',
      behaviorId: 'first-suggestion',
      contextId: 'close-friends',
      contextLabel: '친한 친구와의 점심',
      prompt: '친한 친구들과 점심을 먹으려는데 아직 아무도 갈 식당을 제안하지 않았어요. 내가 먼저 “역 앞에 있는 국숫집은 어때?”처럼 구체적인 제안을 할 것 같나요?',
    },
    {
      id: 'new-group-route',
      behaviorId: 'first-suggestion',
      contextId: 'new-acquaintances',
      contextLabel: '처음 만난 사람들과의 산책',
      prompt: '동네 산책 모임에서 오늘 처음 만난 사람들과 어디로 걸을지 정해야 해요. 아직 아무도 코스를 제안하지 않았어요. 내가 먼저 “하천을 따라 다리까지 걸어 볼까요?”처럼 구체적인 제안을 할 것 같나요?',
    },
    {
      id: 'team-welcome',
      behaviorId: 'first-suggestion',
      contextId: 'coworkers',
      contextLabel: '동료들과의 회의',
      prompt: '팀 회의에서 새로 온 동료를 어떻게 맞이할지 이야기하고 있어요. 아직 아무도 아이디어를 내지 않았어요. 내가 먼저 “금요일 점심에 다 같이 근처 식당에 가면 어때요?”처럼 구체적인 제안을 할 것 같나요?',
    },
    {
      id: 'family-rain',
      behaviorId: 'first-suggestion',
      contextId: 'family',
      contextLabel: '가족과의 주말 외출',
      prompt: '갑자기 비가 와서 가족과 가려던 야외 나들이를 바꿔야 해요. 아직 아무도 다른 계획을 제안하지 않았어요. 내가 먼저 “근처 미술관에 가 볼까?”처럼 구체적인 제안을 할 것 같나요?',
    },
  ],
}
