// ===============================
// Dev Kit — community board store (browser-only, like auth.js)
// ===============================
// Posts live in localStorage. A few welcome threads from the Dev Kit team
// are created the first time so the board is never empty.

const DevKitPosts = (() => {
  const KEY = "devkit.posts";
  const TOPICS = ["General", "Front-End", "Back-End", "Data Base", "Full Stack", "Jobs"];

  const TEAM = { name: "Dev Kit team", email: "team@devkit" };

  function seed() {
    const now = Date.now();
    const hour = 3600 * 1000;
    return [
      {
        id: "welcome",
        topic: "General",
        title: "Welcome to the Dev Kit community!",
        body: "This board is the place to ask questions, share what you are learning and help other developers. Be kind, be curious, and remember: every expert was a beginner once.",
        author: TEAM.name,
        authorEmail: TEAM.email,
        created: new Date(now - 72 * hour).toISOString(),
        likes: [],
        replies: [],
      },
      {
        id: "introduce",
        topic: "General",
        title: "Introduce yourself 👋",
        body: "Tell us who you are, what you are learning right now and what you want to build this year. Reply below!",
        author: TEAM.name,
        authorEmail: TEAM.email,
        created: new Date(now - 48 * hour).toISOString(),
        likes: [],
        replies: [],
      },
      {
        id: "resources",
        topic: "Front-End",
        title: "Share your favorite free learning resource",
        body: "Course, YouTube channel, book, website: what helped you the most? Post the link and say why it is good.",
        author: TEAM.name,
        authorEmail: TEAM.email,
        created: new Date(now - 24 * hour).toISOString(),
        likes: [],
        replies: [],
      },
    ];
  }

  function all() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) {
      const posts = seed();
      save(posts);
      return posts;
    }
    try {
      return JSON.parse(raw) || [];
    } catch {
      return [];
    }
  }

  function save(posts) {
    localStorage.setItem(KEY, JSON.stringify(posts));
  }

  function requireUser() {
    const user = DevKitAuth.current();
    if (!user) throw new Error("Please log in first.");
    return user;
  }

  function id() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function create({ topic, title, body }) {
    const user = requireUser();
    const posts = all();
    const post = {
      id: id(),
      topic: TOPICS.includes(topic) ? topic : "General",
      title: title.trim(),
      body: body.trim(),
      author: user.firstName,
      authorEmail: user.email,
      created: new Date().toISOString(),
      likes: [],
      replies: [],
    };
    posts.unshift(post);
    save(posts);
    return post;
  }

  function reply(postId, body) {
    const user = requireUser();
    const posts = all();
    const post = posts.find((p) => p.id === postId);
    if (!post) throw new Error("This post no longer exists.");
    post.replies.push({
      id: id(),
      body: body.trim(),
      author: user.firstName,
      authorEmail: user.email,
      created: new Date().toISOString(),
    });
    save(posts);
  }

  function toggleLike(postId) {
    const user = requireUser();
    const posts = all();
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const i = post.likes.indexOf(user.email);
    if (i === -1) post.likes.push(user.email);
    else post.likes.splice(i, 1);
    save(posts);
  }

  function remove(postId) {
    const user = requireUser();
    const posts = all().filter(
      (p) => !(p.id === postId && p.authorEmail === user.email)
    );
    save(posts);
  }

  function countBy(email) {
    return all().filter((p) => p.authorEmail === email).length;
  }

  return { TOPICS, all, create, reply, toggleLike, remove, countBy };
})();

// ===============================
// Inbox: replies from other people on your posts, or on threads you replied to
// ===============================
const DevKitInbox = (() => {
  const seenKey = (email) => "devkit.seen." + email;

  function items() {
    const user = DevKitAuth.current();
    if (!user) return [];
    const out = [];
    DevKitPosts.all().forEach((post) => {
      const mine = post.authorEmail === user.email;
      const joined = post.replies.some((r) => r.authorEmail === user.email);
      if (!mine && !joined) return;
      post.replies.forEach((r) => {
        if (r.authorEmail === user.email) return;
        out.push({
          postId: post.id,
          postTitle: post.title,
          onMyPost: mine,
          author: r.author,
          authorEmail: r.authorEmail,
          body: r.body,
          created: r.created,
        });
      });
    });
    return out.sort((a, b) => new Date(b.created) - new Date(a.created));
  }

  function lastSeen() {
    const user = DevKitAuth.current();
    return user ? localStorage.getItem(seenKey(user.email)) || "1970-01-01T00:00:00.000Z" : null;
  }

  function unreadCount() {
    const seen = lastSeen();
    return seen ? items().filter((i) => i.created > seen).length : 0;
  }

  function markAllSeen() {
    const user = DevKitAuth.current();
    if (user) localStorage.setItem(seenKey(user.email), new Date().toISOString());
  }

  return { items, lastSeen, unreadCount, markAllSeen };
})();
