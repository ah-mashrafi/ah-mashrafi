(() => {
  const PROJECT_OWNER = "ah-mashrafi";
  const PROJECT_SLOTS = 3;
  const PROJECT_CACHE_KEY = "repos";
  const PROJECT_CACHE_TTL = 5 * 60 * 1000;
  const PROJECT_REQUEST_TIMEOUT = 6000;
  const LANGUAGE_COLORS = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#4b8bbe",
    HTML: "#e34c26",
    CSS: "#a56bff",
    Java: "#e08a3c",
    C: "#9aa0a6",
    "C++": "#f34b7d",
    "C#": "#6bbf59",
    Go: "#00add8",
    Rust: "#dea584",
    PHP: "#8892bf",
    Shell: "#89e051",
    "Jupyter Notebook": "#f37626",
    Dart: "#00b4ab",
    Kotlin: "#a97bff"
  };

  function startDhakaClock(clock) {
    try {
      const formatter = new Intl.DateTimeFormat("en", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Dhaka"
      });
      const updateClock = () => {
        clock.textContent = `Dhaka, Bangladesh — ${formatter.format(new Date())} local time`;
      };
      updateClock();
      setInterval(updateClock, 30000);
    } catch {
      // The location is already visible in HTML.
    }
  }

  function enableEmailCopy(button, emailLink, status) {
    const address = emailLink.getAttribute("href").slice("mailto:".length);
    const label = button.querySelector("[data-copy-label]") || button;
    const defaultLabel = label.textContent;
    let resetLabel;
    let copying = false;

    button.addEventListener("click", async () => {
      if (copying) return;
      copying = true;
      clearTimeout(resetLabel);
      status.textContent = "";

      try {
        await navigator.clipboard.writeText(address);
        label.textContent = "Copied";
        status.textContent = "Email address copied.";
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(emailLink);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        label.textContent = selection ? "Email selected" : "Copy unavailable";
        status.textContent = selection
          ? "Use your device’s copy command to copy the selected email address."
          : "Select and copy the email address manually.";
      } finally {
        copying = false;
        resetLabel = setTimeout(() => {
          label.textContent = defaultLabel;
        }, 2200);
      }
    });
    button.hidden = false;
  }

  function isProject(project) {
    return project && typeof project.name === "string" && project.name.length > 0
      && typeof project.html_url === "string"
      && project.html_url.toLowerCase().startsWith(`https://github.com/${PROJECT_OWNER}/`);
  }

  function readProjectCache() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(PROJECT_CACHE_KEY));
      // Older versions stored the repository array directly.
      const entry = Array.isArray(cached) ? { projects: cached, savedAt: 0 } : cached;
      if (Array.isArray(entry?.projects) && entry.projects.every(isProject)) {
        return entry;
      }
    } catch {
      // Storage can be unavailable on file URLs or when privacy settings block it.
    }
    return null;
  }

  function writeProjectCache(projects) {
    try {
      sessionStorage.setItem(PROJECT_CACHE_KEY, JSON.stringify({
        projects,
        savedAt: Date.now()
      }));
    } catch {
      // Fetched projects remain available for this page view.
    }
  }

  function projectCard(project) {
    const link = document.createElement("a");
    link.className = "repo";
    link.href = project.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const title = document.createElement("h3");
    title.className = "repo-title";
    const arrow = document.createElement("span");
    arrow.className = "repo-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    title.append(project.name, arrow);

    const description = document.createElement("p");
    description.textContent = project.description || "Open the repository to see the code.";
    link.append(title, description);

    const metadata = document.createElement("div");
    metadata.className = "meta";
    if (project.language) {
      const language = document.createElement("span");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.setAttribute("aria-hidden", "true");
      const color = LANGUAGE_COLORS[project.language];
      if (color) dot.style.setProperty("--c", color);
      language.append(dot, project.language);
      metadata.append(language);
    }
    if (project.stargazers_count > 0) {
      const stars = document.createElement("span");
      const icon = document.createElement("span");
      icon.textContent = "★ ";
      icon.setAttribute("aria-hidden", "true");
      const noun = project.stargazers_count === 1 ? "star" : "stars";
      stars.append(icon, `${project.stargazers_count} ${noun}`);
      metadata.append(stars);
    }
    if (metadata.hasChildNodes()) link.append(metadata);
    return link;
  }

  function renderProjects(grid, projects) {
    const cards = projects.slice(0, PROJECT_SLOTS).map(projectCard);
    while (cards.length < PROJECT_SLOTS) {
      const placeholder = document.createElement("article");
      placeholder.className = "repo repo-placeholder";
      const title = document.createElement("h3");
      title.className = "repo-title";
      title.textContent = "Project coming soon";
      placeholder.append(title);
      cards.push(placeholder);
    }
    grid.replaceChildren(...cards);
  }

  function projectStatus(grid, message) {
    const status = document.createElement("p");
    status.className = "state";
    status.textContent = message;
    grid.replaceChildren(status);
  }

  async function loadProjects(grid) {
    const cached = readProjectCache();
    const cacheAge = Date.now() - cached?.savedAt;

    if (cached) {
      renderProjects(grid, cached.projects);
      if (cacheAge >= 0 && cacheAge < PROJECT_CACHE_TTL) return;
    } else {
      projectStatus(grid, "Loading projects…");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), PROJECT_REQUEST_TIMEOUT);
    try {
      const response = await fetch(
        `https://api.github.com/users/${PROJECT_OWNER}/repos?per_page=100&sort=pushed`,
        { signal: controller.signal }
      );
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const repositories = await response.json();
      if (!Array.isArray(repositories)) throw new Error("Invalid GitHub repository response");

      const projects = repositories.filter(project => isProject(project)
        && !project.fork && !project.archived
        && project.name.toLowerCase() !== PROJECT_OWNER
        && project.name.toLowerCase() !== "ahmashrafi.com")
        .sort((a, b) => b.stargazers_count - a.stargazers_count
          || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
        .slice(0, PROJECT_SLOTS)
        .map(({ name, html_url, description, language, stargazers_count }) => ({
          name, html_url, description, language, stargazers_count
        }));

      writeProjectCache(projects);
      const hasChanged = JSON.stringify(projects) !== JSON.stringify(cached?.projects);
      if (hasChanged && !grid.contains(document.activeElement)) {
        renderProjects(grid, projects);
      }
    } catch {
      if (!cached) {
        projectStatus(grid, "Projects are temporarily unavailable. Browse my repositories on GitHub.");
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  document.getElementById("year").textContent = new Date().getFullYear();
  startDhakaClock(document.getElementById("clock"));
  enableEmailCopy(
    document.getElementById("copy"),
    document.querySelector(".mail"),
    document.getElementById("copy-status")
  );
  loadProjects(document.getElementById("repos"));
})();
