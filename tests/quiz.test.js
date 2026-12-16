import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { AREAS, QUIZ_SIZE, createQuiz, grade, shuffle } from '../js/quiz.js';

const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
const questions = n => Array.from({ length: n }, (_, i) => ({
  area: AREAS[i % AREAS.length].id, text: `${i}`, options: ['a', 'b', 'c', 'd'].map(text => ({ text })), correct: i % 4,
}));
const answer = (quiz, right) => quiz.map(({ options }, i) => options.findIndex(({ correct }) => correct === (i < right)));

test('gränsen för godkänt är 80 procent', () => {
  const quiz = createQuiz(questions(20), 20);
  assert.equal(grade(quiz, answer(quiz, 16)).passed, true);
  assert.equal(grade(quiz, answer(quiz, 15)).passed, false);
});

test('rättning per område summerar till totalen', () => {
  const quiz = createQuiz(questions(20), 20);
  const result = grade(quiz, answer(quiz, 13));
  assert.equal(result.correct, 13);
  assert.equal(result.total, 20);
  assert.equal(result.areas.reduce((n, { correct }) => n + correct, 0), 13);
});

test('obesvarade frågor räknas som fel', () => {
  const quiz = createQuiz(questions(3));
  assert.equal(grade(quiz, [NaN, undefined]).correct, 0);
});

test('slumpningen behåller alla element och är jämnt fördelad', () => {
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 8000; i++) {
    const result = shuffle([0, 1, 2, 3]);
    assert.deepEqual([...result].sort(), [0, 1, 2, 3]);
    counts[result.indexOf(0)]++;
  }
  for (const count of counts) assert.ok(Math.abs(count - 2000) < 250, `${counts}`);
});

test('provet är ett slumpat urval utan dubbletter där alla frågor kan komma med', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const ids = createQuiz(bank.questions).map(({ id }) => id);
    assert.equal(ids.length, QUIZ_SIZE);
    assert.equal(new Set(ids).size, QUIZ_SIZE);
    ids.forEach(id => seen.add(id));
  }
  assert.equal(seen.size, bank.questions.length);
});

test('frågebanken har rätt format', () => {
  assert.ok(Number.isInteger(bank.version) && bank.version > 0 && bank.version < 65536);
  assert.equal(new Set(bank.questions.map(({ id }) => id)).size, bank.questions.length);
  for (const question of bank.questions) {
    assert.ok(AREAS.some(({ id }) => id === question.area), question.id);
    assert.equal(question.options.length, 4, question.id);
    assert.equal(new Set(question.options.map(({ text }) => text)).size, 4, question.id);
    assert.ok([0, 1, 2, 3].includes(question.correct), question.id);
    assert.ok(question.text && question.explanation && question.role && question.source.title, question.id);
    question.options.forEach((option, i) => {
      assert.equal(Boolean(option.feedback), i !== question.correct, `${question.id}: varje felsvar ska ha feedback`);
    });
    assert.equal(new URL(question.source.url).protocol, 'https:', question.id);
  }
});
