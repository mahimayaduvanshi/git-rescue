import { CATEGORIES, PANICS, SCENARIOS } from "../data/scenarios.js";
import { COMMAND_CATEGORIES, COMMANDS } from "../data/commands.js";

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const PRIORITY_COMMANDS = [
  "git status",
  "git add .",
  'git commit -m "message"',
  "git reset --soft HEAD~1",
  "git reset --hard HEAD~1",
  "git revert HEAD",
  "git merge --abort",
  "git switch -c <name>",
  'git stash push -m "wip"',
  "git reflog"
];

const PRIORITY_INDEX = new Map(PRIORITY_COMMANDS.map((cmd, idx) => [cmd, idx]));
const DEFAULT_ORDERED_COMMANDS = [...COMMANDS].sort((a, b) => {
  const pa = PRIORITY_INDEX.has(a.command) ? PRIORITY_INDEX.get(a.command) : Number.MAX_SAFE_INTEGER;
  const pb = PRIORITY_INDEX.has(b.command) ? PRIORITY_INDEX.get(b.command) : Number.MAX_SAFE_INTEGER;
  return pa - pb;
});

const state = {
  view: "categories", // "categories" | "question" | "result"
  history: [],
  activeCategory: null,
  activeNode: null,
  activeScenarioId: null,
  crumbs: [],
  varValues: {},
  searchQuery: "",
  activeCommandCategory: "All",
  commandsExpanded: false
};

const els = {
  panicsGrid: document.getElementById("panics-grid"),
  quizSection: document.getElementById("quiz"),
  quizTopbar: document.getElementById("quiz-topbar"),
  progressFill: document.getElementById("progress-fill"),
  quizBreadcrumb: document.getElementById("quiz-breadcrumb"),
  quizBackBtn: document.getElementById("quiz-back-btn"),
  quizResetBtn: document.getElementById("quiz-reset-btn"),
  quizStage: document.getElementById("quiz-stage"),
  commandSearch: document.getElementById("command-search"),
  clearSearchBtn: document.getElementById("clear-search-btn"),
  slashHint: document.getElementById("slash-hint"),
  commandsCount: document.getElementById("commands-count"),
  categoryFilters: document.getElementById("category-filters"),
  commandsContainer: document.getElementById("commands-container")
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  return new Promise((resolve, reject) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error("Copy failed"));
    } catch (err) {
      document.body.removeChild(ta);
      reject(err);
    }
  });
}

function flashButtonText(btn, nextLabel, restoreLabel) {
  if (!btn) return;
  if (btn._copyTimer) clearTimeout(btn._copyTimer);
  btn.textContent = nextLabel;
  btn.classList.add("copied");
  btn._copyTimer = setTimeout(() => {
    btn.textContent = restoreLabel;
    btn.classList.remove("copied");
  }, 1800);
}

/**
 * Automatically detect <placeholder> tokens inside scenario commands.
 */
function extractPlaceholders(scenario) {
  const seen = new Set();
  const list = [];
  const tokenRegex = /<([a-zA-Z0-9_-]+)>/g;

  const addToken = (token) => {
    if (seen.has(token)) return;
    seen.add(token);
    const inner = token.replace(/^<|>$/g, "");
    const hint = (scenario.varHints && scenario.varHints[token]) || {};
    const fallbackLabel = inner.replace(/[-_]/g, " ");
    list.push({
      key: token,
      label: hint.label || fallbackLabel,
      placeholder: hint.placeholder || token
    });
  };

  for (const p of scenario.placeholders || []) {
    addToken(p);
  }

  for (const cmd of scenario.commands || []) {
    let match;
    while ((match = tokenRegex.exec(cmd)) !== null) {
      addToken(match[0]);
    }
  }
  return list;
}

function resolveScenarioCommands(scenario, detectedVars) {
  return (scenario.commands || []).map((line) => {
    let resolved = line;
    for (const v of detectedVars) {
      const val = (state.varValues[v.key] || "").trim();
      if (val) {
        resolved = resolved.split(v.key).join(val);
      }
    }
    return resolved;
  });
}

function formatCommandLineHtml(line, detectedVars) {
  let html = escapeHtml(line);
  for (const v of detectedVars) {
    const val = (state.varValues[v.key] || "").trim();
    if (!val) {
      const escapedToken = escapeHtml(v.key);
      html = html
        .split(escapedToken)
        .join('<span class="cmd-var-highlight">' + escapedToken + "</span>");
    }
  }
  return html;
}

