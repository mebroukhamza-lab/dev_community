// =========================================================
// Dev Kit — data layer
// =========================================================
// One API for the whole site, with two back-ends:
//   • cloud: Supabase (shared by every visitor) when config.js has a project URL + key
//   • local: the visitor's own browser (localStorage), as a demo fallback
//
// Everything is loaded once into memory (`state`), so pages read data synchronously.
// Writes go to the back-end first, then the data is reloaded.
// Members are identified by id. Emails are never part of public data.

const DevKitData = (() => {
  const cfg = window.DEVKIT_CONFIG || {};
  const MODE = cfg.supabaseUrl && cfg.supabaseAnonKey ? "cloud" : "local";
  const SUPABASE_CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

  const TOPICS = ["General", "Front-End", "Back-End", "Data Base", "Full Stack", "Jobs"];
  const TEAM = "Dev Kit team";

  const state = { session: null, members: [], posts: [], projects: [] };

  // ---------------------------------------------------------
  // Shared validation (both back-ends use the same rules)
  // ---------------------------------------------------------
  const text = (v, max) => String(v ?? "").trim().slice(0, max);

  // Only http(s) links are kept, so nothing can hold a javascript: link
  function safeUrl(value) {
    value = String(value || "").trim();
    if (!value) return "";
    if (!/^https?:\/\//i.test(value)) value = "https://" + value;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function list(value, maxItems, maxLen) {
    return String(value || "")
      .split(",")
      .map((s) => s.trim().slice(0, maxLen))
      .filter(Boolean)
      .filter((s, i, all) => all.findIndex((x) => x.toLowerCase() === s.toLowerCase()) === i)
      .slice(0, maxItems);
  }

  function cleanProfile(changes, current) {
    const out = {};
    if ("firstName" in changes) out.firstName = text(changes.firstName, 40) || current.firstName;
    if ("lastName" in changes) out.lastName = text(changes.lastName, 40) || current.lastName;
    if ("role" in changes) out.role = text(changes.role, 40);
    if ("location" in changes) out.location = text(changes.location, 60);
    if ("bio" in changes) out.bio = text(changes.bio, 300);
    if ("skills" in changes) out.skills = list(changes.skills, 12, 24);
    if ("github" in changes) out.github = text(changes.github, 40).replace(/^@/, "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 39);
    if ("website" in changes) {
      out.website = safeUrl(changes.website);
      if (changes.website && !out.website) throw new Error("The website must be a valid http(s) link.");
    }
    return out;
  }

  function cleanPost({ topic, title, body }) {
    title = text(title, 120);
    body = text(body, 4000);
    if (!title || !body) throw new Error("Please write a title and a message.");
    return { topic: TOPICS.includes(topic) ? topic : "General", title, body };
  }

  function cleanReply(body) {
    body = text(body, 2000);
    if (!body) throw new Error("Your reply is empty.");
    return body;
  }

  function cleanProject({ title, description, url, repo, tags }) {
    title = text(title, 80);
    description = text(description, 600);
    if (!title || !description) throw new Error("Please give your project a title and a description.");
    const live = safeUrl(url);
    const code = safeUrl(repo);
    if ((url && !live) || (repo && !code)) throw new Error("Links must be valid http(s) addresses.");
    if (!live && !code) throw new Error("Add at least one link: the live demo or the code.");
    return { title, description, url: live, repo: code, tags: list(tags, 6, 20) };
  }

  function requireSession() {
    if (!state.session) throw new Error("Please log in first.");
    return state.session;
  }

  // Attach display names to raw posts/projects
  function assemble(raw) {
    const byId = new Map(raw.members.map((m) => [m.id, m]));
    const nameOf = (id) => (id == null ? TEAM : byId.get(id)?.firstName || "Former member");
    return {
      session: raw.session,
      members: raw.members,
      posts: raw.posts.map((p) => ({
        ...p,
        author: nameOf(p.authorId),
        replies: p.replies.map((r) => ({ ...r, author: nameOf(r.authorId) })),
      })),
      projects: raw.projects.map((p) => ({ ...p, author: nameOf(p.authorId) })),
    };
  }

  // ---------------------------------------------------------
  // Local back-end (localStorage)
  // ---------------------------------------------------------
  const local = (() => {
    const K = { users: "devkit2.users", session: "devkit2.session", posts: "devkit2.posts", projects: "devkit2.projects" };
    const read = (k, fallback) => {
      try {
        const v = JSON.parse(localStorage.getItem(k));
        return v ?? fallback;
      } catch {
        return fallback;
      }
    };
    const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const ago = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

    function seedPosts() {
      const mk = (id, topic, title, body, hours) => ({ id, authorId: null, topic, title, body, created: ago(hours), likes: [], replies: [] });
      return [
        mk("welcome", "General", "Welcome to the Dev Kit community!", "This board is the place to ask questions, share what you are learning and help other developers. Be kind, be curious, and remember: every expert was a beginner once.", 72),
        mk("introduce", "General", "Introduce yourself 👋", "Tell us who you are, what you are learning right now and what you want to build this year. Reply below!", 48),
        mk("resources", "Front-End", "Share your favorite free learning resource", "Course, YouTube channel, book, website: what helped you the most? Post the link and say why it is good.", 24),
      ];
    }

    function seedProjects() {
      return [{
        id: "devkit-site", authorId: null, title: "Dev Kit community site",
        description: "This website! Plain HTML, CSS and JavaScript: learning paths, a discussion board, member profiles and this showcase. Open source, so feel free to read the code and contribute.",
        url: "", repo: "https://github.com/mebroukhamza-lab/dev_community", tags: ["HTML", "CSS", "JavaScript"],
        created: ago(96), likes: [],
      }];
    }

    const posts = () => read(K.posts, null) ?? (write(K.posts, seedPosts()), seedPosts());
    const projects = () => read(K.projects, null) ?? (write(K.projects, seedProjects()), seedProjects());
    const users = () => read(K.users, []);

    // Public fields only
    const toMember = ({ id, firstName, lastName, role, location, bio, skills, github, website, joined }) =>
      ({ id, firstName, lastName, role, location, bio, skills, github, website, joined });

    async function hash(value) {
      if (window.crypto && crypto.subtle) {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
        return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      let h = 0;
      for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
      return "weak-" + h;
    }

    return {
      async load() {
        const all = users();
        const sid = read(K.session, null)?.id;
        const me = all.find((u) => u.id === sid);
        return {
          session: me ? { id: me.id, firstName: me.firstName } : null,
          members: all.map(toMember),
          posts: posts(),
          projects: projects(),
        };
      },

      async register(u) {
        const all = users();
        const email = String(u.email).trim().toLowerCase();
        if (all.some((x) => x.email === email)) throw new Error("An account with this email already exists.");
        all.push({
          id: newId(), email, passwordHash: await hash(email + ":" + u.password),
          firstName: text(u.firstName, 40), lastName: text(u.lastName, 40), role: text(u.role, 40) || "IT Learner",
          location: "", bio: "", skills: [], github: "", website: "", joined: new Date().toISOString(),
          private: { gender: u.gender || "", age: u.age || "", date: u.date || "" },
        });
        write(K.users, all);
        return { loggedIn: false, needsConfirmation: false };
      },

      async login(email, password) {
        email = String(email).trim().toLowerCase();
        const user = users().find((x) => x.email === email);
        if (!user || user.passwordHash !== (await hash(email + ":" + password))) throw new Error("Wrong email or password.");
        write(K.session, { id: user.id });
      },

      async logout() {
        localStorage.removeItem(K.session);
      },

      async updateProfile(id, fields) {
        const all = users();
        const user = all.find((x) => x.id === id);
        if (!user) throw new Error("Account not found.");
        Object.assign(user, fields);
        write(K.users, all);
      },

      async createPost(uid, p) {
        const all = posts();
        all.unshift({ id: newId(), authorId: uid, ...p, created: new Date().toISOString(), likes: [], replies: [] });
        write(K.posts, all);
      },

      async reply(uid, postId, body) {
        const all = posts();
        const post = all.find((x) => x.id === postId);
        if (!post) throw new Error("This post no longer exists.");
        post.replies.push({ id: newId(), authorId: uid, body, created: new Date().toISOString() });
        write(K.posts, all);
      },

      async setPostLike(uid, postId, like) {
        const all = posts();
        const post = all.find((x) => x.id === postId);
        if (!post) return;
        post.likes = post.likes.filter((x) => x !== uid);
        if (like) post.likes.push(uid);
        write(K.posts, all);
      },

      async removePost(uid, postId) {
        write(K.posts, posts().filter((x) => !(x.id === postId && x.authorId === uid)));
      },

      async createProject(uid, p) {
        const all = projects();
        all.unshift({ id: newId(), authorId: uid, ...p, created: new Date().toISOString(), likes: [] });
        write(K.projects, all);
      },

      async setProjectLike(uid, projectId, like) {
        const all = projects();
        const p = all.find((x) => x.id === projectId);
        if (!p) return;
        p.likes = p.likes.filter((x) => x !== uid);
        if (like) p.likes.push(uid);
        write(K.projects, all);
      },

      async removeProject(uid, projectId) {
        write(K.projects, projects().filter((x) => !(x.id === projectId && x.authorId === uid)));
      },
    };
  })();

  // ---------------------------------------------------------
  // Cloud back-end (Supabase)
  // ---------------------------------------------------------
  const cloud = (() => {
    let db = null;

    function loadLibrary() {
      if (window.supabase?.createClient) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = SUPABASE_CDN;
        s.onload = resolve;
        s.onerror = () => reject(new Error("Could not load the Supabase library. Check your connection."));
        document.head.append(s);
      });
    }

    // Turn Supabase errors into messages members understand
    function friendly(error) {
      const msg = error?.message || String(error);
      if (/invalid login credentials/i.test(msg)) return new Error("Wrong email or password.");
      if (/email not confirmed/i.test(msg)) return new Error("Please confirm your email first: check your inbox for the link.");
      if (/already registered|already exists/i.test(msg)) return new Error("An account with this email already exists.");
      if (/rate limit|too many/i.test(msg)) return new Error("Too many attempts. Please wait a minute and try again.");
      if (/password/i.test(msg) && /characters|short|weak/i.test(msg)) return new Error("This password is too weak. Use at least 8 characters.");
      if (/failed to fetch|network/i.test(msg)) return new Error("Network error. Check your connection and try again.");
      return new Error(msg);
    }

    async function run(query) {
      const { data, error } = await query;
      if (error) throw friendly(error);
      return data;
    }

    const toMember = (r) => ({
      id: r.id, firstName: r.first_name, lastName: r.last_name, role: r.role, location: r.location,
      bio: r.bio, skills: r.skills || [], github: r.github, website: r.website, joined: r.joined,
    });

    return {
      async init() {
        await loadLibrary();
        db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      },

      async load() {
        const [profiles, posts, replies, postLikes, projects, projectLikes, auth] = await Promise.all([
          run(db.from("profiles").select("*").limit(5000)),
          run(db.from("posts").select("*").order("created", { ascending: false }).limit(500)),
          run(db.from("replies").select("*").order("created", { ascending: true }).limit(5000)),
          run(db.from("post_likes").select("*").limit(20000)),
          run(db.from("projects").select("*").order("created", { ascending: false }).limit(500)),
          run(db.from("project_likes").select("*").limit(20000)),
          db.auth.getSession(),
        ]);

        const members = profiles.map(toMember);
        const user = auth.data?.session?.user || null;
        const me = user && members.find((m) => m.id === user.id);

        return {
          session: user ? { id: user.id, firstName: me?.firstName || user.user_metadata?.first_name || "member" } : null,
          members,
          posts: posts.map((p) => ({
            id: p.id, authorId: p.author_id, topic: p.topic, title: p.title, body: p.body, created: p.created,
            likes: postLikes.filter((l) => l.post_id === p.id).map((l) => l.user_id),
            replies: replies.filter((r) => r.post_id === p.id)
              .map((r) => ({ id: r.id, authorId: r.author_id, body: r.body, created: r.created })),
          })),
          projects: projects.map((p) => ({
            id: p.id, authorId: p.author_id, title: p.title, description: p.description, url: p.url,
            repo: p.repo, tags: p.tags || [], created: p.created,
            likes: projectLikes.filter((l) => l.project_id === p.id).map((l) => l.user_id),
          })),
        };
      },

      async register(u) {
        const { data, error } = await db.auth.signUp({
          email: String(u.email).trim(),
          password: u.password,
          options: {
            // Private sign-up answers stay in the account, never in the public profile
            data: {
              first_name: text(u.firstName, 40), last_name: text(u.lastName, 40), role: text(u.role, 40),
              gender: u.gender || "", age: u.age || "", birth_date: u.date || "",
            },
            emailRedirectTo: new URL("login.html?confirmed=1", location.href).href,
          },
        });
        if (error) throw friendly(error);
        // With email confirmation on, Supabase returns no session until the link is clicked
        return { loggedIn: Boolean(data.session), needsConfirmation: !data.session };
      },

      async login(email, password) {
        const { error } = await db.auth.signInWithPassword({ email: String(email).trim(), password });
        if (error) throw friendly(error);
      },

      async logout() {
        await db.auth.signOut();
      },

      async updateProfile(id, f) {
        const row = {};
        const map = { firstName: "first_name", lastName: "last_name", role: "role", location: "location", bio: "bio", skills: "skills", github: "github", website: "website" };
        for (const [k, col] of Object.entries(map)) if (k in f) row[col] = f[k];
        await run(db.from("profiles").update(row).eq("id", id));
      },

      async createPost(_uid, p) {
        await run(db.from("posts").insert(p));
      },

      async reply(_uid, postId, body) {
        await run(db.from("replies").insert({ post_id: postId, body }));
      },

      async setPostLike(uid, postId, like) {
        if (like) await run(db.from("post_likes").insert({ post_id: postId }));
        else await run(db.from("post_likes").delete().match({ post_id: postId, user_id: uid }));
      },

      async removePost(_uid, postId) {
        await run(db.from("posts").delete().eq("id", postId));
      },

      async createProject(_uid, p) {
        await run(db.from("projects").insert(p));
      },

      async setProjectLike(uid, projectId, like) {
        if (like) await run(db.from("project_likes").insert({ project_id: projectId }));
        else await run(db.from("project_likes").delete().match({ project_id: projectId, user_id: uid }));
      },

      async removeProject(_uid, projectId) {
        await run(db.from("projects").delete().eq("id", projectId));
      },
    };
  })();

  // ---------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------
  const backend = MODE === "cloud" ? cloud : local;

  async function reload() {
    Object.assign(state, assemble(await backend.load()));
  }

  const ready = (async () => {
    if (backend.init) await backend.init();
    await reload();
  })();
  ready.catch((err) => console.error("Dev Kit data failed to load:", err));

  // Run a write, then refresh the in-memory data
  async function write(fn) {
    await ready;
    await fn();
    await reload();
  }

  return { MODE, TOPICS, TEAM, state, ready, reload, write, backend, safeUrl, cleanProfile, cleanPost, cleanReply, cleanProject, requireSession };
})();

// =========================================================
// Public API used by the pages
// =========================================================
const DevKitAuth = (() => {
  const D = DevKitData;
  return {
    mode: D.MODE,
    safeUrl: D.safeUrl,
    current: () => D.state.session,
    members: () => D.state.members.slice(),
    memberCount: () => D.state.members.length,
    profile: (id) => D.state.members.find((m) => m.id === id) || null,
    me: () => (D.state.session ? D.state.members.find((m) => m.id === D.state.session.id) || null : null),

    async register(user) {
      await D.ready;
      const result = await D.backend.register(user);
      await D.reload();
      return result;
    },
    async login(email, password) {
      await D.write(() => D.backend.login(email, password));
      return D.state.session;
    },
    async logout() {
      await D.write(() => D.backend.logout());
    },
    async updateProfile(changes) {
      const s = D.requireSession();
      const current = D.state.members.find((m) => m.id === s.id) || {};
      const fields = D.cleanProfile(changes, current);
      await D.write(() => D.backend.updateProfile(s.id, fields));
    },
  };
})();

const DevKitPosts = (() => {
  const D = DevKitData;
  const find = (id) => D.state.posts.find((p) => p.id === id);
  return {
    TOPICS: D.TOPICS,
    all: () => D.state.posts.slice(),
    countBy: (uid) => D.state.posts.filter((p) => p.authorId === uid).length,
    async create(post) {
      const s = D.requireSession();
      const clean = D.cleanPost(post);
      await D.write(() => D.backend.createPost(s.id, clean));
    },
    async reply(postId, body) {
      const s = D.requireSession();
      const clean = D.cleanReply(body);
      await D.write(() => D.backend.reply(s.id, postId, clean));
    },
    async toggleLike(postId) {
      const s = D.requireSession();
      const liked = find(postId)?.likes.includes(s.id);
      await D.write(() => D.backend.setPostLike(s.id, postId, !liked));
    },
    async remove(postId) {
      const s = D.requireSession();
      await D.write(() => D.backend.removePost(s.id, postId));
    },
  };
})();

const DevKitProjects = (() => {
  const D = DevKitData;
  return {
    all: () => D.state.projects.slice(),
    byAuthor: (uid) => D.state.projects.filter((p) => p.authorId === uid),
    async create(project) {
      const s = D.requireSession();
      const clean = D.cleanProject(project);
      await D.write(() => D.backend.createProject(s.id, clean));
    },
    async toggleLike(id) {
      const s = D.requireSession();
      const liked = D.state.projects.find((p) => p.id === id)?.likes.includes(s.id);
      await D.write(() => D.backend.setProjectLike(s.id, id, !liked));
    },
    async remove(id) {
      const s = D.requireSession();
      await D.write(() => D.backend.removeProject(s.id, id));
    },
  };
})();

// Replies from other people on your posts, or on threads you replied to.
// "Seen" is remembered per member on this device.
const DevKitInbox = (() => {
  const key = () => "devkit2.seen." + DevKitData.state.session.id;
  return {
    items() {
      const me = DevKitData.state.session;
      if (!me) return [];
      const out = [];
      DevKitData.state.posts.forEach((post) => {
        const mine = post.authorId === me.id;
        const joined = post.replies.some((r) => r.authorId === me.id);
        if (!mine && !joined) return;
        post.replies.forEach((r) => {
          if (r.authorId === me.id) return;
          out.push({ postId: post.id, postTitle: post.title, onMyPost: mine, author: r.author, authorId: r.authorId, body: r.body, created: r.created });
        });
      });
      return out.sort((a, b) => new Date(b.created) - new Date(a.created));
    },
    lastSeen() {
      return DevKitData.state.session ? localStorage.getItem(key()) || "1970-01-01T00:00:00.000Z" : null;
    },
    unreadCount() {
      const seen = this.lastSeen();
      return seen ? this.items().filter((i) => new Date(i.created) > new Date(seen)).length : 0;
    },
    markAllSeen() {
      if (DevKitData.state.session) localStorage.setItem(key(), new Date().toISOString());
    },
  };
})();
