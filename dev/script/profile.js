// Member profile: view anyone's profile, edit your own.
document.addEventListener("DOMContentLoaded", async () => {
  const { el, initials, color, timeAgo, act } = DevKitUI;
  const root = document.getElementById("profile");
  const form = document.getElementById("profile-form");
  const message = document.getElementById("profile-message");
  const f = form.elements;

  root.append(el("p", { class: "muted", text: "Loading profile…" }));
  try {
    await DevKitData.ready;
  } catch {
    root.replaceChildren();
    return;
  }

  const requested = new URLSearchParams(location.search).get("id");

  function load() {
    return requested ? DevKitAuth.profile(requested) : DevKitAuth.me();
  }

  function stat(value, label) {
    return el("li", {}, el("strong", { text: String(value) }), el("span", { text: label }));
  }

  function render() {
    const session = DevKitAuth.current();
    const m = load();
    root.replaceChildren();

    if (!m) {
      root.append(
        el("div", { class: "empty" },
          el("strong", { text: requested ? "Member not found." : "You are not logged in." }),
          requested ? "This profile does not exist. " : "Log in to see your profile. ",
          el("a", { href: requested ? "members.html" : "login.html", text: requested ? "See all members" : "Log in" }))
      );
      return;
    }

    const isMe = session && session.id === m.id;
    const name = `${m.firstName} ${m.lastName}`.trim();
    document.title = `${name} - Dev Kit`;

    const allPosts = DevKitPosts.all();
    const posts = allPosts.filter((p) => p.authorId === m.id);
    const replies = allPosts.reduce((n, p) => n + p.replies.filter((r) => r.authorId === m.id).length, 0);
    const projects = DevKitProjects.byAuthor(m.id);
    const likes = posts.reduce((n, p) => n + p.likes.length, 0) + projects.reduce((n, p) => n + p.likes.length, 0);

    // ---------- Header card ----------
    const avatar = el("span", { class: "avatar xl", "aria-hidden": "true", text: initials(m.firstName, m.lastName) });
    avatar.style.background = color(name);

    const meta = el("p", { class: "profile-meta" });
    meta.append(m.role || "Member");
    if (m.location) meta.append(" · " + m.location);
    meta.append(" · joined " + new Date(m.joined).toLocaleDateString(undefined, { month: "long", year: "numeric" }));

    const links = el("div", { class: "profile-links" });
    if (m.github) links.append(el("a", { href: "https://github.com/" + encodeURIComponent(m.github), target: "_blank", rel: "noopener", text: "github/" + m.github }));
    const site = DevKitAuth.safeUrl(m.website);
    if (site) links.append(el("a", { href: site, target: "_blank", rel: "noopener nofollow", text: new URL(site).hostname }));

    const head = el("section", { class: "profile-card" },
      avatar,
      el("div", { class: "profile-main" },
        el("h1", { text: name }),
        meta,
        el("p", { class: "profile-bio", text: m.bio || (isMe ? "Add a short bio so other members know you." : "No bio yet.") }),
        m.skills && m.skills.length ? el("div", { class: "chips" }, ...m.skills.map((s) => el("span", { class: "chip", text: s }))) : null,
        links.childNodes.length ? links : null));

    if (isMe) {
      const edit = el("button", { type: "button", class: "btn btn-ghost profile-edit", text: "Edit profile" });
      edit.addEventListener("click", openForm);
      head.append(edit);
    }

    root.append(head);
    root.append(el("ul", { class: "stats profile-stats" },
      stat(posts.length, "posts"), stat(replies, "replies"), stat(projects.length, "projects"), stat(likes, "likes received")));

    // ---------- Projects ----------
    const projSection = el("section", { class: "profile-section" }, el("h2", { class: "section-title", text: "Projects" }));
    if (projects.length) {
      projSection.append(el("div", { class: "mini-list" }, ...projects.map((p) =>
        el("a", { class: "mini-item", href: "projects.html#project-" + encodeURIComponent(p.id) },
          el("strong", { text: p.title }), el("span", { text: p.tags.join(" · ") || timeAgo(p.created) })))));
    } else {
      projSection.append(el("p", { class: "muted", text: isMe ? "No projects yet. Share one on the Projects page." : "No projects yet." }));
    }
    root.append(projSection);

    // ---------- Posts ----------
    const postSection = el("section", { class: "profile-section" }, el("h2", { class: "section-title", text: "Posts" }));
    if (posts.length) {
      postSection.append(el("div", { class: "mini-list" }, ...posts.map((p) =>
        el("a", { class: "mini-item", href: "community.html#post-" + encodeURIComponent(p.id) },
          el("strong", { text: p.title }), el("span", { text: `${p.topic} · ${timeAgo(p.created)} · ${p.replies.length} replies` })))));
    } else {
      postSection.append(el("p", { class: "muted", text: "No posts yet." }));
    }
    root.append(postSection);
  }

  // ---------- Edit form ----------
  function openForm() {
    const m = DevKitAuth.me();
    if (!m) return;
    f.firstName.value = m.firstName;
    f.lastName.value = m.lastName;
    f.role.value = m.role || "IT Learner";
    f.location.value = m.location || "";
    f.bio.value = m.bio || "";
    f.skills.value = (m.skills || []).join(", ");
    f.github.value = m.github || "";
    f.website.value = m.website || "";
    message.textContent = "";
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    f.firstName.focus();
  }

  document.getElementById("cancel-edit").addEventListener("click", () => {
    form.hidden = true;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    act(button, async () => {
      try {
        await DevKitAuth.updateProfile(Object.fromEntries(new FormData(form)));
      } catch (err) {
        message.textContent = err.message;
        return;
      }
      form.hidden = true;
      render();
      document.querySelectorAll(".member-name").forEach((n) => (n.textContent = "Hi, " + DevKitAuth.current().firstName));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  render();
});
