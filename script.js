"use strict";

const $ = id => document.getElementById(id);
const log = $("log"), form = $("form"), input = $("input"), side = document.querySelector(".side");
const STARTERS = ["What is machine learning?", "What is overfitting?", "How do I start learning AI?", "What is a transformer?", "What is a confusion matrix?"];
const THEME_KEY = "askai-theme";
let busy = false;

function safeStore(op, k, v) {
  try { return op === "get" ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; }
}

/* ---------- building blocks ---------- */
function bubble(role, text) {
  const row = document.createElement("div");
  row.className = "row " + role;
  const b = document.createElement("div");
  b.className = "bubble";
  b.textContent = text;
  row.appendChild(b);
  log.appendChild(row);
  return { row: row, bubble: b };
}

function addButtons(parent, questions, className) {
  const wrap = document.createElement("div");
  wrap.className = className;
  questions.forEach(function (q) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = q;
    btn.addEventListener("click", function () { ask(q); });
    wrap.appendChild(btn);
  });
  parent.appendChild(wrap);
}

function scrollDown() { log.scrollTo({ top: log.scrollHeight, behavior: "smooth" }); }

/* ---------- conversation ---------- */
function ask(text) {
  text = text.trim();
  if (!text || busy) return;
  const intro = $("intro");
  if (intro) intro.remove();
  side.classList.remove("open");

  bubble("user", text);
  input.value = "";
  busy = true;

  const typing = document.createElement("div");
  typing.className = "row bot";
  typing.innerHTML = '<div class="bubble dots"><i></i><i></i><i></i></div>';
  log.appendChild(typing);
  scrollDown();

  setTimeout(function () {
    typing.remove();
    reply(searchFAQ(text));
    busy = false;
    input.focus();
    scrollDown();
  }, 500);
}

function reply(result) {
  if (result && result.best) {
    const faq = result.best.faq;
    const r = bubble("bot", faq.answer);
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = faq.category;
    r.bubble.appendChild(tag);
    if (result.related.length) {
      addButtons(r.row, result.related.map(f => f.question), "related");
    }
  } else {
    const r = bubble("bot", "I couldn't find a good answer to that. Try rephrasing, or pick a related question below.");
    const options = result && result.related.length ? result.related.map(f => f.question) : STARTERS.slice(0, 3);
    addButtons(r.row, options, "related");
  }
}

function resetChat() {
  log.innerHTML = "";
  log.appendChild(buildIntro());
  input.value = "";
}

function buildIntro() {
  const d = document.createElement("div");
  d.id = "intro"; d.className = "intro";
  d.innerHTML = "<h1>Hi, I'm AskAI.</h1><p>Ask me about machine learning, neural networks, NLP, data and more. I search a built-in knowledge base, so I work offline.</p>";
  const s = document.createElement("div");
  s.id = "starters"; s.className = "starters";
  d.appendChild(s);
  STARTERS.forEach(function (q) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = q;
    b.addEventListener("click", function () { ask(q); });
    s.appendChild(b);
  });
  return d;
}

/* ---------- sidebar topics ---------- */
function buildTopics() {
  const holder = $("topics");
  const cats = [...new Set(FAQ_DATA.map(f => f.category))];
  cats.forEach(function (cat) {
    const det = document.createElement("details");
    const sum = document.createElement("summary");
    sum.textContent = cat;
    det.appendChild(sum);
    FAQ_DATA.filter(f => f.category === cat).forEach(function (f) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = f.question;
      b.addEventListener("click", function () { ask(f.question); });
      det.appendChild(b);
    });
    holder.appendChild(det);
  });
}

/* ---------- theme ---------- */
function setTheme(t) { document.documentElement.dataset.theme = t; safeStore("set", THEME_KEY, t); }

/* ---------- start ---------- */
form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
$("newChat").addEventListener("click", function () { if (!busy) resetChat(); });
$("menuBtn").addEventListener("click", function () { side.classList.toggle("open"); });
$("themeBtn").addEventListener("click", function () { setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); });

setTheme(safeStore("get", THEME_KEY) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
buildTopics();
STARTERS.forEach(function (q) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = q;
  b.addEventListener("click", function () { ask(q); });
  $("starters").appendChild(b);
});