function getBadgeClass(level) {
  if (level === "DANGER") return "badge badge-danger";
  if (level === "CAREFUL") return "badge badge-careful";
  return "badge badge-safe";
}

function updateHashForScenario(id) {
  const targetHash = "#fix/" + id;
  if (window.location.hash !== targetHash) {
    try {
      history.replaceState(null, "", targetHash);
    } catch (_) {
      window.location.hash = targetHash;
    }
  }
}

function clearFixHash() {
  if (window.location.hash.startsWith("#fix/")) {
    try {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (_) {
      window.location.hash = "";
    }
  }
}

function scrollToQuiz() {
  els.quizSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetQuiz(shouldScroll) {
  state.view = "categories";
  state.history = [];
  state.activeCategory = null;
  state.activeNode = null;
  state.activeScenarioId = null;
  state.crumbs = [];
  state.varValues = {};
  clearFixHash();
  renderQuiz();
  if (shouldScroll) scrollToQuiz();
}

function startCategory(categoryId) {
  const cat = CATEGORY_MAP[categoryId];
  if (!cat) return;
  state.history = [];
  state.activeCategory = cat;
  state.activeNode = cat.tree;
  state.activeScenarioId = null;
  state.crumbs = [cat.title.toUpperCase()];
  state.varValues = {};
  state.view = "question";
  clearFixHash();
  renderQuiz();
}

function chooseOption(optionIndex) {
  if (state.view !== "question" || !state.activeNode) return;
  const opt = state.activeNode.options[optionIndex];
  if (!opt) return;

  state.history.push({
    view: "question",
    activeCategory: state.activeCategory,
    activeNode: state.activeNode,
    crumbs: [...state.crumbs]
  });

  const nextCrumbs = [...state.crumbs, opt.crumb];

  if (opt.scenarioId) {
    state.crumbs = nextCrumbs;
    state.activeScenarioId = opt.scenarioId;
    state.activeNode = null;
    state.view = "result";
    state.varValues = {};
    updateHashForScenario(opt.scenarioId);
    renderQuiz();
  } else if (opt.next) {
    state.crumbs = nextCrumbs;
    state.activeNode = opt.next;
    state.view = "question";
    renderQuiz();
  }
}

function openScenarioDirect(scenarioId, sourceLabel, shouldScroll) {
  const scenario = SCENARIOS[scenarioId];
  const cat = scenario ? CATEGORY_MAP[scenario.categoryId] : null;

  state.history = [];
  state.activeCategory = cat || null;
  state.activeNode = null;
  state.activeScenarioId = scenarioId;
  state.crumbs = [
    sourceLabel || "DIRECT FIX",
    cat ? cat.title.toUpperCase() : "RECOVERY",
    scenarioId.replace(/-/g, " ").toUpperCase()
  ];
  state.varValues = {};
  state.view = "result";
  updateHashForScenario(scenarioId);
  renderQuiz();
  if (shouldScroll) {
    scrollToQuiz();
  }
}

function stepBack() {
  if (state.history.length > 0) {
    const prev = state.history.pop();
    state.view = prev.view;
    state.activeCategory = prev.activeCategory;
    state.activeNode = prev.activeNode;
    state.crumbs = prev.crumbs;
    state.activeScenarioId = null;
    clearFixHash();
    renderQuiz();
  } else {
    resetQuiz(false);
  }
}

function renderPanics() {
  els.panicsGrid.innerHTML = PANICS.map(
    (p) =>
      '<button type="button" class="panic-card" data-panic-scenario="' +
      escapeHtml(p.scenarioId) +
      '">' +
        "<span>" +
          '<span class="panic-title">' + escapeHtml(p.title) + "</span>" +
          '<span class="panic-desc">' + escapeHtml(p.desc) + "</span>" +
        "</span>" +
        '<span class="card-arrow" aria-hidden="true">→</span>' +
      "</button>"
  ).join("");

  els.panicsGrid.querySelectorAll("[data-panic-scenario]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openScenarioDirect(btn.getAttribute("data-panic-scenario"), "COMMON PANICS", true);
    });
  });
}

