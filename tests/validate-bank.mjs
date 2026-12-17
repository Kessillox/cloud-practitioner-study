import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const base = read("../data/questions.json");
const extra = read("../data/practice-aws.json");
const normalize = text => text.toLocaleLowerCase("es").replace(/[^\p{L}\p{N}]/gu, "");
const ids = new Set(base.questions.map(q => q.id));
const questions = new Set(base.questions.map(q => normalize(q.question)));

for (const q of extra.questions) {
  assert(!ids.has(q.id), `ID duplicado: ${q.id}`);
  ids.add(q.id);
  assert(!questions.has(normalize(q.question)), `Enunciado duplicado: ${q.id}`);
  questions.add(normalize(q.question));
  assert(q.topic && q.explanation && extra.references[q.reference], `Datos incompletos: ${q.id}`);
  assert.equal(new Set(q.options).size, q.options.length, `Alternativas repetidas: ${q.id}`);
  assert(q.options.length === 4 || q.options.length === 5, `Cantidad de alternativas: ${q.id}`);
  assert(q.answer && [...q.answer].every(key => "ABCDE".slice(0, q.options.length).includes(key)), `Clave inválida: ${q.id}`);
  assert.equal([...new Set(q.answer)].sort().join(""), q.answer, `Clave repetida o desordenada: ${q.id}`);
  assert(q.answer.length === 1 ? q.options.length === 4 : q.options.length === 5, `Formato de respuesta: ${q.id}`);
  assert.equal(new URL(extra.references[q.reference].url).protocol, "https:");
}

console.log(`Banco validado: ${base.questions.length} preguntas del archivo y ${extra.questions.length} preguntas originales.`);
