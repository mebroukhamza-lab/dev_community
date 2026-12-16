// Inbox page: lists replies, highlights the new ones, then marks all as seen.
document.addEventListener("DOMContentLoaded", async () => {
  const { el, initials, color, timeAgo } = DevKitUI;
  const box = document.getElementById("inbox");

  try {
    await DevKitData.ready;
  } catch {
    return;
  }

  if (!DevKitAuth.current()) {
    box.append(el("div", { class: "empty" }, el("strong", { text: "You are not logged in." }), el("a", { href: "login.html", text: "Log in" }), " to see your notifications."));
    return;
  }

  const seen = new Date(DevKitInbox.lastSeen());
  const items = DevKitInbox.items();

  if (!items.length) {
    box.append(el("div", { class: "empty" }, el("strong", { text: "Nothing new yet." }), "When someone replies to your posts, it shows up here. ",
      el("a", { href: "community.html", text: "Go to the board" })));
  } else {
    const list = el("div", { class: "inbox-list" });
    items.forEach((n) => {
      const avatar = el("span", { class: "avatar", "aria-hidden": "true", text: initials(n.author) });
      avatar.style.background = color(n.author);
      const isNew = new Date(n.created) > seen;
      list.append(
        el("a", { class: "inbox-item" + (isNew ? " unread" : ""), href: "community.html#post-" + encodeURIComponent(n.postId) },
          avatar,
          el("div", { class: "inbox-text" },
            el("p", {}, el("strong", { text: n.author }), n.onMyPost ? " replied to your post " : " also replied on ", el("em", { text: n.postTitle })),
            el("p", { class: "muted", text: n.body.length > 140 ? n.body.slice(0, 140) + "…" : n.body })),
          el("span", { class: "inbox-time", text: (isNew ? "new · " : "") + timeAgo(n.created) })));
    });
    box.append(list);
  }

  DevKitInbox.markAllSeen();
  document.querySelectorAll(".inbox-link .badge").forEach((b) => (b.hidden = true));
});
