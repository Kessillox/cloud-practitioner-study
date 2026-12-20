import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const storage = new Map();
const elements = new Map();
const element = selector => {
  if (!elements.has(selector)) elements.set(selector, {hidden:false, innerHTML:"", classList:{contains:() => false}});
  return elements.get(selector);
};
const questions = Array.from({length:65}, (_, i) => ({id:"q" + i, answer:i === 1 ? "AC" : "B"}));
let savedProgress = {answers:{}, history:[], responseHistory:[]};
const context = vm.createContext({
  document:{querySelector:element},
  localStorage:{
    setItem:(key, value) => storage.set(key, value),
    removeItem:key => storage.delete(key),
    getItem:key => storage.get(key) || null
  },
  bank:{questions}, progress:savedProgress,
  validQuestions:() => questions,
  loadProgress:() => structuredClone(savedProgress),
  saveProgress:() => { savedProgress = structuredClone(context.progress); },
  renderStats:() => {},
  console, structuredClone
});
vm.runInContext(readFileSync(new URL("../exam.js", import.meta.url), "utf8"), context);
const run = source => vm.runInContext(source, context);
assert.equal(run("formatClock(5400000, true)"), "01:30:00");
assert.equal(run("formatClock(59999, true)"), "01:00");
assert.equal(run("formatClock(59999)"), "00:59");
assert.equal(run("formatClock(-1000)"), "00:00");
run(`examSession = {
  id:"test-session", ids:bank.questions.map(q => q.id), answers:{q0:"B", q1:"AC", q2:"A"},
  marks:Array(65).fill(false), index:0, startedAt:Date.now()-60000, deadline:Date.now()-1
}`);
assert.equal(run("isValidExam(examSession)"), true);
assert.equal(run("scoreExam(examSession, bank.questions).score"), 2);
run("finishExam(true, false)");
assert.equal(savedProgress.history[0].score, 2);
assert.equal(savedProgress.history[0].total, 65);
assert.equal(savedProgress.history[0].expired, true);
assert.equal(savedProgress.history[0].examReview.length, 65);
assert.equal(savedProgress.responseHistory.length, 3);
assert.equal(Object.keys(savedProgress.answers).length, 3);
assert.equal(storage.has("recoders-cloud-practitioner-exam-v1"), false);
assert.equal(run("examSession"), null);
console.log("Reloj, puntuación, respuestas omitidas y cierre del simulacro validados.");
