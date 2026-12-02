(() => {
  const { questions, version } = testDefinition
  const byId = (id) => document.getElementById(id)
  const screens = ['start', 'question', 'result']
  const form = byId('question-form')
  const previous = byId('previous')
  const next = byId('next')
  const status = byId('copy-status')
  const shareInput = byId('share-url')
  let attempt = loadAttempt(testDefinition)

  function showScreen(screen) {
    for (const id of screens) byId(id).hidden = id !== screen
  }

  const radios = choices.map(({ score, label }) => {
    const choice = byId('choice-template').content.cloneNode(true)
    const input = choice.querySelector('input')
    input.value = score
    choice.querySelector('span').textContent = label
    byId('choices').append(choice)
    return input
  })

  function showQuestion() {
    const { step, answers } = attempt
    const question = questions[step]
    const title = byId('question-title')
    byId('progress-label').textContent = `${questions.length}문항 중 ${step + 1}번째`
    byId('test-progress').value = step + 1
    title.textContent = question.contextLabel
    byId('question-prompt').textContent = question.prompt
    for (const radio of radios) radio.checked = Number(radio.value) === answers[question.id]
    previous.disabled = step === 0
    next.disabled = answers[question.id] === undefined
    next.textContent = step === questions.length - 1 ? '결과 보기' : '다음'
    showScreen('question')
    title.focus()
  }

  function showResult() {
    const result = scoreTest(testDefinition, attempt.answers)
    const nickname = byId('nickname')
    nickname.textContent = result.nickname
    byId('summary').textContent = result.summary
    byId('evidence').replaceChildren(...result.supportingAnswers.map(({ questionId, score }) => {
      const item = byId('evidence-template').content.cloneNode(true)
      const question = questions.find(({ id }) => id === questionId)
      item.querySelector('h3').textContent = question.contextLabel
      item.querySelector('p').textContent = question.prompt
      item.querySelector('.answer').textContent = choices.find((choice) => choice.score === score).label
      return item
    }))
    status.hidden = true
    shareInput.hidden = true
    showScreen('result')
    nickname.focus()
  }

  function startOver() {
    clearAttempt()
    attempt = { version, step: 0, answers: {} }
    saveAttempt(attempt)
    showQuestion()
  }

  form.addEventListener('change', (event) => {
    attempt.answers[questions[attempt.step].id] = Number(event.target.value)
    saveAttempt(attempt)
    next.disabled = false
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (attempt.answers[questions[attempt.step].id] === undefined) return
    attempt.step += 1
    saveAttempt(attempt)
    if (attempt.step === questions.length) showResult()
    else showQuestion()
  })

  previous.addEventListener('click', () => {
    attempt.step -= 1
    saveAttempt(attempt)
    showQuestion()
  })

  byId('begin').addEventListener('click', startOver)
  byId('resume').addEventListener('click', showQuestion)
  byId('retake').addEventListener('click', startOver)

  byId('copy').addEventListener('click', async () => {
    const url = new URL(location.href)
    url.search = ''
    url.hash = ''
    try {
      if (url.protocol === 'file:') {
        status.textContent = '로컬 파일을 열었어요. 공유하려면 웹에 올린 뒤 그 주소를 보내 주세요.'
        status.hidden = false
        return
      }
      await navigator.clipboard.writeText(url.href)
      shareInput.hidden = true
      status.textContent = '테스트 주소를 복사했어요.'
    } catch {
      status.textContent = '자동으로 복사하지 못했어요. 아래 주소를 직접 복사해 주세요.'
      shareInput.value = url.href
      shareInput.hidden = false
      shareInput.focus()
      shareInput.select()
    }
    status.hidden = false
  })
  shareInput.addEventListener('focus', () => shareInput.select())

  byId('question-count').textContent = questions.length
  byId('test-progress').max = questions.length
  if (attempt?.step === questions.length) {
    showResult()
  } else if (attempt) {
    byId('resume').hidden = false
    byId('begin').className = 'secondary'
    byId('begin').textContent = '처음부터 다시 하기'
  }
})()
