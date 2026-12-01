(() => {
  const { EMAIL, GROUPS, ICON_BASE } = window;
  const root = document.documentElement;
  const themeButton = document.getElementById("theme");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  let preferredTheme;
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") preferredTheme = saved;
  } catch {
    // Theme switching still works when storage is unavailable.
  }

  function applyTheme() {
    const mode = preferredTheme ?? (systemTheme.matches ? "dark" : "light");
    root.dataset.theme = mode;
    themeButton.setAttribute("aria-pressed", String(mode === "dark"));
    themeColor.content = getComputedStyle(root).getPropertyValue("--background").trim();
  }

  applyTheme();
  systemTheme.addEventListener("change", applyTheme);
  themeButton.addEventListener("click", () => {
    preferredTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme();
    try {
      localStorage.setItem("theme", preferredTheme);
    } catch {
      // The choice persists for this page view.
    }
  });
  themeButton.hidden = false;

  const search = document.getElementById("q");
  const chips = document.getElementById("chips");
  const results = document.getElementById("groups");
  const countLabel = document.getElementById("result-count");
  const emptyState = document.getElementById("empty");
  const categoryTemplate = document.getElementById("category-template").content.firstElementChild;
  const profileTemplate = document.getElementById("profile-template").content.firstElementChild;
  let activeCategory = "all";

  function createProfile([name, handle, url, icon]) {
    const row = profileTemplate.cloneNode(true);
    const link = row.querySelector("a");
    const image = row.querySelector("img");
    const initial = row.querySelector(".initial");
    link.href = url;
    if (link.protocol === "https:" || link.protocol === "http:") {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      row.querySelector(".profile-arrow").textContent = "→";
    }
    row.querySelector(".profile-name").textContent = name;
    row.querySelector(".profile-handle").textContent = handle;
    initial.textContent = name[0];
    image.addEventListener("error", () => {
      image.hidden = true;
      initial.hidden = false;
    }, { once: true });
    image.src = ICON_BASE + icon + ".svg";
    return { row, searchText: (name + " " + handle).toLowerCase() };
  }

  const categories = GROUPS.map(({ id, title, items }) => {
    const section = categoryTemplate.cloneNode(true);
    const heading = section.querySelector("h2");
    heading.id = "group-" + id;
    heading.textContent = title;
    section.setAttribute("aria-labelledby", heading.id);

    const profiles = items.map(createProfile);
    section.querySelector("ul").append(...profiles.map(({ row }) => row));
    return { id, section, profiles };
  });
  results.append(...categories.map(({ section }) => section));

  const shortLabels = { ai: "AI & data", writing: "Writing", video: "Video" };
  const filterButtons = [{ id: "all", title: "All" }, ...GROUPS].map(({ id, title }) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.dataset.category = id;
    button.textContent = shortLabels[id] ?? title;
    return button;
  });
  chips.append(...filterButtons);

  function filterProfiles() {
    const term = search.value.trim().toLowerCase();
    let count = 0;
    for (const category of categories) {
      if (activeCategory !== "all" && activeCategory !== category.id) {
        category.section.hidden = true;
        continue;
      }
      let visible = 0;
      for (const { row, searchText } of category.profiles) {
        const matches = searchText.includes(term);
        row.hidden = !matches;
        if (matches) visible++;
      }
      category.section.hidden = visible === 0;
      count += visible;
    }

    emptyState.hidden = count > 0;
    const summary = count === 0 ? "No matching profiles" : count + (count === 1 ? " profile" : " profiles");
    if (countLabel.textContent !== summary) countLabel.textContent = summary;
  }

  function selectCategory(id) {
    activeCategory = id;
    for (const button of filterButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.category === id));
    }
    filterProfiles();
  }

  chips.addEventListener("click", event => {
    const selected = event.target.closest("button[data-category]");
    if (selected) selectCategory(selected.dataset.category);
  });
  search.addEventListener("input", filterProfiles);
  document.getElementById("reset").addEventListener("click", () => {
    search.value = "";
    selectCategory("all");
    search.focus();
  });

  // "/" and Ctrl/Cmd+K focus search. Enter and Down act on the first visible profile.
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.isComposing) return;
    const command = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
    const slash = event.key === "/" && !event.altKey && !event.ctrlKey && !event.metaKey;
    if (!command && !(slash && document.activeElement !== search)) return;
    event.preventDefault();
    search.focus();
  });
  search.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      search.value = "";
      filterProfiles();
      return;
    }
    if (event.key !== "Enter" && event.key !== "ArrowDown") return;
    const first = results.querySelector(".group:not([hidden]) li:not([hidden]) a");
    if (!first) return;
    event.preventDefault();
    if (event.key === "Enter") first.click();
    else first.focus();
  });

  selectCategory("all");
  document.getElementById("tools").hidden = false;

  const copy = document.getElementById("copy");
  const toast = document.getElementById("toast");
  let toastTimer;
  copy.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      copied = true;
    } catch {
      // The address stays visible long enough to select and copy manually.
    }
    toast.textContent = copied ? "Email copied." : EMAIL;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ""; }, copied ? 2200 : 10000);
  });
  copy.hidden = false;

  const clock = document.getElementById("clock");
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit"
  });
  function updateClock() {
    const time = formatter.format(new Date());
    if (clock.dateTime === time) return;
    clock.dateTime = time;
    clock.textContent = time + " local time";
  }
  updateClock();
  clock.hidden = false;
  setInterval(updateClock, 30000);
  document.getElementById("year").textContent = new Date().getFullYear();
})();
