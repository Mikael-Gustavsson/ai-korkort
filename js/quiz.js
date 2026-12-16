// Urval och rättning. Ingen DOM här, så att koden kan testas i Node.

export const PASS_RATIO = 0.8;

// Antal frågor per prov. Fem i demon, 20 när frågebanken är klar (F-03).
export const QUIZ_SIZE = 5;

// Ordningen ingår i nyckelns format (en byte per område). Ändras den måste
// formatversionen i certificate.js höjas.
export const AREAS = [
  { id: 'grunder', name: 'AI-grunder, felkällor och begränsningar' },
  { id: 'ansvar', name: 'Ansvar, AI-policy och mänsklig kontroll' },
  { id: 'dataskydd', name: 'Dataskydd (GDPR)' },
  { id: 'sekretess', name: 'Sekretess och informationssäkerhet' },
  { id: 'ai-forordningen', name: 'AI-förordningen' },
  { id: 'offentlighet', name: 'Offentlighet, arkiv och förvaltningsrätt' },
  { id: 'ovrigt', name: 'Upphovsrätt, etik, upphandling och arbetsrätt' },
];

// Slumpat heltal 0..max-1. Värden som skulle ge snedfördelning kastas.
function randomInt(max) {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const value = new Uint32Array(1);
  do crypto.getRandomValues(value); while (value[0] >= limit);
  return value[0] % max;
}

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Slumpar frågor ur hela banken. Fördelning per område (F-03) kräver fler frågor.
export function createQuiz(questions, size = QUIZ_SIZE) {
  return shuffle(questions).slice(0, size).map(question => ({
    ...question,
    options: shuffle(question.options.map((option, index) => ({
      ...option,
      correct: index === question.correct,
    }))),
  }));
}

export function requiredCorrect(total) {
  return Math.ceil(total * PASS_RATIO);
}

// answers[i] är index för valt alternativ i quiz[i].
export function grade(quiz, answers) {
  const areas = AREAS.map(({ id }) => {
    const results = quiz
      .map((question, i) => ({ area: question.area, correct: question.options[answers[i]]?.correct === true }))
      .filter(({ area }) => area === id);
    return { correct: results.filter(({ correct }) => correct).length, total: results.length };
  });
  const score = sum(areas);
  return { ...score, areas, passed: score.total > 0 && score.correct >= requiredCorrect(score.total) };
}

export function sum(areas) {
  return {
    correct: areas.reduce((n, area) => n + area.correct, 0),
    total: areas.reduce((n, area) => n + area.total, 0),
  };
}
