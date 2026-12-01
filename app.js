const grid = document.getElementById("games-grid");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("game-search");
const engineSelect = document.getElementById("engine-select");
const genreContainer = document.getElementById("genre-filters");
const resultsCount = document.getElementById("results-count");
const resetBtn = document.getElementById("reset-filters");

const dialog = document.getElementById("game-dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogMeta = document.getElementById("dialog-meta");
const dialogSummary = document.getElementById("dialog-summary");
const dialogControls = document.getElementById("dialog-controls");
const dialogPlay = document.getElementById("dialog-play");
const dialogClose = document.getElementById("dialog-close");
const dialogCancel = document.getElementById("dialog-cancel");

let allGames = [];
let activeGenre = "all";
let activeEngine = "all";
let searchQuery = "";
let announceTimer = null;

function createGameCard(game) {
  const wrapper = document.createElement("div");
  wrapper.className = "card-wrapper";

  const article = document.createElement("article");
  article.className = "game-card";

  const header = document.createElement("div");
  header.className = "card-header";

  const eyebrow = document.createElement("div");
  eyebrow.className = "card-eyebrow";
  const devSpan = document.createElement("span");
  devSpan.textContent = game.developer;
  const yearSpan = document.createElement("span");
  yearSpan.textContent = String(game.year);
  eyebrow.append(devSpan, yearSpan);

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = game.title;
  header.append(eyebrow, title);

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = game.summary;

  const tags = document.createElement("div");
  tags.className = "card-tags";

  const genreBadge = document.createElement("span");
  genreBadge.className = "badge";
  genreBadge.textContent = game.genre;

  const engineBadge = document.createElement("span");
  engineBadge.className = "badge";
  engineBadge.dataset.engine = game.engine;
  engineBadge.textContent = game.engineLabel;
  tags.append(genreBadge, engineBadge);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const playLink = document.createElement("a");
  playLink.className = "btn-primary";
  playLink.href = game.playUrl;
  playLink.target = "_blank";
  playLink.rel = "noopener noreferrer";
  playLink.textContent = "Play in Browser";
  playLink.setAttribute("aria-label", `Play ${game.title} in Browser`);

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "btn-secondary";
  detailsBtn.textContent = "Controls";
  detailsBtn.setAttribute("aria-label", `View controls and details for ${game.title}`);
  detailsBtn.addEventListener("click", () => openDetails(game));

  actions.append(playLink, detailsBtn);
  article.append(header, summary, tags, actions);
  wrapper.append(article);
  return wrapper;
}

function openDetails(game) {
  dialogMeta.textContent = `${game.developer} • ${game.year} • ${game.engineLabel}`;
  dialogTitle.textContent = game.title;
  dialogSummary.textContent = game.summary;
  dialogControls.textContent = game.controls;
  dialogPlay.href = game.playUrl;
  dialog.showModal();
}

function updateLiveCount(count, total) {
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    resultsCount.textContent =
      count === total
        ? `Showing all ${total} playable PC classics`
        : `Showing ${count} of ${total} playable PC classics`;
  }, 150);
}

function renderGames() {
  const query = searchQuery.trim().toLowerCase();
  const filtered = allGames.filter((game) => {
    const matchesGenre = activeGenre === "all" || game.genre === activeGenre;
    const matchesEngine = activeEngine === "all" || game.engine === activeEngine;
    const matchesQuery =
      !query ||
      game.title.toLowerCase().includes(query) ||
      game.developer.toLowerCase().includes(query) ||
      game.genre.toLowerCase().includes(query) ||
      game.summary.toLowerCase().includes(query) ||
      (Array.isArray(game.aliases) &&
        game.aliases.some((alias) => alias.toLowerCase().includes(query))) ||
      String(game.year).includes(query);

    return matchesGenre && matchesEngine && matchesQuery;
  });

  const fragment = document.createDocumentFragment();
  for (const game of filtered) {
    fragment.append(createGameCard(game));
  }

  grid.replaceChildren(fragment);
  emptyState.hidden = filtered.length > 0;
  resetBtn.hidden = activeGenre === "all" && activeEngine === "all" && !query;
  updateLiveCount(filtered.length, allGames.length);
}

genreContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-genre]");
  if (!button) return;

  activeGenre = button.dataset.genre;
  for (const pill of genreContainer.querySelectorAll("button[data-genre]")) {
    pill.setAttribute("aria-pressed", String(pill === button));
  }
  renderGames();
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderGames();
});

engineSelect.addEventListener("change", (event) => {
  activeEngine = event.target.value;
  renderGames();
});

resetBtn.addEventListener("click", () => {
  activeGenre = "all";
  activeEngine = "all";
  searchQuery = "";
  searchInput.value = "";
  engineSelect.value = "all";
  for (const pill of genreContainer.querySelectorAll("button[data-genre]")) {
    pill.setAttribute("aria-pressed", String(pill.dataset.genre === "all"));
  }
  renderGames();
});

dialogClose.addEventListener("click", () => dialog.close());
dialogCancel.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

async function init() {
  try {
    const response = await fetch("./games.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    allGames = await response.json();
    renderGames();
  } catch (error) {
    resultsCount.textContent = "Unable to load game catalog.";
    console.error("Failed to load games.json:", error);
  }
}

init();
