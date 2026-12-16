// ===============================
// Dev Kit — project showcase store (browser-only, like auth.js)
// ===============================
const DevKitProjects = (() => {
  const KEY = "devkit.projects";

  function seed() {
    return [
      {
        id: "devkit-site",
        title: "Dev Kit community site",
        description: "This website! Plain HTML, CSS and JavaScript: learning paths, a discussion board, member profiles and this showcase. Open source, so feel free to read the code and contribute.",
        url: "",
        repo: "https://github.com/mebroukhamza-lab/dev_community",
        tags: ["HTML", "CSS", "JavaScript"],
        author: "Dev Kit team",
        authorEmail: "team@devkit",
        created: new Date(Date.now() - 96 * 3600 * 1000).toISOString(),
        likes: [],
      },
    ];
  }

  function all() {
    const raw = localStorage.getItem(KEY);
    if (raw === null) {
      const projects = seed();
      save(projects);
      return projects;
    }
    try {
      return JSON.parse(raw) || [];
    } catch {
      return [];
    }
  }

  function save(projects) {
    localStorage.setItem(KEY, JSON.stringify(projects));
  }

  function requireUser() {
    const user = DevKitAuth.current();
    if (!user) throw new Error("Please log in first.");
    return user;
  }

  function create({ title, description, url, repo, tags }) {
    const user = requireUser();
    title = String(title || "").trim().slice(0, 80);
    description = String(description || "").trim().slice(0, 600);
    if (!title || !description) throw new Error("Please give your project a title and a description.");

    const live = DevKitAuth.safeUrl(url);
    const code = DevKitAuth.safeUrl(repo);
    if ((url && !live) || (repo && !code)) throw new Error("Links must be valid http(s) addresses.");
    if (!live && !code) throw new Error("Add at least one link: the live demo or the code.");

    const projects = all();
    const project = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title,
      description,
      url: live,
      repo: code,
      tags: String(tags || "")
        .split(",")
        .map((t) => t.trim().slice(0, 20))
        .filter(Boolean)
        .slice(0, 6),
      author: user.firstName,
      authorEmail: user.email,
      created: new Date().toISOString(),
      likes: [],
    };
    projects.unshift(project);
    save(projects);
    return project;
  }

  function toggleLike(id) {
    const user = requireUser();
    const projects = all();
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    const i = p.likes.indexOf(user.email);
    if (i === -1) p.likes.push(user.email);
    else p.likes.splice(i, 1);
    save(projects);
  }

  function remove(id) {
    const user = requireUser();
    save(all().filter((p) => !(p.id === id && p.authorEmail === user.email)));
  }

  function byAuthor(email) {
    return all().filter((p) => p.authorEmail === email);
  }

  return { all, create, toggleLike, remove, byAuthor };
})();
