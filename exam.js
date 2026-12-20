// Simulacro CLF-C02. El plazo absoluto evita reiniciar el reloj al recargar.
const EXAM_KEY = "recoders-cloud-practitioner-exam-v1";
const EXAM_QUESTIONS = 65;
const EXAM_DURATION = 90 * 60 * 1000;
let examSession = null;

function formatClock(milliseconds, roundUp = false) {
  const seconds = Math.max(0, (roundUp ? Math.ceil : Math.floor)(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const remainder = seconds % 60;
  const pad = value => String(value).padStart(2, "0");
  return (hours ? pad(hours) + ":" : "") + pad(minutes) + ":" + pad(remainder);
}

function saveExam() {
  localStorage.setItem(EXAM_KEY, JSON.stringify(examSession));
}

function resetExam() {
  examSession = null;
  localStorage.removeItem(EXAM_KEY);
  document.querySelector("#practice-config").hidden = false;
  document.querySelector("#quiz-area").innerHTML = "";
}

function isValidExam(saved) {
  const ids = new Set(validQuestions().map(q => q.id));
  return saved && Array.isArray(saved.ids) && saved.ids.length === EXAM_QUESTIONS &&
    new Set(saved.ids).size === EXAM_QUESTIONS && saved.ids.every(id => ids.has(id)) &&
    Number.isFinite(saved.startedAt) && Number.isFinite(saved.deadline) &&
    saved.answers && Array.isArray(saved.marks) &&
    Number.isInteger(saved.index) && saved.index >= 0 && saved.index < EXAM_QUESTIONS;
}

function initExam() {
  try {
    const saved = JSON.parse(localStorage.getItem(EXAM_KEY));
    if (isValidExam(saved)) {
      examSession = saved;
    } else if (saved) {
      localStorage.removeItem(EXAM_KEY);
    }
  } catch (error) {
    console.warn("No se pudo recuperar el simulacro.", error);
  }
  document.querySelector("#start-exam").disabled = validQuestions().length < EXAM_QUESTIONS;
  document.querySelector("#start-exam").onclick = startExam;
  if (examSession && Date.now() >= examSession.deadline) finishExam(true, false);
  updateExamButton();
  tickClocks();
  setInterval(tickClocks, 1000);
  document.addEventListener("visibilitychange", tickClocks);
  window.addEventListener("storage", event => {
    if (event.key === STORE_KEY) {
      progress = loadProgress();
      renderStats();
    } else if (event.key === EXAM_KEY && event.newValue) {
      try {
        const saved = JSON.parse(event.newValue);
        if (!isValidExam(saved)) return;
        examSession = saved;
        activeQuiz = null;
        updateExamButton();
        if (document.querySelector("#view-practice").classList.contains("active")) renderExam();
      } catch (error) {
        console.warn("No se pudo sincronizar el simulacro.", error);
      }
    } else if (event.key === EXAM_KEY && event.newValue === null && examSession) {
      examSession = null;
      progress = loadProgress();
      document.querySelector("#practice-config").hidden = false;
      document.querySelector("#quiz-area").innerHTML = '<div class="empty-state">El simulacro se cerró en otra pestaña.</div>';
      updateExamButton();
      renderStats();
    }
  });
}

function updateExamButton() {
  document.querySelector("#start-exam").textContent = examSession ? "Continuar simulacro →" : "Iniciar simulacro →";
}

function startExam() {
  if (examSession) {
    if (examIsExpired()) return;
    renderExam();
    return;
  }
  const pool = shuffle(validQuestions()).slice(0, EXAM_QUESTIONS);
  if (pool.length < EXAM_QUESTIONS) return;
  if (activeQuiz && !confirm("¿Cerrar la práctica actual e iniciar el simulacro?")) return;
  activeQuiz = null;
  const now = Date.now();
  examSession = {
    id: globalThis.crypto?.randomUUID?.() || String(now),
    ids: pool.map(q => q.id),
    answers: {},
    marks: Array(EXAM_QUESTIONS).fill(false),
    index: 0,
    startedAt: now,
    deadline: now + EXAM_DURATION
  };
  saveExam();
  updateExamButton();
  renderExam();
}

function examIsExpired() {
  if (!examSession) return true;
  if (Date.now() < examSession.deadline) return false;
  finishExam(true);
  return true;
}

function tickClocks() {
  const now = Date.now();
  if (examSession && now >= examSession.deadline) finishExam(true, document.querySelector("#view-practice").classList.contains("active"));
  const countdown = document.querySelector("#exam-clock");
  if (countdown && examSession) {
    const remaining = examSession.deadline - now;
    countdown.textContent = formatClock(remaining, true);
    countdown.classList.toggle("clock-warning", remaining <= 5 * 60 * 1000);
  }
  const stopwatch = document.querySelector("#quiz-clock");
  if (stopwatch && activeQuiz) stopwatch.textContent = formatClock(now - activeQuiz.startedAt);
}

function renderExam() {
  if (!examSession || examIsExpired()) return;
  const session = examSession;
  const q = bank.questions.find(item => item.id === session.ids[session.index]);
  const selected = session.answers[q.id] || "";
  const answeredCount = Object.values(session.answers).filter(Boolean).length;
  document.querySelector("#practice-config").hidden = true;
  const area = document.querySelector("#quiz-area");
  area.innerHTML = `<article class="quiz-card exam-card">
    <div class="quiz-top"><span>Simulacro · Pregunta ${session.index + 1} de ${EXAM_QUESTIONS}</span>
      <span class="clock-label">Tiempo restante <time id="exam-clock" class="clock-value" role="timer">${formatClock(session.deadline - Date.now(), true)}</time></span></div>
    <p class="muted">${esc(q.topic)} · Selecciona ${q.answer.length === 1 ? "una alternativa" : q.answer.length + " alternativas"}</p>
    <h3>${esc(q.question)}</h3>
    <div class="option-list" id="exam-choices">${q.options.map(o => `<label class="option"><input type="${q.answer.length > 1 ? "checkbox" : "radio"}" name="exam-choice" value="${esc(o.key)}" ${selected.includes(o.key) ? "checked" : ""}> <span><b>${esc(o.key)}.</b> ${esc(o.text)}</span></label>`).join("")}</div>
    <p id="exam-choice-help" class="muted" aria-live="polite"></p>
    <div class="exam-controls">
      <button class="button button-outline" id="exam-prev" ${session.index === 0 ? "disabled" : ""}>← Anterior</button>
      <button class="button button-outline" id="exam-mark">${session.marks[session.index] ? "Quitar marca" : "Marcar para revisar"}</button>
      <button class="button button-outline" id="exam-clear" ${selected ? "" : "disabled"}>Limpiar respuesta</button>
      <button class="button button-primary" id="exam-next" ${session.index === EXAM_QUESTIONS - 1 ? "disabled" : ""}>Siguiente →</button>
    </div>
    <h4>Mapa de preguntas · ${answeredCount} de ${EXAM_QUESTIONS} respondidas</h4>
    <div class="exam-map">${session.ids.map((id, i) => `<button class="${session.answers[id] ? "is-answered" : ""} ${session.marks[i] ? "is-marked" : ""} ${i === session.index ? "is-current" : ""}" data-exam-index="${i}" aria-label="Pregunta ${i + 1}${session.answers[id] ? ", respondida" : ""}${session.marks[i] ? ", marcada" : ""}" ${i === session.index ? 'aria-current="step"' : ""}>${i + 1}</button>`).join("")}</div>
    <p class="muted">Verde · respondida. Borde naranja · marcada para revisar.</p>
    <div class="exam-controls"><button class="button button-primary" id="exam-finish">Finalizar simulacro</button>
      <button class="button button-outline" id="exam-leave">Salir · el reloj sigue</button></div>
  </article>`;
  document.querySelector("#exam-choices").onchange = event => {
    if (examIsExpired()) return;
    const checked = [...document.querySelectorAll('input[name="exam-choice"]:checked')];
    const help = document.querySelector("#exam-choice-help");
    if (checked.length > q.answer.length) {
      event.target.checked = false;
      help.textContent = "Puedes seleccionar hasta " + q.answer.length + " alternativas.";
      return;
    }
    const answer = checked.map(input => input.value).sort().join("");
    if (answer) session.answers[q.id] = answer;
    else delete session.answers[q.id];
    saveExam();
    renderExam();
    document.querySelector(`#exam-choices input[value="${event.target.value}"]`)?.focus({preventScroll: true});
  };
  const go = index => {
    if (examIsExpired()) return;
    session.index = index;
    saveExam();
    renderExam();
    document.querySelector("#quiz-area").scrollIntoView({behavior: "smooth", block: "start"});
  };
  document.querySelector("#exam-prev").onclick = () => go(session.index - 1);
  document.querySelector("#exam-next").onclick = () => go(session.index + 1);
  document.querySelector("#exam-mark").onclick = () => {
    if (examIsExpired()) return;
    session.marks[session.index] = !session.marks[session.index];
    saveExam();
    renderExam();
  };
  document.querySelector("#exam-clear").onclick = () => {
    if (examIsExpired()) return;
    delete session.answers[q.id];
    saveExam();
    renderExam();
  };
  document.querySelector("#exam-leave").onclick = () => setView("dashboard");
  document.querySelectorAll("[data-exam-index]").forEach(button => {
    button.onclick = () => go(Number(button.dataset.examIndex));
  });
  document.querySelector("#exam-finish").onclick = () => {
    if (examIsExpired()) return;
    const missing = EXAM_QUESTIONS - Object.values(session.answers).filter(Boolean).length;
    if (confirm(missing ? `Quedan ${missing} preguntas sin responder. ¿Finalizar el simulacro?` : "¿Finalizar el simulacro y ver los resultados?") && !examIsExpired()) finishExam(false);
  };
}

function scoreExam(session, questions) {
  const byId = new Map(questions.map(q => [q.id, q]));
  const review = session.ids.map(id => ({id, selected: session.answers[id] || ""}));
  const score = review.filter(item => item.selected && item.selected === byId.get(item.id)?.answer).length;
  return {score, review};
}

function finishExam(expired, showResult = true) {
  if (!examSession) return;
  const session = examSession;
  const {score, review} = scoreExam(session, bank.questions);
  const elapsed = Math.min(EXAM_DURATION, Math.max(0, Date.now() - session.startedAt));
  const entry = {
    date: new Date().toISOString(), score, total: EXAM_QUESTIONS, topic: "all",
    label: "Simulacro · 65 preguntas", sessionId: session.id,
    elapsed, expired, examReview: review
  };
  progress = loadProgress();
  if (!progress.history.some(item => item.sessionId === session.id)) {
    for (const item of review) {
      if (!item.selected) continue;
      const q = bank.questions.find(question => question.id === item.id);
      const correct = item.selected === q.answer;
      const at = entry.date;
      progress.answers[item.id] = {
        ...(progress.answers[item.id] || {}),
        attempts: (progress.answers[item.id]?.attempts || 0) + 1, correct, lastAt: at
      };
      progress.responseHistory.unshift({quizId: session.id, questionId: item.id, selected: item.selected, correct, at});
    }
    progress.responseHistory = progress.responseHistory.slice(0, 500);
    progress.history.unshift(entry);
    progress.history = progress.history.slice(0, 100);
    saveProgress();
  }
  resetExam();
  updateExamButton();
  renderStats();
  if (showResult) {
    const area = document.querySelector("#quiz-area");
    area.innerHTML = `<div class="result-card"><span class="eyebrow">${expired ? "TIEMPO AGOTADO" : "SIMULACRO FINALIZADO"}</span>
      <div class="score">${Math.round(score / EXAM_QUESTIONS * 100)}%</div>
      <p><b>${score}</b> de ${EXAM_QUESTIONS} correctas · Tiempo ${formatClock(elapsed)}</p>
      <p class="muted">Puntaje de práctica. Las preguntas sin responder cuentan como incorrectas.</p></div>` + examReviewMarkup(entry);
    area.scrollIntoView({behavior: "smooth", block: "start"});
  }
}

function examReviewMarkup(entry) {
  return '<div class="study-panel"><h3>Revisión del simulacro</h3>' + entry.examReview.map((item, i) => {
    const q = bank.questions.find(question => question.id === item.id);
    if (!q) return "";
    const correct = item.selected === q.answer;
    return `<details class="exam-review-row"><summary>${i + 1}. ${correct ? "Correcta" : item.selected ? "Incorrecta" : "Sin responder"} · ${esc(q.topic)}</summary>
      <p>${esc(q.question)}</p><div class="option-list">${q.options.map(o => `<div class="option ${q.answer.includes(o.key) ? "correct" : ""}"><b>${esc(o.key)}.</b> ${esc(o.text)}</div>`).join("")}</div>
      <p class="correct-answer">Tu respuesta · ${esc(item.selected || "Sin responder")} · Correcta · ${esc(q.answer)}</p>${feedback(q)}</details>`;
  }).join("") + "</div>";
}

function bindExamHistory() {
  document.querySelectorAll("#history-list .history-item").forEach((element, index) => {
    const entry = progress.history[index];
    if (!entry?.examReview) return;
    const button = document.createElement("button");
    button.className = "button button-outline";
    button.textContent = "Revisar";
    button.onclick = () => {
      const root = document.querySelector("#exam-review");
      root.innerHTML = examReviewMarkup(entry);
      root.scrollIntoView({behavior: "smooth", block: "start"});
    };
    element.appendChild(button);
  });
}
