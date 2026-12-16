// ===============================
// Dev Kit — tiny browser-only account store
// ===============================
// There is no server yet, so accounts live in this browser's localStorage.
// Passwords are stored as SHA-256 hashes, never in plain text, but this is
// still a demo: anyone with access to this browser can read the data.
// Replace these functions with real API calls once a back-end exists.

const DevKitAuth = (() => {
  const USERS_KEY = "devkit.users";
  const SESSION_KEY = "devkit.session";

  function newId() {
    return Math.random().toString(36).slice(2, 10);
  }

  function readUsers() {
    let users;
    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
    // Older accounts had no public id: give them one
    if (users.some((u) => !u.id)) {
      users.forEach((u) => (u.id = u.id || newId()));
      writeUsers(users);
    }
    return users;
  }

  function writeUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const bytes = new TextEncoder().encode(text);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Fallback for very old browsers: simple (weak) string hash
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    return "weak-" + h;
  }

  function normalizeEmail(email) {
    return String(email).trim().toLowerCase();
  }

  async function register(user) {
    const users = readUsers();
    const email = normalizeEmail(user.email);
    if (users.some((u) => u.email === email)) {
      throw new Error("An account with this email already exists.");
    }
    const { password, ...profile } = user;
    users.push({
      ...profile,
      id: newId(),
      email,
      bio: "",
      skills: [],
      github: "",
      website: "",
      location: "",
      passwordHash: await hash(email + ":" + password),
      joined: new Date().toISOString(),
    });
    writeUsers(users);
  }

  async function login(email, password) {
    email = normalizeEmail(email);
    const user = readUsers().find((u) => u.email === email);
    if (!user || user.passwordHash !== (await hash(email + ":" + password))) {
      throw new Error("Wrong email or password.");
    }
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ email, firstName: user.firstName })
    );
    return user;
  }

  function current() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function memberCount() {
    return readUsers().length;
  }

  // Public profile data only: never expose the password hash
  function members() {
    return readUsers().map(({ passwordHash, ...profile }) => profile);
  }

  function profile(id) {
    return members().find((m) => m.id === id) || null;
  }

  function idForEmail(email) {
    const user = readUsers().find((u) => u.email === email);
    return user ? user.id : null;
  }

  function me() {
    const session = current();
    return session ? members().find((m) => m.email === session.email) || null : null;
  }

  // Only http(s) links are kept, so a profile can never hold a javascript: link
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

  function updateProfile(changes) {
    const session = current();
    if (!session) throw new Error("Please log in first.");
    const users = readUsers();
    const user = users.find((u) => u.email === session.email);
    if (!user) throw new Error("Account not found.");

    const text = (v, max) => String(v || "").trim().slice(0, max);
    if ("firstName" in changes) user.firstName = text(changes.firstName, 40) || user.firstName;
    if ("lastName" in changes) user.lastName = text(changes.lastName, 40) || user.lastName;
    if ("role" in changes) user.role = text(changes.role, 40);
    if ("location" in changes) user.location = text(changes.location, 60);
    if ("bio" in changes) user.bio = text(changes.bio, 300);
    if ("skills" in changes) {
      user.skills = String(changes.skills || "")
        .split(",")
        .map((s) => s.trim().slice(0, 24))
        .filter(Boolean)
        .filter((s, i, all) => all.findIndex((x) => x.toLowerCase() === s.toLowerCase()) === i)
        .slice(0, 12);
    }
    if ("github" in changes) {
      user.github = text(changes.github, 39).replace(/^@/, "").replace(/[^A-Za-z0-9-]/g, "");
    }
    if ("website" in changes) {
      const url = safeUrl(changes.website);
      if (changes.website && !url) throw new Error("The website must be a valid http(s) link.");
      user.website = url;
    }
    writeUsers(users);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, firstName: user.firstName }));
    return user;
  }

  return {
    register, login, current, logout, memberCount, members,
    profile, idForEmail, me, updateProfile, safeUrl,
  };
})();
