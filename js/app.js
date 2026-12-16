// Vyer och händelser. Enda filen som rör DOM.
// All text skrivs med textContent: även en nyckel som går att läsa är opålitlig indata.

import { aliasProblem, createKey, normalizeAlias, readKey } from './certificate.js';
import { AREAS, QUIZ_SIZE, createQuiz, grade, requiredCorrect, sum } from './quiz.js';

const $ = id => document.getElementById(id);
const views = ['start', 'quiz', 'result', 'validate'].map($);

let bank;
let attempt; // { alias, quiz, startedAt } medan ett prov pågår
let step = 'start'; // var i provet deltagaren är, även när chefens vy visas

// --- Vyer ---

function show(id, moveFocus = true) {
  for (const view of views) view.hidden = view.id !== id;
  for (const link of document.querySelectorAll('nav li a')) {
    if ((link.hash === '#validera') === (id === 'validate')) link.ariaCurrent = 'page';
    else link.removeAttribute('aria-current');
  }
  if (moveFocus) $(`${id}-title`).focus();
}

function showStep(id) {
  step = id;
  show(id);
}

function route(moveFocus = true) {
  show(location.hash === '#validera' ? 'validate' : step, moveFocus);
}

// --- Prov ---

$('alias').addEventListener('input', () => $('alias').setCustomValidity(''));

$('start-form').addEventListener('submit', event => {
  event.preventDefault();
  const problem = aliasProblem($('alias').value);
  if (problem) {
    $('alias').setCustomValidity(problem);
    $('alias').reportValidity();
    return;
  }
  $('confirm-alias').textContent = normalizeAlias($('alias').value);
  $('confirm').returnValue = '';
  $('confirm').showModal();
});

$('confirm').addEventListener('close', () => {
  if ($('confirm').returnValue === 'start') startQuiz($('confirm-alias').textContent);
});

function startQuiz(alias) {
  const quiz = createQuiz(bank.questions);
  $('questions').replaceChildren(...quiz.map(renderQuestion));
  $('quiz-error').textContent = '';
  showStep('quiz');
  attempt = { alias, quiz, startedAt: new Date() };
}

function renderQuestion(question, questionIndex) {
  const fragment = $('question-template').content.cloneNode(true);
  fragment.querySelector('legend').textContent = `${questionIndex + 1}. ${question.text}`;
  fragment.querySelector('fieldset').append(...question.options.map((option, optionIndex) => {
    const label = $('option-template').content.cloneNode(true);
    const input = label.querySelector('input');
    input.name = `q${questionIndex}`;
    input.value = optionIndex;
    label.querySelector('span').textContent = option.text;
    return label;
  }));
  return fragment;
}

$('quiz-form').addEventListener('change', () => { $('quiz-error').textContent = ''; });

$('quiz-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!attempt) return;
  const { alias, quiz, startedAt } = attempt;
  const data = new FormData($('quiz-form'));

  // Egen kontroll i stället för webbläsarens: Firefox felruta sväljer nästa klick,
  // så att ett svar kan gå förlorat.
  const missing = quiz.flatMap((_, i) => (data.has(`q${i}`) ? [] : [i]));
  $('quiz-error').textContent = missing.length
    ? `Du har inte svarat på fråga ${new Intl.ListFormat('sv').format(missing.map(i => `${i + 1}`))}.`
    : '';
  if (missing.length) {
    $('quiz-form').elements[`q${missing[0]}`][0].focus();
    return;
  }

  attempt = undefined; // hindrar dubbel inlämning
  const finishedAt = new Date();
  const answers = quiz.map((_, i) => Number(data.get(`q${i}`)));
  const result = grade(quiz, answers);

  $('result-title').textContent = result.passed ? 'Godkänd' : 'Inte godkänd';
  $('result-score').textContent = `Du hade ${result.correct} av ${result.total} rätt.`;
  $('key-output').value = result.passed
    ? await createKey({ alias, startedAt, finishedAt, areas: result.areas, bankVersion: bank.version })
    : '';
  $('result-key').hidden = !result.passed;
  $('result-next').textContent = nextStep(result);
  renderReview(quiz, answers);
  showStep('result');
});

function nextStep({ passed, correct, total }) {
  if (correct === total) return 'Bra jobbat! Lämna nyckeln till din chef.';
  if (passed) return 'Lämna nyckeln till din chef. Läs också igenom det du missade, så att du har det med dig när du använder AI i arbetet.';
  return `För att bli godkänd behöver du minst ${requiredCorrect(total)} rätt. Läs igenom det du missade här nedanför och gör sedan ett nytt prov. Du kan försöka så många gånger du vill.`;
}

