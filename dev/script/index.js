// Home page behavior (header/footer live in site.js)
document.addEventListener("DOMContentLoaded", async () => {
  console.log("Welcome to Developers Online Community!");

  try {
    await DevKitData.ready;
  } catch {
    return; // site.js shows the error banner
  }

  // ===============================
  // Live stats
  // ===============================
  const members = DevKitAuth.memberCount();
  document.getElementById("stat-members").textContent = members;
  document.getElementById("stat-posts").textContent = DevKitPosts.all().length;
  document.getElementById("stat-projects").textContent = DevKitProjects.all().length;

  // ===============================
  // Latest activity
  // ===============================
  const { el, timeAgo } = DevKitUI;
  const byDate = (a, b) => new Date(b.created) - new Date(a.created);

  document.getElementById("latest-posts").append(
    ...DevKitPosts.all().sort(byDate).slice(0, 3).map((p) =>
      el("a", { class: "mini-item", href: "community.html#post-" + p.id },
        el("strong", { text: p.title }),
        el("span", { text: `${p.author} · ${p.topic} · ${timeAgo(p.created)}` })))
  );

  const projects = DevKitProjects.all().sort(byDate).slice(0, 3);
  document.getElementById("latest-projects").append(
    ...(projects.length
      ? projects.map((p) =>
          el("a", { class: "mini-item", href: "projects.html#project-" + p.id },
            el("strong", { text: p.title }),
            el("span", { text: `${p.author} · ${p.tags.join(", ") || timeAgo(p.created)}` })))
      : [el("p", { class: "muted", text: "No projects yet — be the first to share one." })])
  );

  document.querySelector(".member-count").textContent =
    members > 0
      ? `${members} member${members === 1 ? "" : "s"} ${DevKitAuth.mode === "cloud" ? (members === 1 ? "has" : "have") + " joined so far" : "registered on this device"}.`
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
      card.hidden = !match;
      if (match) shown++;
    });

    noResults.hidden = shown > 0;
  });

  // Pressing Enter opens the first matching topic
  search.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const first = [...cards].find((card) => !card.hidden);
    if (first) window.location.href = first.querySelector("a").href;
  });

  // ===============================
  // Challenge of the day
  // ===============================
  const CHALLENGES = [
    { title: "Reverse a string", level: "easy", text: "Write a function that returns a string reversed, without using the built-in reverse(). Bonus: do it in one line." },
    { title: "FizzBuzz, your way", level: "easy", text: "Print 1 to 100. Multiples of 3 print Fizz, of 5 print Buzz, of both print FizzBuzz. Now make it work for any pair of numbers." },
    { title: "Palindrome check", level: "easy", text: "Return true if a sentence reads the same both ways, ignoring spaces, punctuation and case: \"Was it a car or a cat I saw?\"" },
    { title: "Count the vowels", level: "easy", text: "Given a text, return how many times each vowel appears, as an object like { a: 3, e: 1, ... }." },
    { title: "Responsive card", level: "front-end", text: "Build a profile card in HTML and CSS that shows side by side on desktop and stacked on a phone. No framework allowed." },
    { title: "Two sum", level: "medium", text: "Given an array of numbers and a target, return the indexes of the two numbers that add up to the target. Can you do it in one pass?" },
    { title: "Valid brackets", level: "medium", text: "Check whether a string of brackets like \"({[]})\" is balanced. Hint: think about a stack." },
    { title: "Mini REST API", level: "back-end", text: "Create a small server with routes to list, add and delete todos. Use Node.js + Express or any language you like." },
    { title: "SQL: top members", level: "data base", text: "Given tables members(id, name) and posts(id, member_id), write a query that returns the 3 members with the most posts." },
    { title: "Debounce", level: "medium", text: "Write debounce(fn, ms): it returns a function that only calls fn after ms milliseconds without a new call. Use it on a search box." },
  ];

  const dayIndex = Math.floor(Date.now() / 86400000) % CHALLENGES.length;
  let current = dayIndex;

  function showChallenge(i) {
    const c = CHALLENGES[i];
    document.querySelector(".challenge-title").textContent = c.title;
    document.querySelector(".challenge-text").textContent = c.text;
    document.querySelector(".challenge-level").textContent = c.level;
  }

  showChallenge(current);
  document.getElementById("next-challenge").addEventListener("click", () => {
    current = (current + 1) % CHALLENGES.length;
    showChallenge(current);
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
        "Uploads are not online yet — please send it to us with the Contact link."
    );
  });
});
