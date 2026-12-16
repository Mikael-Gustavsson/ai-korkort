// Skapar och läser nyckeln. Formatet beskrivs i docs/SRS.md, avsnitt 7.
// Ingen DOM här, så att koden kan testas i Node.

import { AREAS } from './quiz.js';

export const ALIAS_MAX = 60;

const PREFIX = 'AIK1';
const FORMAT = 1;
const IV_BYTES = 12;
const HEADER_BYTES = 22;
const KEY_TEXT_MAX = 400;

// Den här hemligheten är läsbar för alla som öppnar filen. Det är ett medvetet
// val i POC:n: nyckeln ska hindra vanliga användare från att fuska, inte mer.
// Byts den blir alla utfärdade nycklar ogiltiga.
const SECRET = new Uint8Array([
  244, 252, 116, 57, 228, 55, 30, 248, 80, 209, 94, 213, 166, 161, 190, 211,
  86, 39, 7, 85, 191, 28, 254, 56, 184, 179, 184, 49, 175, 15, 62, 161,
]);

const secretKey = crypto.subtle.importKey('raw', SECRET, 'AES-GCM', false, ['encrypt', 'decrypt']);
const algorithm = iv => ({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(PREFIX) });

export function normalizeAlias(text) {
  // Kontrolltecken tas bort, eftersom de kan dölja eller kasta om text för chefen.
  return text.normalize('NFC').replace(/[\p{Bidi_Control}​]/gu, '').replace(/[\s\p{Cc}]+/gu, ' ').trim();
}

// Returnerar ett felmeddelande, eller en tom sträng om kännetecknet duger.
export function aliasProblem(text) {
  const alias = normalizeAlias(text);
  if (!alias) return 'Skriv något som gör att din chef förstår vem du är.';
  if (alias.length > ALIAS_MAX) return `Använd högst ${ALIAS_MAX} tecken.`;
  if (alias.includes('@')) return 'Använd inte en e-postadress. Skriv till exempel ”micke på våning 2”.';
  if (looksLikePersonalNumber(alias)) return 'Det ser ut som ett personnummer. Skriv till exempel ”micke på våning 2”.';
  return '';
}

function looksLikePersonalNumber(text) {
  // Samordningsnummer har 60 adderat till dagen.
  return /(?<!\d)(?:\d{2})?\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01]|6[1-9]|[78]\d|9[01])\s?[-+]?\s?\d{4}(?!\d)/.test(text);
}

export async function createKey({ alias, startedAt, finishedAt, areas, bankVersion }) {
  const problem = aliasProblem(alias);
  if (problem) throw new Error(problem);

  const aliasBytes = new TextEncoder().encode(normalizeAlias(alias));
  const payload = new Uint8Array(HEADER_BYTES + aliasBytes.length);
  const view = new DataView(payload.buffer);
  view.setUint8(0, FORMAT);
  view.setUint16(1, bankVersion);
  view.setUint32(3, Math.floor(startedAt / 1000));
  view.setUint32(7, Math.floor(finishedAt / 1000));
  areas.forEach(({ correct, total }, i) => view.setUint8(11 + i, correct << 4 | total));
  crypto.getRandomValues(payload.subarray(18, HEADER_BYTES));
  payload.set(aliasBytes, HEADER_BYTES);

  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const encrypted = await crypto.subtle.encrypt(algorithm(iv), await secretKey, payload);
  return `${PREFIX}.${toBase64Url(new Uint8Array([...iv, ...new Uint8Array(encrypted)]))}`;
}

// Returnerar { status: 'invalid' } eller { status: 'valid' | 'expired', ...innehåll }.
export async function readKey(text, now = new Date()) {
  try {
    const compact = text.replace(/[\s​﻿]/g, '');
    if (compact.length > KEY_TEXT_MAX || !compact.startsWith(`${PREFIX}.`)) return { status: 'invalid' };

    const bytes = fromBase64Url(compact.slice(PREFIX.length + 1));
    const payload = new Uint8Array(await crypto.subtle.decrypt(
      algorithm(bytes.subarray(0, IV_BYTES)), await secretKey, bytes.subarray(IV_BYTES)));
    const view = new DataView(payload.buffer);
    if (view.getUint8(0) !== FORMAT) return { status: 'invalid' };

    const finishedAt = new Date(view.getUint32(7) * 1000);
    const expiresAt = new Date(finishedAt);
    expiresAt.setUTCFullYear(expiresAt.getUTCFullYear() + 1);
    return {
      status: now <= expiresAt ? 'valid' : 'expired',
      alias: new TextDecoder('utf-8', { fatal: true }).decode(payload.subarray(HEADER_BYTES)),
      startedAt: new Date(view.getUint32(3) * 1000),
      finishedAt,
      expiresAt,
      areas: AREAS.map((_, i) => ({ correct: payload[11 + i] >> 4, total: payload[11 + i] & 15 })),
      bankVersion: view.getUint16(1),
    };
  } catch {
    return { status: 'invalid' };
  }
}

function toBase64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function fromBase64Url(text) {
  const bytes = Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
  // Sista tecknet kan ha oanvända bitar. Utan kontrollen godtas vissa ändrade nycklar.
  if (toBase64Url(bytes) !== text) throw new Error('Ogiltig kodning');
  return bytes;
}