function renderQuizTopbar() {
  if (state.view === "categories") {
    els.quizTopbar.hidden = true;
    els.progressFill.style.transform = "scaleX(0)";
    return;
  }

  els.quizTopbar.hidden = false;
  let pct = 34;
  if (state.view === "question") {
    pct = state.history.length === 0 ? 45 : 75;
  } else if (state.view === "result") {
    pct = 100;
  }
  els.progressFill.style.transform = "scaleX(" + pct / 100 + ")";
  els.quizBreadcrumb.textContent = state.crumbs.join(" → ");
}

function renderCategories() {
  const cardsHtml = CATEGORIES.map(
    (cat) =>
      '<button type="button" class="category-card" data-category-id="' + escapeHtml(cat.id) + '">' +
        "<span>" +
          '<span class="category-title">' + escapeHtml(cat.title) + "</span>" +
          '<span class="category-desc">' + escapeHtml(cat.desc) + "</span>" +
        "</span>" +
        '<span class="card-arrow" aria-hidden="true">→</span>' +
      "</button>"
  ).join("");

  els.quizStage.innerHTML = '<div class="paper-grid-2 step-enter">' + cardsHtml + "</div>";

  els.quizStage.querySelectorAll("[data-category-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      startCategory(btn.getAttribute("data-category-id"));
    });
  });
}

function renderQuestion() {
  const node = state.activeNode;
  if (!node) return;
  const stepNum = state.history.length + 2;

  const buttonsHtml = node.options
    .map(
      (opt, idx) =>
        '<button type="button" class="answer-btn" data-option-idx="' + idx + '">' +
          "<span>" + escapeHtml(opt.label) + "</span>" +
          '<span class="key-hint">[' + escapeHtml(opt.hint) + "]</span>" +
        "</button>"
    )
    .join("");

  els.quizStage.innerHTML =
    '<div class="question-box step-enter">' +
      '<p class="question-kicker">STEP 0' + stepNum + " · SELECT ONE</p>" +
      '<h3 class="question-text">' + escapeHtml(node.question) + "</h3>" +
      '<div class="answers-grid">' + buttonsHtml + "</div>" +
    "</div>";

  els.quizStage.querySelectorAll("[data-option-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      chooseOption(Number(btn.getAttribute("data-option-idx")));
    });
  });
}

function renderTerminalLines(scenario, detectedVars) {
  const linesContainer = document.getElementById("result-terminal-lines");
  if (!linesContainer) return;
  const resolved = resolveScenarioCommands(scenario, detectedVars);
  linesContainer.innerHTML = resolved
    .map(
      (line) =>
        '<div class="cmd-line"><span class="cmd-prompt" aria-hidden="true">$</span><span>' +
        formatCommandLineHtml(line, detectedVars) +
        "</span></div>"
    )
    .join("");
}

