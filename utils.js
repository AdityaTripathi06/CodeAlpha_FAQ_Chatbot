/* Text processing and ranking for the FAQ bot. Runs fully in the browser. */

const IGNORE = new Set(("a an and are as at be been by can could do does for from has have how i in is it its me my of on or "+
  "please the to was were what whats when where which who why will with would you your about tell explain give know mean "+
  "meaning some that this than then them they there into used use between difference differences vs versus work works working").split(" "));

const ALIASES = { "ai":"artificial intelligence", "ml":"machine learning", "dl":"deep learning", "nlp":"natural language processing",
  "cv":"computer vision", "nn":"neural network", "llm":"large language model", "gpu":"graphics processing unit",
  "cnn":"convolutional neural network", "rnn":"recurrent neural network" };

/* very light stemmer: strips common English endings */
function stem(w) {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("es")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function tokenize(text, expand) {
  let t = text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/-/g, " ");
  let words = t.split(/\s+/).filter(Boolean);
  if (expand) {
    words = words.flatMap(function (w) { return ALIASES[w] ? [w].concat(ALIASES[w].split(" ")) : [w]; });
  }
  return words.filter(function (w) { return !IGNORE.has(w) && w.length > 1; }).map(stem);
}

/* Build an index once: per-FAQ token sets plus inverse document frequency */
const FAQ_INDEX = (function () {
  const docs = FAQ_DATA.map(function (f) {
    return {
      faq: f,
      qTokens: new Set(tokenize(f.question, true)),
      kTokens: new Set(tokenize(f.keywords, true)),
      aTokens: new Set(tokenize(f.answer, false)),
      plain: f.question.toLowerCase().replace(/[^a-z0-9]/g, "")
    };
  });
  const df = {};
  docs.forEach(function (d) {
    new Set([].concat([...d.qTokens], [...d.kTokens])).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
  });
  const idf = function (w) { return Math.log(1 + docs.length / (1 + (df[w] || 0))); };
  return { docs: docs, idf: idf };
})();

/* Returns { faq, score } for the best FAQ, or null; also up to 3 related suggestions */
function searchFAQ(userText) {
  const plainInput = userText.toLowerCase().replace(/[^a-z0-9]/g, "");
  const tokens = [...new Set(tokenize(userText, true))];
  if (!tokens.length) return null;

  const total = tokens.reduce(function (s, w) { return s + FAQ_INDEX.idf(w); }, 0);
  const scored = FAQ_INDEX.docs.map(function (d) {
    if (plainInput && plainInput === d.plain) return { faq: d.faq, score: 2 };
    let got = 0;
    tokens.forEach(function (w) {
      const weight = FAQ_INDEX.idf(w);
      if (d.qTokens.has(w)) got += weight;
      else if (d.kTokens.has(w)) got += weight * 0.8;
      else if (d.aTokens.has(w)) got += weight * 0.15;
    });
    let score = got / total;
    /* penalise FAQs whose question is much longer than what was asked */
    const extra = Math.max(0, d.qTokens.size - tokens.length);
    score -= Math.min(0.15, extra * 0.02);
    return { faq: d.faq, score: score };
  }).sort(function (a, b) { return b.score - a.score; });

  const best = scored[0];
  if (!best || best.score < 0.45) {
    return { best: null, related: scored.filter(function (s) { return s.score > 0.2; }).slice(0, 3).map(function (s) { return s.faq; }) };
  }
  return { best: best, related: scored.slice(1, 4).filter(function (s) { return s.score > 0.3; }).map(function (s) { return s.faq; }) };
}
