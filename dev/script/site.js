// ===============================
// Dev Kit — shared header & footer behavior (every page with .site-header)
// ===============================

// Small helpers shared by page scripts
const DevKitUI = {
  initials(first, last) {
    return ((first || "?")[0] + ((last || "")[0] || "")).toUpperCase();
  },
  // Stable color per name, from the site palette
  color(text) {
    const palette = ["#63E6BE", "#FFB454", "#7AA2FF", "#FF7AB6", "#B69CFF", "#5FD3F3"];
    let h = 0;
    for (const ch of String(text)) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return palette[Math.abs(h) % palette.length];
  },
  timeAgo(iso) {
    const s = Math.max(0, Math.floor((Date.now() - new Date(iso)) / 1000));
    if (s < 60) return "just now";
    const units = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (const [name, secs] of units) {
      const n = Math.floor(s / secs);
      if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
    }
  },
  // Author name that links to the member's profile when they have one
  authorLink(name, id) {
    return id && DevKitAuth.profile(id)
      ? DevKitUI.el("a", { href: "profile.html?id=" + encodeURIComponent(id), class: "author-link", text: name })
      : DevKitUI.el("span", { text: name });
  },
  // Show an error or info bar at the top of the page
  banner(message, kind = "error") {
    const main = document.querySelector("main");
    if (!main) return alert(message);
    let bar = document.getElementById("site-banner");
    if (!bar) {
      bar = DevKitUI.el("p", { id: "site-banner", role: "alert" });
      main.prepend(bar);
    }
    bar.className = "notice banner-" + kind;
    bar.textContent = message;
  },
  // Run an async action from a button; show errors instead of failing silently
  async act(button, fn) {
    if (button) button.disabled = true;
    try {
      await fn();
    } catch (err) {
      DevKitUI.banner(err.message || String(err));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      if (button) button.disabled = false;
    }
  },
  el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    }
    node.append(...children.filter((c) => c != null));
    return node;
  },
};

document.addEventListener("DOMContentLoaded", async () => {
  // ---------- Things that don't need data ----------
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === page) link.setAttribute("aria-current", "page");
  });

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  document.querySelectorAll(".year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // ---------- Logged-in member vs guest ----------
  try {
    await DevKitData.ready;
  } catch (err) {
    DevKitUI.banner("Could not load community data: " + err.message);
    return;
  }

  const session = DevKitAuth.current();
  if (session) {
    document.querySelectorAll(".guest-only").forEach((el) => (el.hidden = true));
    document.querySelectorAll(".member-only").forEach((el) => (el.hidden = false));
    document.querySelectorAll(".member-name").forEach((el) => {
      el.textContent = `Hi, ${session.firstName}`;
      if (el.tagName === "A") el.href = "profile.html?id=" + encodeURIComponent(session.id);
    });

    const unread = DevKitInbox.unreadCount();
    document.querySelectorAll(".inbox-link .badge").forEach((b) => {
      b.textContent = unread;
      b.hidden = unread === 0;
    });
  }

  const logout = document.getElementById("logout");
  if (logout) {
    logout.addEventListener("click", (event) => {
      event.preventDefault();
      DevKitUI.act(null, async () => {
        await DevKitAuth.logout();
        window.location.reload();
      });
    });
  }
});