function renderResult() {
  const scenario = SCENARIOS[state.activeScenarioId];

  if (!scenario) {
    const sampleIds = Object.keys(SCENARIOS);
    const sampleButtons = sampleIds
      .map(
        (id) =>
          '<button type="button" class="btn-row" data-load-sample="' + escapeHtml(id) + '">Load ' + escapeHtml(id) + " →</button>"
      )
      .join("");

    els.quizStage.innerHTML =
      '<div class="result-panel step-enter">' +
        '<div class="result-header">' +
          '<div class="result-title-group">' +
            '<span class="badge badge-careful">PENDING</span>' +
            '<h3 class="result-title">Scenario "' + escapeHtml(state.activeScenarioId || "") + '" not yet loaded</h3>' +
          "</div>" +
        "</div>" +
        '<div class="notice-box">' +
          "<p>This route is wired and ready in data/scenarios.js. Add the full scenario entry or preview one of the scaffolded sample scenarios below.</p>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' + sampleButtons + "</div>" +
        "</div>" +
      "</div>";

    els.quizStage.querySelectorAll("[data-load-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openScenarioDirect(btn.getAttribute("data-load-sample"), "SAMPLE", false);
      });
    });
    return;
  }

  const detectedVars = extractPlaceholders(scenario);

  const varsHtml = detectedVars.length
    ? '<div class="vars-panel">' +
        '<p class="vars-label">LIVE COMMAND VARIABLES — EDIT BEFORE COPYING</p>' +
        '<div class="vars-grid">' +
        detectedVars
          .map(
            (v) =>
              '<label class="var-field">' +
                '<span class="var-name">' + escapeHtml(v.key) + " — " + escapeHtml(v.label) + "</span>" +
                '<input type="text" class="var-input" data-var-key="' + escapeHtml(v.key) + '" placeholder="' + escapeHtml(v.placeholder) + '" value="' + escapeHtml(state.varValues[v.key] || "") + '" autocomplete="off" spellcheck="false" />' +
              "</label>"
          )
          .join("") +
        "</div>" +
      "</div>"
    : "";

  const level = scenario.dangerLevel || scenario.level || "SAFE";
  const isHardResetDanger =
    Boolean(scenario.reflogLink) ||
    (level === "DANGER" && (scenario.commands || []).some((c) => c.includes("reset --hard")));

  const warningHtml = scenario.warning
    ? '<div class="warning-box ' + (level === "DANGER" ? "is-danger" : "") + '" role="alert">' +
        '<p class="warning-title">' +
          (level === "DANGER" ? "DANGER — READ BEFORE RUNNING" : "CAREFUL — CHECK BEFORE RUNNING") +
        "</p>" +
        '<p class="warning-text">' + escapeHtml(scenario.warning) + "</p>" +
        (isHardResetDanger
          ? '<button type="button" class="reflog-rescue-btn" id="reflog-rescue-btn">Already ran it? Recover with reflog →</button>'
          : "") +
      "</div>"
    : "";

  els.quizStage.innerHTML =
    '<div class="result-panel step-enter">' +
      '<div class="result-header">' +
        '<div class="result-title-group">' +
          '<span class="' + getBadgeClass(level) + '">' + escapeHtml(level) + "</span>" +
          '<h3 class="result-title">' + escapeHtml(scenario.title) + "</h3>" +
        "</div>" +
        '<button type="button" class="btn-copy-link" id="copy-link-btn">Copy Link</button>' +
      "</div>" +
      varsHtml +
      '<div class="terminal-block">' +
        '<div class="terminal-top">' +
          '<span class="terminal-label">TERMINAL COMMAND</span>' +
          '<button type="button" class="btn-copy-cmd" id="copy-result-cmd-btn">Copy Command</button>' +
        "</div>" +
        '<div class="terminal-lines" id="result-terminal-lines"></div>' +
      "</div>" +
      warningHtml +
      '<div class="details-grid">' +
        '<div class="detail-cell">' +
          '<p class="detail-label">WHAT THIS DOES</p>' +
          '<p class="detail-body">' + escapeHtml(scenario.whatItDoes) + "</p>" +
        "</div>" +
        '<div class="detail-cell">' +
          '<p class="detail-label">USE THIS WHEN</p>' +
          '<p class="detail-body">' + escapeHtml(scenario.useWhen) + "</p>" +
        "</div>" +
        '<div class="detail-cell">' +
          '<p class="detail-label">SANITY CHECK</p>' +
          '<p class="detail-body">' + escapeHtml(scenario.sanityCheck) + "</p>" +
          (scenario.sanityCmd
            ? '<code class="sanity-code">' + escapeHtml(scenario.sanityCmd) + "</code>"
            : "") +
        "</div>" +
      "</div>" +
    "</div>";

  renderTerminalLines(scenario, detectedVars);

  els.quizStage.querySelectorAll("[data-var-key]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.getAttribute("data-var-key");
      state.varValues[key] = input.value;
      renderTerminalLines(scenario, detectedVars);
    });
  });

  const copyCmdBtn = document.getElementById("copy-result-cmd-btn");
  if (copyCmdBtn) {
    copyCmdBtn.addEventListener("click", () => {
      const text = resolveScenarioCommands(scenario, detectedVars).join("\n");
      copyText(text).then(() => {
        flashButtonText(copyCmdBtn, "Copied ✓", "Copy Command");
      });
    });
  }

  const copyLinkBtn = document.getElementById("copy-link-btn");
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", () => {
      const url = window.location.href.split("#")[0] + "#fix/" + scenario.id;
      copyText(url).then(() => {
        flashButtonText(copyLinkBtn, "Copied ✓", "Copy Link");
      });
    });
  }

  const reflogBtn = document.getElementById("reflog-rescue-btn");
  if (reflogBtn) {
    reflogBtn.addEventListener("click", () => {
      if (SCENARIOS["recover-reflog"]) {
        openScenarioDirect("recover-reflog", "REFLOG RECOVERY", false);
      } else {
        state.activeCommandCategory = "Recovery";
        state.searchQuery = "reflog";
        els.commandSearch.value = "reflog";
        renderCategoryFilters();
        renderCommandsList();
        document.getElementById("commands").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }
}

function renderQuiz() {
  renderQuizTopbar();
  if (state.view === "categories") renderCategories();
  else if (state.view === "question") renderQuestion();
  else if (state.view === "result") renderResult();
}

function renderCategoryFilters() {
  els.categoryFilters.innerHTML = COMMAND_CATEGORIES.map((cat) => {
    const isActive = state.activeCommandCategory === cat;
    return (
      '<button type="button" class="filter-tab' +
      (isActive ? " is-active" : "") +
      '" data-filter-cat="' +
      escapeHtml(cat) +
      '" aria-pressed="' +
      String(isActive) +
      '">' +
      escapeHtml(cat) +
      "</button>"
    );
  }).join("");

  els.categoryFilters.querySelectorAll("[data-filter-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCommandCategory = btn.getAttribute("data-filter-cat");
      renderCategoryFilters();
      renderCommandsList();
    });
  });
}

