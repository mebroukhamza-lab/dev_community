// ===============================
// Dev Kit — shared header & footer behavior (every page with .site-header)
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  // Logged-in member vs guest
  const session = DevKitAuth.current();
  if (session) {
    document.querySelectorAll(".guest-only").forEach((el) => (el.hidden = true));
    document.querySelectorAll(".member-only").forEach((el) => (el.hidden = false));
    const myId = DevKitAuth.idForEmail(session.email);
    document.querySelectorAll(".member-name").forEach((el) => {
      el.textContent = `Hi, ${session.firstName}`;
      if (myId && el.tagName === "A") el.href = "profile.html?id=" + encodeURIComponent(myId);
    });

    if (typeof DevKitInbox !== "undefined") {
      const unread = DevKitInbox.unreadCount();
      document.querySelectorAll(".inbox-link .badge").forEach((b) => {
        b.textContent = unread;
        b.hidden = unread === 0;
      });
    }
  }

  const logout = document.getElementById("logout");
  if (logout) {
    logout.addEventListener("click", (event) => {
      event.preventDefault();
      DevKitAuth.logout();
      window.location.reload();
    });
  }

  // Highlight the link of the current page
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === page) link.setAttribute("aria-current", "page");
  });

  // Mobile menu toggle
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Footer year
  document.querySelectorAll(".year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});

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
    const s = Math.floor((Date.now() - new Date(iso)) / 1000);
    if (s < 60) return "just now";
    const units = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (const [name, secs] of units) {
      const n = Math.floor(s / secs);
      if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
    }
  },
  // Author name that links to the member's profile when they have one
  authorLink(name, email) {
    const id = email && DevKitAuth.idForEmail(email);
    return id
      ? DevKitUI.el("a", { href: "profile.html?id=" + encodeURIComponent(id), class: "author-link", text: name })
      : DevKitUI.el("span", { text: name });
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
