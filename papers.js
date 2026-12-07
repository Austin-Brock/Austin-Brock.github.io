// papers.js
//
// To add notes on a paper:
//   1. Drop the PDF into assets/papers/
//   2. Add an entry below (newest first). Only title and file are required.
//
// Example:
//   {
//     title: "Attention Is All You Need",
//     authors: "Vaswani et al.",
//     year: 2017,
//     file: "attention-is-all-you-need.pdf",
//     url: "https://arxiv.org/abs/1706.03762",   // link to the original paper
//     tags: ["transformers", "nlp"],
//   },

const papers = [
  {
    title: "Efficient Estimation of Word Representations in Vector Space",
    authors: "Mikolov, Chen, Corrado & Dean",
    year: 2013,
    file: "word2vec-efficient-estimation.pdf",
    url: "https://arxiv.org/abs/1301.3781",
    tags: ["word2vec", "embeddings", "nlp"],
  },
];

(function renderPapers() {
  const list = document.getElementById("papers-list");
  if (!list) return;

  if (papers.length === 0) {
    list.innerHTML = '<p class="t-comment">// no notes yet — check back soon</p>';
    return;
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

  list.innerHTML = papers.map((p) => {
    const meta = [p.authors, p.year].filter(Boolean).map(esc).join(" · ");
    const tags = (p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
    const notes = `assets/papers/${encodeURIComponent(p.file)}`;
    return `
      <div class="paper-row">
        <span class="c-prompt">$</span>
        <span class="paper-info">
          <a href="${notes}" target="_blank" rel="noopener" class="paper-title">${esc(p.title)}</a>
          ${meta ? `<span class="paper-meta">${meta}</span>` : ""}
          ${tags ? `<span class="project-tags paper-tags">${tags}</span>` : ""}
        </span>
        <span class="paper-links">
          <a href="${notes}" target="_blank" rel="noopener" class="paper-link">notes ↗</a>
          ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener" class="paper-link">paper ↗</a>` : ""}
        </span>
      </div>`;
  }).join("");

  const count = document.getElementById("papers-count");
  if (count) count.textContent = papers.length;
})();