// --- Uppföljning ---

function renderReview(quiz, answers) {
  const isCorrect = (question, i) => question.options[answers[i]].correct;
  const render = (question, i) => renderFeedback(question, question.options[answers[i]]);
  const missed = quiz.flatMap((question, i) => (isCorrect(question, i) ? [] : [render(question, i)]));
  const correct = quiz.flatMap((question, i) => (isCorrect(question, i) ? [render(question, i)] : []));
  $('missed-list').replaceChildren(...missed);
  $('missed').hidden = !missed.length;
  $('correct-list').replaceChildren(...correct);
  $('correct').hidden = !correct.length;
  $('correct').open = false;
}

function renderFeedback(question, chosen) {
  const fragment = $('review-template').content.cloneNode(true);
  const field = name => fragment.querySelector(`[data-field="${name}"]`);
  fragment.querySelector('h4').textContent = question.text;
  if (chosen.correct) {
    field('answer').remove();
    field('feedback').remove();
  } else {
    field('answer').querySelector('span').textContent = chosen.text;
    field('feedback').textContent = chosen.feedback;
  }
  field('correct').querySelector('span').textContent = question.options.find(({ correct }) => correct).text;
  field('explanation').textContent = question.explanation;
  field('role').querySelector('span').textContent = question.role;
  fragment.querySelector('a').href = question.source.url;
  fragment.querySelector('a').textContent = question.source.title;
  return fragment;
}

$('restart').addEventListener('click', () => showStep('start'));

// --- Läs nyckel ---

const STATUS = {
  valid: {
    title: 'Nyckeln är giltig',
    text: 'Kontrollera att kännetecknet stämmer på den som gav dig nyckeln innan du aktiverar kontot. Är du osäker på vem det är, be personen göra om provet.',
  },
  expired: {
    title: 'Nyckeln har gått ut',
    text: 'Provet gjordes för mer än 12 månader sedan och behöver göras om.',
  },
  invalid: {
    title: 'Nyckeln är ogiltig',
    text: 'Kontrollera att hela nyckeln är kopierad, från AIK1 till sista tecknet. Hjälper det inte behöver du få en ny nyckel.',
  },
};

$('key-input').addEventListener('input', () => $('validate-output').replaceChildren());

$('validate-form').addEventListener('submit', async event => {
  event.preventDefault();
  const text = $('key-input').value;
  const certificate = await readKey(text);
  // Visa inte ett gammalt svar om fältet hann ändras.
  if (text === $('key-input').value) $('validate-output').replaceChildren(renderCertificate(certificate));
});

function renderCertificate(certificate) {
  const fragment = $('certificate-template').content.cloneNode(true);
  fragment.querySelector('h3').textContent = STATUS[certificate.status].title;
  fragment.querySelector('p').textContent = STATUS[certificate.status].text;
  if (certificate.status === 'invalid') {
    fragment.querySelector('dl').remove();
    return fragment;
  }

  const field = name => fragment.querySelector(`[data-field="${name}"]`);
  const setTime = (name, options) => {
    field(name).dateTime = certificate[name].toISOString();
    field(name).textContent = certificate[name].toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm', ...options });
  };
  const { correct, total } = sum(certificate.areas);
  field('alias').textContent = certificate.alias;
  setTime('startedAt', { dateStyle: 'long', timeStyle: 'medium' });
  setTime('finishedAt', { dateStyle: 'long', timeStyle: 'medium' });
  setTime('expiresAt', { dateStyle: 'long' });
  field('duration').textContent = formatDuration(certificate.finishedAt - certificate.startedAt);
  field('score').textContent = `${correct} av ${total} rätt (${Math.round(correct / total * 100)} %)`;
  field('areas').append(...certificate.areas.flatMap((area, i) => {
    if (!area.total) return [];
    const item = document.createElement('li');
    item.textContent = `${AREAS[i].name}: ${area.correct} av ${area.total}`;
    return [item];
  }));
  return fragment;
}

function formatDuration(milliseconds) {
  if (milliseconds < 0) return 'Okänd, datorns klocka ändrades under provet';
  const seconds = Math.round(milliseconds / 1000);
  return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}

// --- Start ---

addEventListener('hashchange', () => route());

try {
  const response = await fetch('data/questions.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  bank = await response.json();
  $('start-count').textContent = Math.min(QUIZ_SIZE, bank.questions.length);
  $('bank-count').textContent = bank.questions.length;
} catch (error) {
  console.error(error);
  $('start-form').replaceChildren('Frågorna kunde inte laddas. Ladda om sidan och försök igen.');
}
route(false);
