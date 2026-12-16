// Member directory. Shows public profile data only (never email or password).
document.addEventListener("DOMContentLoaded", () => {
  const { el, initials, color } = DevKitUI;
  const session = DevKitAuth.current();
  const members = DevKitAuth.members();

  const grid = document.getElementById("members");
  const search = document.getElementById("member-search");
  const roleFilter = document.getElementById("role-filter");

  [...new Set(members.map((m) => m.role).filter(Boolean))].sort().forEach((role) => {
    roleFilter.append(el("option", { value: role, text: role }));
  });

  function card(m) {
    const name = `${m.firstName} ${m.lastName}`.trim();
    const avatar = el("span", { class: "avatar large", "aria-hidden": "true", text: initials(m.firstName, m.lastName) });
    avatar.style.background = color(name);

    const posts = DevKitPosts.countBy(m.email);
    const since = new Date(m.joined).toLocaleDateString(undefined, { month: "long", year: "numeric" });

    const c = el(
      "article",
      { class: "member-card" },
      avatar,
      el("h3", { text: name }),
      el("span", { class: "role", text: m.role || "Member" }),
      el("span", { class: "since", text: `Joined ${since} · ${posts} post${posts === 1 ? "" : "s"}` })
    );
    if (session && session.email === m.email) c.append(el("span", { class: "you", text: "you" }));
    return c;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const role = roleFilter.value;
    const shown = members
      .filter((m) => (!role || m.role === role) && `${m.firstName} ${m.lastName}`.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.joined) - new Date(a.joined));

    grid.replaceChildren();
    if (shown.length === 0) {
      const empty = el("div", { class: "empty" }, el("strong", { text: members.length ? "No member matches." : "No members yet." }));
      if (!members.length) {
        empty.append("Be the first one: ", el("a", { href: "register.html", text: "create your account" }), ".");
      }
      grid.append(empty);
      return;
    }
    const wrap = el("div", { class: "member-grid" });
    shown.forEach((m) => wrap.append(card(m)));
    grid.append(wrap);
  }

  search.addEventListener("input", render);
  roleFilter.addEventListener("change", render);
  render();
});
