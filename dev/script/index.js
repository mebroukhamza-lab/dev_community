// Wait until the page is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // ===============================
  // Welcome message
  // ===============================
  console.log("Welcome to Developers Online Community!");

  // ===============================
  // Logged-in member vs guest
  // ===============================
  const session = DevKitAuth.current();
  if (session) {
    document.querySelectorAll(".guest-only").forEach((el) => (el.hidden = true));
    document.querySelectorAll(".member-only").forEach((el) => (el.hidden = false));
    document.querySelector(".member-name").textContent = `Hi, ${session.firstName}`;
  }

  document.getElementById("logout").addEventListener("click", (event) => {
    event.preventDefault();
    DevKitAuth.logout();
    window.location.reload();
  });

  const count = DevKitAuth.memberCount();
  document.querySelector(".member-count").textContent =
    count > 0
      ? `${count} member${count === 1 ? "" : "s"} registered on this device.`
      : "Be the first to join — register in under a minute.";

  // ===============================
  // Search topics
  // ===============================
  const search = document.getElementById("search");
  const cards = document.querySelectorAll(".topic-card");
  const noResults = document.querySelector(".no-results");

  search.addEventListener("input", () => {
    const value = search.value.trim().toLowerCase();
    let shown = 0;

    cards.forEach((card) => {
      const match = card.textContent.toLowerCase().includes(value);
      card.style.display = match ? "" : "none";
      if (match) shown++;
    });

    noResults.hidden = shown > 0;
  });

  // Pressing Enter opens the first matching topic
  search.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const first = [...cards].find((card) => card.style.display !== "none");
    if (first) window.location.href = first.querySelector("a").href;
  });

  // ===============================
  // CV upload (no server yet: we only check the file)
  // ===============================
  const upload = document.getElementById("collab");
  const MAX_MB = 5;

  upload.addEventListener("change", () => {
    const file = upload.files[0];
    if (!file) return;

    if (file.size > MAX_MB * 1024 * 1024) {
      alert(`"${file.name}" is too big (max ${MAX_MB} MB).`);
      upload.value = "";
      return;
    }
    alert(
      `CV selected: ${file.name}\n` +
        "Uploads are not online yet — please send it to us with the Contact us link."
    );
  });

  // ===============================
  // Navigation effect
  // ===============================
  const navItems = document.querySelectorAll(".nav-links li");

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      navItems.forEach((li) => li.classList.remove("active"));
      item.classList.add("active");
    });
  });

  // ===============================
  // Footer year
  // ===============================
  const footer = document.querySelector(".site-footer h3");
  footer.innerHTML = `Coders Online Community &copy; ${new Date().getFullYear()}`;
});
