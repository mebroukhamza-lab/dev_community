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

  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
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
      email,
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

  return { register, login, current, logout, memberCount, members };
})();
