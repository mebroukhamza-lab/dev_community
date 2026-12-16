// Community board: list, filter, post, like, reply.
// All user text is inserted with textContent (via DevKitUI.el), never innerHTML.
document.addEventListener("DOMContentLoaded", async () => {
  const { el, initials, color, timeAgo, authorLink, act } = DevKitUI;

  const list = document.getElementById("posts");
  const filterList = document.getElementById("filter-list");
  const search = document.getElementById("post-search");
  const sort = document.getElementById("sort");
  const composer = document.getElementById("composer");
  const topicSelect = document.getElementById("post-topic");
  const composerMsg = document.getElementById("composer-message");

  list.append(el("p", { class: "muted", text: "Loading posts…" }));
  try {
    await DevKitData.ready;
  } catch {
    list.replaceChildren();
    return;
  }

  const session = DevKitAuth.current();
  const params = new URLSearchParams(location.search);
  let activeTopic = DevKitPosts.TOPICS.includes(params.get("topic")) ? params.get("topic") : "All";
  const openReplies = new Set();

  // ===============================
  // Composer
  // ===============================
  DevKitPosts.TOPICS.forEach((t) => topicSelect.append(el("option", { value: t, text: t })));
  if (activeTopic !== "All") topicSelect.value = activeTopic;

  composer.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = composer.querySelector("button[type=submit]");
    composerMsg.textContent = "";
    act(button, async () => {
      try {
        await DevKitPosts.create({
          topic: topicSelect.value,
          title: composer.elements.title.value,
          body: composer.elements.body.value,
        });
      } catch (err) {
        composerMsg.textContent = err.message;
        return;
      }
      composer.reset();
      topicSelect.value = activeTopic !== "All" ? activeTopic : "General";
      render();
    });
  });

  // ===============================
  // Filters
  // ===============================
  function renderFilters(posts) {
    filterList.replaceChildren();
    ["All", ...DevKitPosts.TOPICS].forEach((topic) => {
      const count = topic === "All" ? posts.length : posts.filter((p) => p.topic === topic).length;
      const btn = el(
        "button",
        { type: "button", class: "filter", "aria-pressed": String(topic === activeTopic) },
        el("span", { text: topic }),
        el("span", { class: "count", text: String(count) })
      );
      btn.addEventListener("click", () => {
        activeTopic = topic;
        const url = new URL(location.href);
        if (topic === "All") url.searchParams.delete("topic");
        else url.searchParams.set("topic", topic);
        history.replaceState(null, "", url);
        if (topic !== "All") topicSelect.value = topic;
        render();
      });
      filterList.append(btn);
    });
  }

  // ===============================
  // Posts
  // ===============================
  function avatar(name, size) {
    const a = el("span", { class: "avatar" + (size ? " " + size : ""), "aria-hidden": "true", text: initials(name) });
    a.style.background = color(name);
    return a;
  }

  function renderPost(post) {
    const liked = session && post.likes.includes(session.id);
    const mine = session && post.authorId === session.id;

    const head = el(
      "div",
      { class: "post-head" },
      avatar(post.author),
      el("div", { class: "post-meta" }, el("strong", {}, authorLink(post.author, post.authorId)), el("span", { text: timeAgo(post.created) })),
      el("span", { class: "tag", text: post.topic })
    );

    const likeBtn = el("button", {
      type: "button",
      class: "action" + (liked ? " liked" : ""),
      "aria-pressed": String(!!liked),
      text: `${liked ? "♥" : "♡"} ${post.likes.length}`,
    });
    likeBtn.addEventListener("click", () => {
      if (!session) return (location.href = "login.html");
      act(likeBtn, async () => {
        await DevKitPosts.toggleLike(post.id);
        render();
      });
    });

    const replyBtn = el("button", {
      type: "button",
      class: "action",
      "aria-expanded": String(openReplies.has(post.id)),
      text: `💬 ${post.replies.length} ${post.replies.length === 1 ? "reply" : "replies"}`,
    });
    replyBtn.addEventListener("click", () => {
      if (openReplies.has(post.id)) openReplies.delete(post.id);
      else openReplies.add(post.id);
      render();
    });

    const actions = el("div", { class: "post-actions" }, likeBtn, replyBtn);

    if (mine) {
      const del = el("button", { type: "button", class: "action danger", text: "Delete" });
      del.addEventListener("click", () => {
        if (!confirm("Delete this post and its replies?")) return;
        act(del, async () => {
          await DevKitPosts.remove(post.id);
          render();
        });
      });
      actions.append(del);
    }

    const article = el(
      "article",
      { class: "post", id: "post-" + post.id },
      head,
      el("h3", { text: post.title }),
      el("p", { class: "post-body", text: post.body }),
      actions
    );

    if (openReplies.has(post.id)) article.append(renderReplies(post));
    return article;
  }

  function renderReplies(post) {
    const box = el("div", { class: "replies" });

    post.replies.forEach((r) => {
      box.append(
        el(
          "div",
          { class: "reply" },
          avatar(r.author, "small"),
          el(
            "div",
            { class: "reply-content" },
            el("strong", {}, authorLink(r.author, r.authorId)),
            el("span", { text: timeAgo(r.created) }),
            el("p", { text: r.body })
          )
        )
      );
    });

    if (session) {
      const textarea = el("textarea", { rows: "2", maxlength: "2000", placeholder: "Write a reply…", "aria-label": "Your reply" });
      const send = el("button", { type: "submit", class: "btn btn-primary btn-small", text: "Reply" });
      const form = el("form", { class: "reply-form" }, textarea, send);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!textarea.value.trim()) return;
        act(send, async () => {
          await DevKitPosts.reply(post.id, textarea.value);
          render();
        });
      });
      box.append(form);
    } else {
      const p = el("p", { class: "reply-content" });
      p.append("Log in to reply. ", el("a", { href: "login.html", text: "Log in" }));
      box.append(p);
    }
    return box;
  }

  function render() {
    const all = DevKitPosts.all();
    renderFilters(all);

    const q = search.value.trim().toLowerCase();
    const posts = all.filter(
      (p) =>
        (activeTopic === "All" || p.topic === activeTopic) &&
        (!q || (p.title + " " + p.body + " " + p.author).toLowerCase().includes(q))
    );

    if (sort.value === "top") posts.sort((a, b) => b.likes.length - a.likes.length);
    else if (sort.value === "active") posts.sort((a, b) => b.replies.length - a.replies.length);
    else posts.sort((a, b) => new Date(b.created) - new Date(a.created));

    list.replaceChildren();
    if (posts.length === 0) {
      list.append(
        el(
          "div",
          { class: "empty" },
          el("strong", { text: "Nothing here yet." }),
          session ? "Start the conversation with the form above." : "Log in to start the conversation."
        )
      );
      return;
    }
    const wrap = el("div", { class: "feed" });
    posts.forEach((p) => wrap.append(renderPost(p)));
    list.append(wrap);
  }

  search.addEventListener("input", render);
  sort.addEventListener("change", render);

  // Links like community.html#post-abc open that post with its replies
  const target = location.hash.startsWith("#post-") ? decodeURIComponent(location.hash.slice(6)) : null;
  if (target) openReplies.add(target);
  render();
  if (target) {
    const node = document.getElementById("post-" + target);
    if (node) {
      node.classList.add("highlight");
      node.scrollIntoView({ block: "center" });
    }
  }
});
