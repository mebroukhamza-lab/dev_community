// Member profile: view anyone's profile, edit your own.
document.addEventListener("DOMContentLoaded", () => {
  const { el, initials, color, timeAgo } = DevKitUI;
  const root = document.getElementById("profile");
  const form = document.getElementById("profile-form");
  const message = document.getElementById("profile-message");

  const session = DevKitAuth.current();
  const requested = new URLSearchParams(location.search).get("id");
  const me = DevKitAuth.me();

  function load() {
    return requested ? DevKitAuth.profile(requested) : me;
  }

  function stat(value, label) {
    return el("li", {}, el("strong", { text: String(value) }), el("span", { text: label }));
  }

  function render() {
    const m = load();
    root.replaceChildren();

    if (!m) {
      root.append(
        el("div", { class: "empty" },
          el("strong", { text: requested ? "Member not found." : "You are not logged in." }),
          requested ? "This profile does not exist on this device. " : "Log in to see your profile. ",
          el("a", { href: requested ? "members.html" : "login.html", text: requested ? "See all members" : "Log in" })
        )
      );
      return;
    }

    const isMe = session && session.email === m.email;
    const name = `${m.firstName} ${m.lastName}`.trim();
    document.title = `${name} - Dev Kit`;

    const posts = DevKitPosts.all().filter((p) => p.authorEmail === m.email);
    const replies = DevKitPosts.all().reduce((n, p) => n + p.replies.filter((r) => r.authorEmail === m.email).length, 0);
    const projects = DevKitProjects.byAuthor(m.email);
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
    if (m.website) links.append(el("a", { href: m.website, target: "_blank", rel: "noopener nofollow", text: new URL(m.website).hostname }));

    const head = el("section", { class: "profile-card" },
      avatar,
      el("div", { class: "profile-main" },
        el("h1", { text: name }),
        meta,
        el("p", { class: "profile-bio", text: m.bio || (isMe ? "Add a short bio so other members know you." : "No bio yet.") }),
        m.skills && m.skills.length ? el("div", { class: "chips" }, ...m.skills.map((s) => el("span", { class: "chip", text: s }))) : null,
        links.childNodes.length ? links : null
      )
    );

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
        el("a", { class: "mini-item", href: "projects.html#project-" + p.id },
          el("strong", { text: p.title }), el("span", { text: p.tags.join(" · ") || timeAgo(p.created) })))));
    } else {
      projSection.append(el("p", { class: "muted", text: isMe ? "No projects yet. Share one on the Projects page." : "No projects yet." }));
    }
    root.append(projSection);

    // ---------- Posts ----------
    const postSection = el("section", { class: "profile-section" }, el("h2", { class: "section-title", text: "Posts" }));
    if (posts.length) {
      postSection.append(el("div", { class: "mini-list" }, ...posts.map((p) =>
        el("a", { class: "mini-item", href: "community.html#post-" + p.id },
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
    form.elements.firstName.value = m.firstName;
    form.elements.lastName.value = m.lastName;
    form.elements.role.value = m.role || "IT Learner";
    form.elements.location.value = m.location || "";
    form.elements.bio.value = m.bio || "";
    form.elements.skills.value = (m.skills || []).join(", ");
    form.elements.github.value = m.github || "";
    form.elements.website.value = m.website || "";
    message.textContent = "";
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.firstName.focus();
  }

  document.getElementById("cancel-edit").addEventListener("click", () => {
    form.hidden = true;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(form));
      DevKitAuth.updateProfile(data);
      form.hidden = true;
      render();
      document.querySelectorAll(".member-name").forEach((n) => (n.textContent = "Hi, " + DevKitAuth.current().firstName));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      message.textContent = err.message;
    }
  });

  render();
});
