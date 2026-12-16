import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aliasProblem, createKey, normalizeAlias, readKey } from '../js/certificate.js';

const input = {
  alias: 'micke på våning 2',
  startedAt: new Date('2026-12-16T08:02:11Z'),
  finishedAt: new Date('2026-12-16T08:20:15Z'),
  areas: [[3, 3], [2, 3], [4, 4], [3, 4], [2, 2], [1, 2], [2, 2]].map(([correct, total]) => ({ correct, total })),
  bankVersion: 7,
};
const now = new Date('2026-12-17T00:00:00Z');

test('nyckeln går att läsa tillbaka', async () => {
  const { status, expiresAt, ...content } = await readKey(await createKey(input), now);
  assert.equal(status, 'valid');
  assert.deepEqual(content, input);
  assert.equal(expiresAt.toISOString(), '2027-12-16T08:20:15.000Z');
});

test('samma prov ger olika nycklar', async () => {
  assert.notEqual(await createKey(input), await createKey(input));
});

test('blanksteg och radbrytningar ignoreras', async () => {
  const key = await createKey(input);
  assert.equal((await readKey(`  ${key.slice(0, 40)}\r\n ${key.slice(40)}\n`, now)).status, 'valid');
});

test('giltigheten slutar efter 12 månader', async () => {
  const key = await createKey(input);
  assert.equal((await readKey(key, new Date('2027-12-16T08:20:15Z'))).status, 'valid');
  assert.equal((await readKey(key, new Date('2027-12-16T08:20:16Z'))).status, 'expired');
});

test('varje ändrat tecken gör nyckeln ogiltig', async () => {
  // Tre längder, så att alla fall av oanvända bitar i sista tecknet täcks.
  for (const alias of ['abc', 'abcd', 'abcde']) {
    const key = await createKey({ ...input, alias });
    for (let i = 0; i < key.length; i++) {
      for (const char of ['A', 'B', 'Q', String.fromCharCode(key.charCodeAt(i) + 1)]) {
        if (char === key[i]) continue;
        const changed = key.slice(0, i) + char + key.slice(i + 1);
        assert.equal((await readKey(changed, now)).status, 'invalid', changed);
      }
    }
  }
});

test('skräp är ogiltigt och kastar inte', async () => {
  for (const text of ['', 'AIK1.', 'AIK1.abc', 'AIK2.abcd', 'hej', 'AIK1.åäö', 'AIK1.' + 'A'.repeat(1e6)]) {
    assert.equal((await readKey(text, now)).status, 'invalid');
  }
});

test('kännetecken', async () => {
  for (const ok of ['micke på våning 2', 'Åsa i receptionen', 'rum 1204', 'x'.repeat(60)]) {
    assert.equal(aliasProblem(ok), '', ok);
  }
  for (const bad of ['', '   ', 'x'.repeat(61), 'a@b.se', '19811218-9876', '811218-9876', '8112189876', '811278-9873', 'jag 19811218 9876']) {
    assert.notEqual(aliasProblem(bad), '', bad);
  }
  assert.equal(normalizeAlias('  micke \n på‮  våning 2 '), 'micke på våning 2');
  await assert.rejects(createKey({ ...input, alias: 'a@b.se' }));
});

test('längsta kännetecknet ryms', async () => {
  const alias = '漢'.repeat(60);
  assert.equal((await readKey(await createKey({ ...input, alias }), now)).alias, alias);
});
