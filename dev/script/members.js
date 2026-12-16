// Member directory. Shows public profile data only (never email or password).
document.addEventListener("DOMContentLoaded", async () => {
  const { el, initials, color } = DevKitUI;
  const grid = document.getElementById("members");
  const search = document.getElementById("member-search");
  const roleFilter = document.getElementById("role-filter");
  const notice = document.getElementById("storage-notice");

  grid.append(el("p", { class: "muted", text: "Loading members…" }));
  try {
    await DevKitData.ready;
  } catch {
    grid.replaceChildren();
    return;
  }

  if (notice) notice.hidden = DevKitAuth.mode === "cloud";

  const session = DevKitAuth.current();
  const members = DevKitAuth.members();

  [...new Set(members.map((m) => m.role).filter(Boolean))].sort().forEach((role) => {
    roleFilter.append(el("option", { value: role, text: role }));
  });

  function card(m) {
    const name = `${m.firstName} ${m.lastName}`.trim();
    const avatar = el("span", { class: "avatar large", "aria-hidden": "true", text: initials(m.firstName, m.lastName) });
    avatar.style.background = color(name);

    const posts = DevKitPosts.countBy(m.id);
    const since = new Date(m.joined).toLocaleDateString(undefined, { month: "long", year: "numeric" });

    const c = el(
      "article",
      { class: "member-card" },
      avatar,
      el("h3", {}, el("a", { href: "profile.html?id=" + encodeURIComponent(m.id), class: "card-link", text: name })),
      el("span", { class: "role", text: m.role || "Member" }),
      el("span", { class: "since", text: `Joined ${since} · ${posts} post${posts === 1 ? "" : "s"}` })
    );
    if (m.skills && m.skills.length) {
      c.append(el("div", { class: "chips" }, ...m.skills.slice(0, 4).map((s) => el("span", { class: "chip", text: s }))));
    }
    if (session && session.id === m.id) c.append(el("span", { class: "you", text: "you" }));
    return c;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const role = roleFilter.value;
    const shown = members
      .filter((m) => (!role || m.role === role) && (`${m.firstName} ${m.lastName} ` + (m.skills || []).join(" ")).toLowerCase().includes(q))
      .sort((a, b) => new Date(b.joined) - new Date(a.joined));

    grid.replaceChildren();
    if (shown.length === 0) {
      const empty = el("div", { class: "empty" }, el("strong", { text: members.length ? "No member matches." : "No members yet." }));
      if (!members.length) empty.append("Be the first one: ", el("a", { href: "register.html", text: "create your account" }), ".");
      grid.append(empty);
      return;
    }
    grid.append(el("div", { class: "member-grid" }, ...shown.map(card)));
  }

  search.addEventListener("input", render);
  roleFilter.addEventListener("change", render);
  render();
});