function renderCommandsList() {
  const q = state.searchQuery.trim().toLowerCase();
  const activeCat = state.activeCommandCategory;
  const isDefaultUnfiltered = activeCat === "All" && q.length === 0;

  const sourceList = isDefaultUnfiltered ? DEFAULT_ORDERED_COMMANDS : COMMANDS;
  const filtered = sourceList.filter((item) => {
    const matchesCategory = activeCat === "All" || item.category === activeCat;
    if (!matchesCategory) return false;
    if (!q) return true;
    const itemLevel = item.dangerLevel || item.level || "SAFE";
    const itemMeaning = item.meaning || item.description || "";
    const haystack = [
      item.command,
      item.category,
      itemLevel,
      itemMeaning,
      item.keywords || ""
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const DEFAULT_LIMIT = 10;
  const canToggleExpand = isDefaultUnfiltered && filtered.length > DEFAULT_LIMIT;
  const visibleCommands =
    canToggleExpand && !state.commandsExpanded
      ? filtered.slice(0, DEFAULT_LIMIT)
      : filtered;

  if (isDefaultUnfiltered) {
    els.commandsCount.textContent =
      "Showing " + visibleCommands.length + " of " + COMMANDS.length;
  } else {
    els.commandsCount.textContent =
      "Showing " + filtered.length + (filtered.length === 1 ? " match" : " matches");
  }

  els.clearSearchBtn.hidden = q.length === 0;
  els.slashHint.hidden = q.length > 0 || document.activeElement === els.commandSearch;

  if (filtered.length === 0) {
    els.commandsContainer.innerHTML =
      '<div class="empty-search">' +
        "<p>No matching command in this filter. Try clearing search or switching to All.</p>" +
        '<button type="button" class="btn-row" id="reset-empty-filters">Reset filters</button>' +
      "</div>";

    const resetBtn = document.getElementById("reset-empty-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.searchQuery = "";
        state.activeCommandCategory = "All";
        els.commandSearch.value = "";
        renderCategoryFilters();
        renderCommandsList();
        els.commandSearch.focus();
      });
    }
    return;
  }

  const rowsHtml = visibleCommands
    .map((item) => {
      const itemLevel = item.dangerLevel || item.level || "SAFE";
      const itemMeaning = item.meaning || item.description || "";
      const cmdIndex = COMMANDS.indexOf(item);
      return (
        '<div class="cmd-row">' +
          '<div class="cmd-row-left">' +
            '<span class="' + getBadgeClass(itemLevel) + '">' + escapeHtml(itemLevel) + "</span>" +
            '<div class="cmd-row-code-wrap"><code class="cmd-row-code">' + escapeHtml(item.command) + "</code></div>" +
          "</div>" +
          '<div class="cmd-row-desc">' + escapeHtml(itemMeaning) + "</div>" +
          '<div class="cmd-row-actions">' +
            '<button type="button" class="btn-row" data-copy-cmd-idx="' + cmdIndex + '">Copy</button>' +
          "</div>" +
        "</div>"
      );
    })
    .join("");

  let toggleBtnHtml = "";
  if (canToggleExpand) {
    const remainingCount = filtered.length - DEFAULT_LIMIT;
    const toggleLabel = state.commandsExpanded
      ? "Show less"
      : "Show all " + filtered.length + " commands (+" + remainingCount + " more)";
    toggleBtnHtml =
      '<button type="button" class="btn-expand-commands" id="toggle-commands-btn" aria-expanded="' +
      String(state.commandsExpanded) +
      '">' +
      escapeHtml(toggleLabel) +
      "</button>";
  }

  els.commandsContainer.innerHTML =
    '<div class="commands-list">' + rowsHtml + "</div>" + toggleBtnHtml;

  const toggleBtn = document.getElementById("toggle-commands-btn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const wasExpanded = state.commandsExpanded;
      state.commandsExpanded = !state.commandsExpanded;
      renderCommandsList();
      if (wasExpanded) {
        const commandsSection = document.getElementById("commands");
        if (commandsSection && commandsSection.getBoundingClientRect().top < 54) {
          commandsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  }

  els.commandsContainer.querySelectorAll("[data-copy-cmd-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-copy-cmd-idx"));
      const item = COMMANDS[idx];
      if (!item) return;
      copyText(item.command).then(() => {
        flashButtonText(btn, "Copied ✓", "Copy");
      });
    });
  });
}

