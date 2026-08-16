"use strict";

/* ============================================================================
 * AI 落地学习站 · 应用逻辑 v2
 * 功能：Hash 路由（首页 / 路径 / 课程 / 案例库 / 组合工作流）、
 *       进度跟踪(localStorage)、小节测验、课程搜索、深色模式。
 * ========================================================================== */

const STORE_KEY = "ai-learn-site-progress-v1";
const THEME_KEY = "ai-learn-site-theme";

/* ---------- 工具 ---------- */
function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* ---------- 进度存取 ---------- */
function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveProgress(p) { localStorage.setItem(STORE_KEY, JSON.stringify(p)); }
function lessonKey(trackId, mi, li) { return trackId + ":" + mi + ":" + li; }
function isDone(key) { return !!loadProgress()[key]; }
function setDone(key, done) {
  const p = loadProgress();
  if (done) p[key] = 1; else delete p[key];
  saveProgress(p);
}
function trackStats(trackId) {
  const track = TRACKS.find((t) => t.id === trackId);
  if (!track) return { done: 0, total: 0, pct: 0 };
  let total = 0, done = 0;
  track.modules.forEach((mod, mi) => {
    mod.lessons.forEach((_, li) => {
      total++;
      if (isDone(lessonKey(trackId, mi, li))) done++;
    });
  });
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
function overallStats() {
  let total = 0, done = 0;
  TRACKS.forEach((t) => {
    const s = trackStats(t.id);
    total += s.total; done += s.done;
  });
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

/* ---------- 主题 ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  $("#themeToggle").textContent = t === "dark" ? "☀️" : "🌙";
}
function initTheme() {
  let t = localStorage.getItem(THEME_KEY);
  if (!t) t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(t);
  $("#themeToggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
}

/* ---------- 渲染：首页 ---------- */
function renderHome() {
  const ov = overallStats();

  const trackCards = TRACKS.map((t) => {
    const s = trackStats(t.id);
    return `
      <a class="track-card" href="#/track/${t.id}" style="border-top: 3px solid ${t.color}">
        <div class="track-icon" style="background:${t.color}">${t.icon}</div>
        <h3>${esc(t.title)}</h3>
        <div class="sub">${esc(t.subtitle)}</div>
        <p>${esc(t.desc)}</p>
        <div class="tags">${t.tags.map((g) => `<span class="tag">${esc(g)}</span>`).join("")}</div>
        <div class="card-foot">
          <div class="card-progress">
            <div class="progress-track"><div class="progress-fill small" style="width:${s.pct}%;background:${t.color}"></div></div>
          </div>
          <span class="btn" style="background:${t.color}">${s.done}/${s.total} 课 →</span>
        </div>
      </a>`;
  }).join("");

  const comboHtml = COMBO.steps.map((st) => `
    <div class="combo-card">
      <span class="combo-no">${st.no}</span>
      <span class="combo-who">${esc(st.who)}</span>
      <h3>${esc(st.title)}</h3>
      <p>${esc(st.desc)}</p>
    </div>`).join("");

  const caseHtml = CASES.map((c) => `
    <a class="case-card" href="#/case/${c.id}">
      <div class="case-icon" style="background:${c.color}">${c.icon}</div>
      <span class="case-tag">${esc(c.tag)}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.summary)}</p>
      <div class="case-client">${esc(c.client)}</div>
    </a>`).join("");

  const allLessons = getAllLessons();
  const listHtml = allLessons.map(({ track, mi, li, lesson }) => {
    const key = lessonKey(track.id, mi, li);
    const done = isDone(key);
    return `
      <a class="lesson-row" href="#/lesson/${track.id}/${mi}/${li}">
        <span class="done-mark">${done ? "✅" : "○"}</span>
        <span class="t">${esc(lesson.title)}</span>
        <span class="meta">${esc(track.title)} · ${esc(track.modules[mi].title)}</span>
        <span class="go">学习 →</span>
      </a>`;
  }).join("");

  $("#view").innerHTML = `
    <div class="container">
      <section class="hero">
        <span class="hero-badge">🔥 ${esc(SITE.heroKicker)} · ${ov.total} 节课 · ${CASES.length} 个实战案例</span>
        <h1>${SITE.heroTitle}</h1>
        <p>${esc(SITE.heroDesc)}</p>
        <div class="hero-stats">
          <div class="hero-stat"><div class="num">${TRACKS.length}</div><div class="lbl">学习路径</div></div>
          <div class="hero-stat"><div class="num">${ov.total}</div><div class="lbl">课程总数</div></div>
          <div class="hero-stat"><div class="num">${ov.done}</div><div class="lbl">已完成</div></div>
          <div class="hero-stat"><div class="num">${CASES.length}</div><div class="lbl">实战案例</div></div>
        </div>
        <div class="hero-progress">
          <div class="row"><span>总学习进度</span><span>${ov.pct}%</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${ov.pct}%"></div></div>
        </div>
      </section>

      <section class="principles">
        ${esc(SITE.principle)}
        <span class="principles-sub">${esc(SITE.principleSub)}</span>
      </section>

      <h2 class="section-title">🧭 三条学习路线</h2>
      <div class="track-grid">${trackCards}</div>

      <h2 class="section-title">🔗 组合工作流 <a href="#/combo" style="font-size:13px;color:var(--accent);margin-left:8px">查看详情 →</a></h2>
      <div class="combo-grid">${comboHtml}</div>

      <h2 class="section-title">📁 实战案例库 <a href="#/cases" style="font-size:13px;color:var(--accent);margin-left:8px">全部案例 →</a></h2>
      <div class="cases-grid">${caseHtml}</div>

      <h2 class="section-title">🔍 全部课程</h2>
      <input id="searchInput" class="search-box" type="text" placeholder="搜索课程关键词，如：知识库 / 诊断 / AGENTS.md / Skill / 报价 ..." autocomplete="off">
      <div class="lesson-list" id="lessonList">${listHtml}</div>
    </div>`;

  const input = $("#searchInput");
  if (input) {
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      $$("#lessonList .lesson-row").forEach((r) => {
        r.style.display = r.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }
}

/* ---------- 渲染：路径页 ---------- */
function renderTrack(trackId) {
  const track = TRACKS.find((t) => t.id === trackId);
  if (!track) { renderHome(); return; }
  const s = trackStats(trackId);

  const modulesHtml = track.modules.map((mod, mi) => {
    const links = mod.lessons.map((lesson, li) => {
      const key = lessonKey(trackId, mi, li);
      const done = isDone(key);
      return `
        <a class="lesson-link" href="#/lesson/${trackId}/${mi}/${li}">
          <span class="idx">${String(li + 1).padStart(2, "0")}</span>
          <span class="t">${esc(lesson.title)}</span>
          <span class="state ${done ? "done" : ""}">${done ? "✓ 已完成" : `${lesson.quiz.length} 题测验`}</span>
        </a>`;
    }).join("");
    return `
      <div class="module-card">
        <h2>${esc(mod.title)}</h2>
        <div class="mdesc">${mod.lessons.length} 节课</div>
        <div class="lesson-links">${links}</div>
      </div>`;
  }).join("");

  $("#view").innerHTML = `
    <div class="container">
      <a class="back" href="#/">← 返回首页</a>
      <section class="track-head">
        <div class="track-title-row">
          <div class="track-icon" style="background:${track.color}">${track.icon}</div>
          <h1>${esc(track.title)}</h1>
        </div>
        <p>${esc(track.desc)}</p>
        <div class="tags">${track.tags.map((g) => `<span class="tag">${esc(g)}</span>`).join("")}</div>
        <div class="track-progress">
          <div class="row"><span>本路径进度：${s.done}/${s.total} 节课</span><span>${s.pct}%</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${s.pct}%;background:${track.color}"></div></div>
        </div>
      </section>
      <div class="modules">${modulesHtml}</div>
    </div>`;
}

/* ---------- 渲染：课程详情 ---------- */
function renderLesson(trackId, mi, li) {
  const found = getLesson(trackId, mi, li);
  if (!found) { renderHome(); return; }
  const { track, lesson } = found;
  mi = Number(mi); li = Number(li);
  const key = lessonKey(trackId, mi, li);
  const done = isDone(key);

  let side = `<div class="side-track" style="color:${track.color}">${track.icon} ${esc(track.title)}</div>`;
  track.modules.forEach((mod, mIdx) => {
    side += `<div class="side-mod"><div class="side-mod-title">${esc(mod.title)}</div>`;
    mod.lessons.forEach((l, lIdx) => {
      const k = lessonKey(trackId, mIdx, lIdx);
      const active = mIdx === mi && lIdx === li;
      side += `
        <a class="side-lesson ${active ? "active" : ""}" href="#/lesson/${trackId}/${mIdx}/${lIdx}">
          <span class="dot ${isDone(k) ? "done" : ""}"></span>
          <span>${esc(l.title)}</span>
        </a>`;
    });
    side += "</div>";
  });
  side += `<div class="side-principle">${esc(SITE.principleSub)}<cite>— 学习原则</cite></div>`;

  const objHtml = lesson.objectives.map((o) => `
    <div class="objective"><span class="check">✓</span><span>${esc(o)}</span></div>`).join("");

  let bodyHtml = "";
  lesson.sections.forEach((sec) => {
    if (sec.h) bodyHtml += `<h3>${esc(sec.h)}</h3>`;
    if (sec.p) {
      const ps = Array.isArray(sec.p) ? sec.p : [sec.p];
      ps.forEach((p) => { bodyHtml += `<p>${esc(p)}</p>`; });
    }
    if (sec.list) {
      bodyHtml += "<ul>" + sec.list.map((x) => `<li>${esc(x)}</li>`).join("") + "</ul>";
    }
    if (sec.code) {
      bodyHtml += `<pre class="code-block">${esc(sec.code)}</pre>`;
    }
    if (sec.tip) {
      bodyHtml += `<div class="tip">💡 ${esc(sec.tip)}</div>`;
    }
  });

  const summaryHtml = lesson.summary.map((s) => `
    <div class="summary-item"><span class="dot">✓</span><span>${esc(s)}</span></div>`).join("");

  const quizHtml = lesson.quiz.map((qz, qi) => `
    <div class="quiz-item" data-q="${qi}">
      <div class="q">${qi + 1}. ${esc(qz.q)}</div>
      <div class="quiz-opts">
        ${qz.options.map((op, oi) => `
          <label class="quiz-opt" data-oi="${oi}">
            <input type="radio" name="q${qi}" value="${oi}">
            <span>${esc(op)}</span>
          </label>`).join("")}
      </div>
      <div class="quiz-explain"><b>${esc(qz.options[qz.answer])}</b> — ${esc(qz.explain)}</div>
      <div class="quiz-result"></div>
    </div>`).join("");

  const all = getAllLessons();
  const idx = all.findIndex((x) => x.track.id === trackId && x.mi === mi && x.li === li);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx < all.length - 1 ? all[idx + 1] : null;
  const prevHtml = prev ? `<a class="btn btn-ghost" href="#/lesson/${prev.track.id}/${prev.mi}/${prev.li}">← 上一课：${esc(prev.lesson.title)}</a>` : "";
  const nextHtml = next ? `<a class="btn" href="#/lesson/${next.track.id}/${next.mi}/${next.li}">下一课：${esc(next.lesson.title)} →</a>` : "";

  $("#view").innerHTML = `
    <div class="container lesson-layout">
      <aside class="lesson-sidebar">${side}</aside>
      <div class="lesson-content">
        <div class="lesson-breadcrumb">
          <a href="#/">首页</a> / <a href="#/track/${track.id}" style="color:${track.color}">${esc(track.title)}</a> /
          <span>${esc(track.modules[mi].title)}</span>
        </div>

        <div class="lesson-header">
          <h1>${esc(lesson.title)}</h1>
          <div class="sub">${esc(track.modules[mi].title)} · 第 ${li + 1}/${track.modules[mi].lessons.length} 课</div>
        </div>

        <div class="card">
          <h2>🎯 学习目标</h2>
          <div class="objectives">${objHtml}</div>
        </div>

        <div class="card">
          <h2>📖 课程内容</h2>
          ${bodyHtml}
        </div>

        <div class="card">
          <h2>✅ 本节要点</h2>
          <div class="summary-list">${summaryHtml}</div>
        </div>

        <div class="card">
          <h2>✍️ 小节测验</h2>
          <div class="quiz-wrap">${quizHtml}</div>
        </div>

        <div class="card">
          <div class="complete-bar">
            <button id="toggleDone" class="btn ${done ? "btn-success" : ""}">${done ? "✓ 已完成本课" : "标记为已完成"}</button>
            <span class="hint">完成标记保存在本地浏览器，用于统计学习进度。</span>
          </div>
          <div class="lesson-nav">
            ${prevHtml || '<span class="spacer"></span>'}
            ${nextHtml || ""}
          </div>
        </div>
      </div>
    </div>`;

  $$(".quiz-item").forEach((item) => {
    const qi = Number(item.dataset.q);
    const qz = lesson.quiz[qi];
    const opts = $$(".quiz-opt", item);
    const explain = $(".quiz-explain", item);
    const result = $(".quiz-result", item);
    opts.forEach((opt) => {
      const input = $("input", opt);
      opt.addEventListener("click", () => {
        if (item.dataset.answered) return;
        item.dataset.answered = "1";
        const chosen = Number(input.value);
        opts.forEach((o, oi) => {
          o.classList.add("disabled");
          if (oi === qz.answer) o.classList.add("correct");
          else if (oi === chosen) o.classList.add("wrong");
        });
        result.innerHTML = chosen === qz.answer
          ? `<span style="color:var(--success)">🎉 回答正确！</span>`
          : `<span style="color:var(--danger)">❌ 答错了，看看解析吧。</span>`;
        explain.classList.add("show");
      });
    });
  });

  $("#toggleDone").addEventListener("click", () => {
    const now = !isDone(key);
    setDone(key, now);
    renderLesson(trackId, mi, li);
  });
}

/* ---------- 渲染：案例库 ---------- */
function renderCases() {
  const cards = CASES.map((c) => `
    <a class="case-card" href="#/case/${c.id}">
      <div class="case-icon" style="background:${c.color}">${c.icon}</div>
      <span class="case-tag">${esc(c.tag)}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.summary)}</p>
      <div class="case-client">${esc(c.client)}</div>
    </a>`).join("");

  $("#view").innerHTML = `
    <div class="container">
      <a class="back" href="#/">← 返回首页</a>
      <section class="track-head">
        <div class="track-title-row">
          <div class="track-icon" style="background:#dc2626">📁</div>
          <h1>实战案例库</h1>
        </div>
        <p>来自真实项目与资产库沉淀的 FDE 落地案例。每个案例都按「客户问题 → AI 方案 → 实施步骤 → 结果价值」整理，是可以直接复制的样板。</p>
      </section>
      <div class="cases-grid">${cards}</div>
    </div>`;
}

/* ---------- 渲染：案例详情 ---------- */
function renderCase(caseId) {
  const c = CASES.find((x) => x.id === caseId);
  if (!c) { renderCases(); return; }

  const painsHtml = `<ul>` + c.pains.map((p) => `<li>${esc(p)}</li>`).join("") + `</ul>`;
  const stepsHtml = `<ol class="flow-list">` + c.steps.map((s) => `<li>${esc(s)}</li>`).join("") + `</ol>`;
  const resultsHtml = `<div class="value-grid">` + c.results.map((r) => `<div class="value-item"><b>✓</b>${esc(r)}</div>`).join("") + `</div>`;

  $("#view").innerHTML = `
    <div class="container">
      <div class="case-detail-head">
        <a class="back" href="#/cases">← 返回案例库</a>
        <div class="case-title-row">
          <div class="case-icon" style="background:${c.color}">${c.icon}</div>
          <h1>${esc(c.title)}</h1>
        </div>
        <div class="case-meta">
          <span class="tag">${esc(c.tag)}</span>
          <span class="tag">${esc(c.client)}</span>
        </div>
        <p style="color:var(--text-2)">${esc(c.summary)}</p>
      </div>

      <div class="card">
        <h2>😣 客户原来的问题</h2>
        ${painsHtml}
      </div>

      <div class="card">
        <h2>🤖 AI 方案</h2>
        <p>${esc(c.plan)}</p>
      </div>

      <div class="card">
        <h2>🛠️ 实施步骤</h2>
        ${stepsHtml}
      </div>

      <div class="card">
        <h2>📈 结果与价值</h2>
        ${resultsHtml}
        <p style="margin-top:12px;color:var(--accent);font-weight:600">✨ ${esc(c.value)}</p>
      </div>

      <div class="card">
        <h2>📚 相关资料</h2>
        <p style="font-size:13px;color:var(--text-3)">来源：${esc(c.source)}</p>
        <div class="lesson-nav" style="margin-top:14px">
          <a class="btn btn-ghost" href="#/cases">← 返回案例库</a>
          <a class="btn" href="#/track/fde">去 FDE 路径学习 →</a>
        </div>
      </div>
    </div>`;
}

/* ---------- 渲染：组合工作流 ---------- */
function renderCombo() {
  const stepsHtml = COMBO.steps.map((st) => `
    <div class="combo-card" style="border-left:4px solid var(--accent)">
      <span class="combo-no">${st.no}</span>
      <span class="combo-who">${esc(st.who)}</span>
      <h3>${esc(st.title)}</h3>
      <p>${esc(st.desc)}</p>
    </div>`).join("");

  const practiceHtml = `<ol class="flow-list">` + COMBO.practice.steps.map((s) => `<li>${esc(s)}</li>`).join("") + `</ol>`;

  $("#view").innerHTML = `
    <div class="container">
      <a class="back" href="#/">← 返回首页</a>
      <section class="track-head">
        <div class="track-title-row">
          <div class="track-icon" style="background:#4f46e5">🔗</div>
          <h1>${esc(COMBO.title)}</h1>
        </div>
        <p>${esc(COMBO.desc)}</p>
      </section>

      <h2 class="section-title">🧩 三步协作法</h2>
      <div class="combo-grid" style="grid-template-columns:1fr 1fr 1fr">
        ${stepsHtml}
      </div>

      <h2 class="section-title">🏃 联合实战：企业 AI 落地学习站</h2>
      <div class="card">
        ${practiceHtml}
      </div>

      <h2 class="section-title">🔄 能力对照</h2>
      <div class="modules">
        ${TRACKS.map((t) => `
          <div class="module-card">
            <h2>${t.icon} ${esc(t.title)}</h2>
            <div class="mdesc">${esc(t.subtitle)}</div>
            <p style="color:var(--text-2);font-size:14px">${esc(t.desc)}</p>
            <div class="lesson-nav" style="margin-top:12px">
              <a class="btn btn-ghost" href="#/track/${t.id}">进入路径</a>
              <a class="btn" style="background:${t.color}" href="#/lesson/${t.id}/0/0">从第一课开始</a>
            </div>
          </div>`).join("")}
      </div>
    </div>`;
}

/* ---------- 路由 ---------- */
function route() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return renderHome();
  if (parts[0] === "track" && parts[1]) return renderTrack(parts[1]);
  if (parts[0] === "cases") return renderCases();
  if (parts[0] === "case" && parts[1]) return renderCase(parts[1]);
  if (parts[0] === "combo") return renderCombo();
  if (parts[0] === "lesson" && parts[1] !== undefined && parts[2] !== undefined && parts[3] !== undefined) {
    return renderLesson(parts[1], Number(parts[2]), Number(parts[3]));
  }
  renderHome();
}

/* ---------- 启动 ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  route();
  window.addEventListener("hashchange", route);
  window.scrollTo(0, 0);
});
