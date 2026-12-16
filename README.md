# Dev Kit — Developers Online Community

A static website for a developer community: learning paths for each area of web development, a daily coding challenge, a discussion board, a project showcase, member profiles, notifications, and registration and login.

**Live site:** https://mebroukhamza-lab.github.io/dev_community/

No framework and no build step: plain HTML, CSS and JavaScript.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `dev/structure/index.html` | Hero, live stats, learning paths with search, challenge of the day, latest discussions and projects, how it works, recruiting (CV), about, roadmap |
| Community | `dev/structure/community.html` | Discussion board: post, filter by topic, search, sort, like, reply, delete your own posts |
| Projects | `dev/structure/projects.html` | Project showcase: share with demo/code links and tech tags, filter, search, like |
| Members | `dev/structure/members.html` | Member directory with search (name or skill) and role filter |
| Profile | `dev/structure/profile.html?id=…` | A member's bio, skills, links, stats, posts and projects; edit your own |
| Inbox | `dev/structure/notifications.html` | Replies to your posts and discussions; unread count in the header |
| Front-End | `dev/structure/front.html` | What front-end is, core tools, where to learn, link to its board topic |
| Back-End | `dev/structure/back.html` | Same, for back-end |
| Data Base | `dev/structure/data.html` | Same, for databases |
| Full Stack | `dev/structure/full.html` | Same, for full-stack |
| Register | `dev/structure/register.html` | Create an account |
| Log in | `dev/structure/login.html` | Sign in; the site then greets you by name |

The root `index.html` redirects to the home page and `404.html` handles unknown URLs, so the site works on GitHub Pages as is.

## Run it

Serve the project folder with any static server and open it:

```bash
python -m http.server 8000
# then open http://localhost:8000/
```

Opening `dev/structure/index.html` directly also works in most browsers.

## Project layout

```
index.html       redirect to the home page (for GitHub Pages)
404.html         not-found page (for GitHub Pages)
dev/
  structure/     HTML pages
  style/         style.css (home, community, members), topic.css, login.css, register.css
  script/        auth.js     accounts and session
                 posts.js    community board data and inbox
                 projects.js project showcase data
                 site.js     shared header/footer behavior and UI helpers
                 one script per page: index, community, projects-page, members,
                 profile, notifications, login, register
  media/         logo and illustrations (SVG, made for this project)
```

## About the data

There is no server yet. Accounts (`auth.js`), board posts (`posts.js`) and projects (`projects.js`) are saved in the browser's `localStorage`:

- data only exists in the browser where it was created, and clearing site data erases it, so visitors on different computers don't see each other's posts yet;
- links in profiles and projects must be `http(s)`, and all user text is displayed as plain text (no HTML injection);
- passwords are stored as SHA-256 hashes, not plain text, but this is a demo and **not real security**;
- the CV upload checks the file (PDF/Word, max 5 MB) but does not send it anywhere yet.

When a back-end is added, replace the functions in `auth.js`, `posts.js` and `projects.js` with API calls. The pages call only those functions, so they won't need to change.

## Roadmap

- Back-end (for example Node.js + Express, or a hosted service like Supabase or Firebase) so all visitors share the same accounts, posts and projects
- Online CV upload
- Mentoring: pair beginners with experienced members