function handleHashRouting(shouldScroll) {
  const hash = window.location.hash || "";
  if (hash.startsWith("#fix/")) {
    const id = decodeURIComponent(hash.slice(5)).trim();
    if (id && SCENARIOS[id]) {
      openScenarioDirect(id, "SHARED LINK", shouldScroll);
      return true;
    }
  }
  return false;
}

// Event Bindings
document.getElementById("hero-fix-btn").addEventListener("click", () => {
  resetQuiz(true);
});

document.getElementById("hero-browse-btn").addEventListener("click", () => {
  document.getElementById("commands").scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => {
    els.commandSearch.focus({ preventScroll: true });
  }, 220);
});

document.querySelectorAll("[data-nav-quiz]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    resetQuiz(true);
  });
});

els.quizBackBtn.addEventListener("click", stepBack);
els.quizResetBtn.addEventListener("click", () => resetQuiz(false));

els.commandSearch.addEventListener("input", () => {
  state.searchQuery = els.commandSearch.value;
  renderCommandsList();
});

els.commandSearch.addEventListener("focus", () => {
  els.slashHint.hidden = true;
});

els.commandSearch.addEventListener("blur", () => {
  els.slashHint.hidden = els.commandSearch.value.trim().length > 0;
});

els.clearSearchBtn.addEventListener("click", () => {
  state.searchQuery = "";
  els.commandSearch.value = "";
  renderCommandsList();
  els.commandSearch.focus();
});

window.addEventListener("hashchange", () => {
  handleHashRouting(true);
});

document.addEventListener("keydown", (e) => {
  const activeTag = document.activeElement ? document.activeElement.tagName : "";
  const isTyping = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";

  if (e.key === "Escape") {
    if (document.activeElement === els.commandSearch) {
      if (els.commandSearch.value) {
        state.searchQuery = "";
        els.commandSearch.value = "";
        renderCommandsList();
      } else {
        els.commandSearch.blur();
      }
      return;
    }
    if (state.view !== "categories") {
      resetQuiz(false);
    }
    return;
  }

  if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

  if (e.key === "/") {
    e.preventDefault();
    els.commandSearch.scrollIntoView({ behavior: "smooth", block: "center" });
    els.commandSearch.focus();
    return;
  }

  if (state.view === "question" && state.activeNode) {
    const key = e.key.toLowerCase();
    if (key === "1") {
      e.preventDefault();
      chooseOption(0);
    } else if (key === "2") {
      e.preventDefault();
      chooseOption(1);
    } else if (state.activeNode.yesNo) {
      const idx = state.activeNode.options.findIndex(
        (o) => o.hint.toLowerCase() === key
      );
      if (idx !== -1) {
        e.preventDefault();
        chooseOption(idx);
      }
    }
  }
});

// Initial Render
const rawHash = window.location.hash || "";
const hasFixHash = rawHash.startsWith("#fix/") && Boolean(SCENARIOS[decodeURIComponent(rawHash.slice(5)).trim()]);

if (!hasFixHash) {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);
}

renderPanics();
renderCategoryFilters();
renderCommandsList();
const loadedFromHash = handleHashRouting(true);
if (!loadedFromHash) {
  renderQuiz();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
  });
}
