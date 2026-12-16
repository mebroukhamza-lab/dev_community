// Project showcase page
document.addEventListener("DOMContentLoaded", async () => {
  const { el, color, timeAgo, authorLink, act } = DevKitUI;

  const grid = document.getElementById("projects");
  const search = document.getElementById("project-search");
  const tagBox = document.getElementById("tag-filter");
  const form = document.getElementById("project-form");
  const message = document.getElementById("project-message");
  let activeTag = "";

  grid.append(el("p", { class: "muted", text: "Loading projects…" }));
  try {
    await DevKitData.ready;
  } catch {
    grid.replaceChildren();
    return;
  }
  const session = DevKitAuth.current();

  // ---------- Share form ----------
  document.getElementById("share-project").addEventListener("click", () => {
    form.hidden = false;
    form.elements.title.focus();
  });
  document.getElementById("cancel-project").addEventListener("click", () => {
    form.reset();
    form.hidden = true;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    message.textContent = "";
    act(button, async () => {
      try {
        await DevKitProjects.create(Object.fromEntries(new FormData(form)));
      } catch (err) {
        message.textContent = err.message;
        return;
      }
      form.reset();
      form.hidden = true;
      render();
    });
  });

  // ---------- Cards ----------
  function cover(p) {
    const c1 = color(p.title);
    const c2 = color(p.title + "x");
    const box = el("div", { class: "project-cover", "aria-hidden": "true" },
      el("span", { text: p.title.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() }));
    box.style.background = `linear-gradient(135deg, ${c1}33, ${c2}22), #0E1117`;
    box.style.color = c1;
    return box;
  }

  function card(p) {
    const liked = session && p.likes.includes(session.id);
    const like = el("button", {
      type: "button",
      class: "action" + (liked ? " liked" : ""),
      "aria-pressed": String(!!liked),
      text: `${liked ? "♥" : "♡"} ${p.likes.length}`,
    });
    like.addEventListener("click", () => {
      if (!session) return (location.href = "login.html");
      act(like, async () => {
        await DevKitProjects.toggleLike(p.id);
        render();
      });
    });

    const links = el("div", { class: "project-links" });
    const live = DevKitAuth.safeUrl(p.url);
    const code = DevKitAuth.safeUrl(p.repo);
    if (live) links.append(el("a", { href: live, target: "_blank", rel: "noopener nofollow", class: "btn btn-primary btn-small", text: "Live demo" }));
    if (code) links.append(el("a", { href: code, target: "_blank", rel: "noopener nofollow", class: "btn btn-ghost btn-small", text: "Code" }));

    const foot = el("div", { class: "project-foot" },
      el("span", { class: "muted" }, "by ", authorLink(p.author, p.authorId), " · " + timeAgo(p.created)),
      like);

    if (session && session.id === p.authorId) {
      const del = el("button", { type: "button", class: "action danger", text: "Delete" });
      del.addEventListener("click", () => {
        if (!confirm("Delete this project?")) return;
        act(del, async () => {
          await DevKitProjects.remove(p.id);
          render();
        });
      });
      foot.append(del);
    }

    return el("article", { class: "project-card", id: "project-" + p.id },
      cover(p),
      el("div", { class: "project-body" },
        el("h3", { text: p.title }),
        el("p", { text: p.description }),
        p.tags.length ? el("div", { class: "chips" }, ...p.tags.map((t) => el("span", { class: "chip", text: t }))) : null,
        links,
        foot));
  }

  function renderTags(projects) {
    const tags = [...new Set(projects.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b));
    tagBox.replaceChildren();
    ["", ...tags].forEach((t) => {
      const b = el("button", { type: "button", class: "chip chip-button", "aria-pressed": String(t === activeTag), text: t || "All" });
      b.addEventListener("click", () => {
        activeTag = t;
        render();
      });
      tagBox.append(b);
    });
  }

  function render() {
    const all = DevKitProjects.all();
    renderTags(all);
    const q = search.value.trim().toLowerCase();
    const shown = all.filter((p) =>
      (!activeTag || p.tags.includes(activeTag)) &&
      (!q || (p.title + " " + p.description + " " + p.tags.join(" ") + " " + p.author).toLowerCase().includes(q)));

    grid.replaceChildren();
    if (!shown.length) {
      grid.append(el("div", { class: "empty" }, el("strong", { text: "No project found." }), session ? "Be the first to share one!" : "Log in to share yours."));
      return;
    }
    grid.append(el("div", { class: "project-grid" }, ...shown.map(card)));
  }

  search.addEventListener("input", render);
  render();

  if (location.hash.startsWith("#project-")) {
    const node = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (node) {
      node.classList.add("highlight");
      node.scrollIntoView({ block: "center" });
    }
  }
});
