const questions = [
  {
    question: '1리터는 몇 밀리리터일까요?',
    answers: ['100mL', '500mL', '1,000mL', '10,000mL'],
    correct: 2,
    explanation: '1리터는 1,000밀리리터예요. 물병 용량을 볼 때 자주 쓰는 단위죠.'
  },
  {
    question: '1시간은 몇 분일까요?',
    answers: ['30분', '60분', '90분', '100분'],
    correct: 1,
    explanation: '1시간은 60분이에요. 30분이 두 번 지나면 1시간이 됩니다.'
  },
  {
    question: '해가 뜨는 방향은 어디일까요?',
    answers: ['동쪽', '서쪽', '남쪽', '북쪽'],
    correct: 0,
    explanation: '해는 동쪽에서 떠서 서쪽으로 지는 것처럼 보여요.'
  },
  {
    question: '윤년은 1년이 며칠일까요?',
    answers: ['364일', '365일', '366일', '367일'],
    correct: 2,
    explanation: '윤년에는 2월 29일이 있어 평년보다 하루 긴 366일이에요.'
  },
  {
    question: '1킬로미터는 몇 미터일까요?',
    answers: ['100m', '500m', '1,000m', '10,000m'],
    correct: 2,
    explanation: '1킬로미터는 1,000미터예요. 먼 거리를 잴 때 편리한 단위예요.'
  }
];

const screens = {
  start: document.getElementById('start-screen'),
  quiz: document.getElementById('quiz-screen'),
  result: document.getElementById('result-screen')
};
const startButton = document.getElementById('start-button');
const nextButton = document.getElementById('next-button');
const restartButton = document.getElementById('restart-button');
const answerList = document.getElementById('answer-list');
const feedback = document.getElementById('feedback');
const questionTitle = document.getElementById('question-title');
const progressTrack = document.querySelector('.progress-track');
const progressFill = document.getElementById('progress-fill');

let currentIndex = 0;
let choices = [];

function showScreen(name) {
  for (const [key, screen] of Object.entries(screens)) screen.hidden = key !== name;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function startQuiz() {
  currentIndex = 0;
  choices = [];
  showScreen('quiz');
  renderQuestion();
}

function renderQuestion() {
  const item = questions[currentIndex];
  document.getElementById('question-counter').textContent = `문제 ${currentIndex + 1} / ${questions.length}`;
  document.getElementById('score-indicator').textContent = `현재 ${choices.filter((choice, index) => choice === questions[index].correct).length}개 정답`;
  progressTrack.setAttribute('aria-valuemax', String(questions.length));
  progressTrack.setAttribute('aria-valuenow', String(currentIndex));
  progressFill.style.width = `${currentIndex / questions.length * 100}%`;
  questionTitle.textContent = item.question;
  answerList.replaceChildren();

  item.answers.forEach((answer, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer';
    const letter = document.createElement('span');
    letter.className = 'answer-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = String.fromCharCode(65 + index);
    const label = document.createElement('span');
    label.textContent = answer;
    button.append(letter, label);
    button.addEventListener('click', () => chooseAnswer(index));
    answerList.append(button);
  });

  feedback.hidden = true;
  feedback.replaceChildren();
  nextButton.hidden = true;
  nextButton.innerHTML = currentIndex === questions.length - 1 ? '결과 보기 <span aria-hidden="true">→</span>' : '다음 문제 <span aria-hidden="true">→</span>';
  questionTitle.focus();
}

function chooseAnswer(index) {
  if (choices.length !== currentIndex) return;
  const item = questions[currentIndex];
  choices.push(index);
  const correct = index === item.correct;

  for (const [answerIndex, button] of [...answerList.children].entries()) {
    button.disabled = true;
    if (answerIndex === item.correct) button.classList.add('correct');
    else if (answerIndex === index) button.classList.add('incorrect');
    else button.classList.add('muted');
  }

  feedback.className = `feedback ${correct ? 'good' : 'bad'}`;
  const heading = document.createElement('strong');
  heading.textContent = correct ? '정답이에요! ✨' : `아쉬워요! 정답은 ${item.answers[item.correct]}예요.`;
  const detail = document.createElement('p');
  detail.textContent = item.explanation;
  feedback.append(heading, detail);
  feedback.hidden = false;
  nextButton.hidden = false;
  document.getElementById('score-indicator').textContent = `현재 ${choices.filter((choice, answerIndex) => choice === questions[answerIndex].correct).length}개 정답`;
  progressTrack.setAttribute('aria-valuenow', String(currentIndex + 1));
  progressFill.style.width = `${(currentIndex + 1) / questions.length * 100}%`;
}

function showResult() {
  const score = choices.filter((choice, index) => choice === questions[index].correct).length;
  const grade = score <= 1
    ? { title: '상식 새싹', emoji: '🌱', message: '새로운 사실을 알아가는 중! 한 번 더 도전해 보세요.' }
    : score <= 3
      ? { title: '상식 탐험가', emoji: '🧭', message: '호기심이 반짝이는 탐험가예요. 조금만 더 가볼까요?' }
      : { title: '상식 달인', emoji: '🏆', message: '생활 상식이 척척! 오늘의 퀴즈를 멋지게 마쳤어요.' };

  document.getElementById('result-emoji').textContent = grade.emoji;
  document.getElementById('result-title').textContent = grade.title;
  document.getElementById('result-message').textContent = grade.message;
  document.getElementById('final-score').textContent = String(score);

  const reviewList = document.getElementById('review-list');
  reviewList.replaceChildren();
  questions.forEach((item, index) => {
    const correct = choices[index] === item.correct;
    const entry = document.createElement('li');
    entry.className = 'review-item';
    const top = document.createElement('div');
    top.className = 'review-item-top';
    const badge = document.createElement('span');
    badge.className = `review-badge ${correct ? 'good' : 'bad'}`;
    badge.textContent = correct ? '정답' : '오답';
    const title = document.createElement('span');
    title.className = 'review-question';
    title.textContent = `${index + 1}. ${item.question}`;
    top.append(badge, title);
    const answer = document.createElement('p');
    answer.className = 'review-answer';
    const answerLabel = document.createElement('strong');
    answerLabel.textContent = `정답: ${item.answers[item.correct]}`;
    answer.append(answerLabel);
    if (!correct) answer.append(document.createTextNode(` · 내 답: ${item.answers[choices[index]]}`));
    const explanation = document.createElement('p');
    explanation.className = 'review-explanation';
    explanation.textContent = item.explanation;
    entry.append(top, answer, explanation);
    reviewList.append(entry);
  });

  showScreen('result');
  document.getElementById('result-title').focus();
}

startButton.addEventListener('click', startQuiz);
restartButton.addEventListener('click', startQuiz);
nextButton.addEventListener('click', () => {
  if (choices.length !== currentIndex + 1) return;
  if (currentIndex === questions.length - 1) showResult();
  else {
    currentIndex += 1;
    renderQuestion();
  }
});
