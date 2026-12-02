import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { clearAttempt, loadAttempt, saveAttempt } from './persistence'
import type { Attempt } from './persistence'
import { scoreTest } from './scoring'
import { choices, testDefinition } from './test-definition'
import type { Question, Score } from './test-definition'
import './style.css'

const { questions, version } = testDefinition

function StartScreen({ canResume, onResume, onStart }: {
  canResume: boolean
  onResume: () => void
  onStart: () => void
}) {
  return (
    <section className="panel start">
      <div className="start-content">
        <p className="eyebrow">일상 속 나의 선택</p>
        <h1>같은 나도, 상황이 바뀌면 어떻게 달라질까?</h1>
        <p className="intro">아무도 먼저 제안하지 않을 때, 나는 어떻게 할까요? 서로 다른 {questions.length}가지 장면을 떠올리고, 평소의 나와 가장 가까운 답을 골라 보세요.</p>
        <div className="actions start-actions">
          {canResume && <button className="primary" onClick={onResume}>이어서 하기 <span aria-hidden="true">→</span></button>}
          <button className={canResume ? 'secondary' : 'primary'} onClick={onStart}>
            {canResume ? '처음부터 다시 하기' : <>테스트 시작 <span aria-hidden="true">→</span></>}
          </button>
        </div>
      </div>
      <div className="art" aria-hidden="true">
        <div className="speech speech-back"><i /><i /><i /></div>
        <div className="speech speech-front"><i /><i /><i /></div>
        <span className="spark spark-top">✦</span>
        <span className="spark spark-bottom">✧</span>
      </div>
    </section>
  )
}

function QuestionScreen({ question, step, answer, onAnswer, onMove }: {
  question: Question
  step: number
  answer: Score | undefined
  onAnswer: (score: Score) => void
  onMove: (direction: -1 | 1) => void
}) {
  return (
    <section className="panel">
      <div className="progress">
        <label htmlFor="test-progress">{questions.length}문항 중 {step + 1}번째</label>
        <progress id="test-progress" max={questions.length} value={step + 1} />
      </div>
      <h1 className="question-title" data-screen-heading tabIndex={-1}>{question.contextLabel}</h1>
      <form onSubmit={(event) => {
        event.preventDefault()
        if (answer !== undefined) onMove(1)
      }}>
        <fieldset>
          <legend>{question.prompt}</legend>
          <div className="choices">
            {choices.map(({ score, label }) => (
              <label className="choice" key={score}>
                <input
                  type="radio"
                  name={question.id}
                  value={score}
                  checked={answer === score}
                  onChange={() => onAnswer(score)}
                  required
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="actions question-actions">
          <button className="secondary" type="button" disabled={step === 0} onClick={() => onMove(-1)}>이전</button>
          <button className="primary" type="submit" disabled={answer === undefined}>
            {step === questions.length - 1 ? '결과 보기' : '다음'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </section>
  )
}

function ResultScreen({ answers, onRetake }: {
  answers: Attempt['answers']
  onRetake: () => void
}) {
  const result = scoreTest(testDefinition, answers)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>('idle')
  const urlInput = useRef<HTMLInputElement>(null)
  const { origin, pathname } = window.location
  const shareUrl = origin + pathname

  useEffect(() => {
    if (copyStatus === 'fallback') {
      urlInput.current?.focus()
      urlInput.current?.select()
    }
  }, [copyStatus])

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('fallback')
      urlInput.current?.focus()
      urlInput.current?.select()
    }
  }

  return (
    <section className="panel">
      <p className="eyebrow">나의 테스트 결과</p>
      <h1 data-screen-heading tabIndex={-1}>{result.nickname}</h1>
      <p className="intro">{result.summary}</p>
      <h2 className="answer-heading">결과에 반영된 답변</h2>
      <ul className="evidence">
        {result.supportingAnswers.map(({ questionId, score }) => {
          const question = questions.find(({ id }) => id === questionId)
          return (
            <li key={questionId}>
              <h3>{question?.contextLabel}</h3>
              <p>{question?.prompt}</p>
              <span className="answer">{choices.find((choice) => choice.score === score)?.label}</span>
            </li>
          )
        })}
      </ul>
      <div className="actions">
        <button className="primary" onClick={copyUrl}>테스트 주소 복사</button>
        <button className="secondary" onClick={onRetake}>다시 하기</button>
      </div>
      <div role="status">
        {copyStatus === 'copied' && <p className="status">테스트 주소를 복사했어요.</p>}
        {copyStatus === 'fallback' && <p className="status">자동으로 복사하지 못했어요. 아래 주소를 직접 복사해 주세요.</p>}
      </div>
      {copyStatus === 'fallback' && (
        <input className="share-url" ref={urlInput} type="url" aria-label="테스트 주소" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
      )}
    </section>
  )
}

function App() {
  const [flow, setFlow] = useState(() => {
    const attempt = loadAttempt(testDefinition)
    return { attempt, active: attempt?.step === questions.length }
  })
  const main = useRef<HTMLElement>(null)
  const step = flow.active ? flow.attempt?.step : undefined

  useEffect(() => {
    main.current?.querySelector<HTMLElement>('[data-screen-heading]')?.focus()
  }, [step])

  function updateAttempt(attempt: Attempt) {
    saveAttempt(attempt)
    setFlow({ attempt, active: true })
  }

  function startOver() {
    clearAttempt()
    updateAttempt({ version, step: 0, answers: {} })
  }

  const { attempt, active } = flow
  const question = attempt && questions[attempt.step]
  let screen
  if (!active || !attempt) {
    screen = (
      <StartScreen
        canResume={attempt !== null}
        onResume={() => setFlow({ attempt, active: true })}
        onStart={startOver}
      />
    )
  } else if (question) {
    screen = (
      <QuestionScreen
        key={question.id}
        question={question}
        step={attempt.step}
        answer={attempt.answers[question.id]}
        onAnswer={(score) => updateAttempt({
          ...attempt,
          answers: { ...attempt.answers, [question.id]: score },
        })}
        onMove={(direction) => updateAttempt({ ...attempt, step: attempt.step + direction })}
      />
    )
  } else {
    screen = <ResultScreen answers={attempt.answers} onRetake={startOver} />
  }

  return (
    <div className="shell">
      <header className="brand"><span className="brand-mark" aria-hidden="true">✦</span> <span lang="en">When I…</span></header>
      <main ref={main}>{screen}</main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
