# Dev Kit — Developers Online Community

A static website for a developer community: learning paths for each area of web development, a daily coding challenge, a discussion board, a member directory, and member registration and login.

No framework and no build step: plain HTML, CSS and JavaScript.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `dev/structure/index.html` | Hero, live stats, learning paths with search, challenge of the day, how it works, recruiting (CV), about, roadmap |
| Community | `dev/structure/community.html` | Discussion board: post, filter by topic, search, sort, like, reply, delete your own posts |
| Members | `dev/structure/members.html` | Member directory with search and role filter |
| Front-End | `dev/structure/front.html` | What front-end is, core tools, where to learn, link to its board topic |
| Back-End | `dev/structure/back.html` | Same, for back-end |
| Data Base | `dev/structure/data.html` | Same, for databases |
| Full Stack | `dev/structure/full.html` | Same, for full-stack |
| Register | `dev/structure/register.html` | Create an account |
| Log in | `dev/structure/login.html` | Sign in; the site then greets you by name |

The root `index.html` redirects to the home page, so the site works on GitHub Pages as is.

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
dev/
  structure/     HTML pages
  style/         style.css (home, community, members), topic.css, login.css, register.css
  script/        auth.js     accounts and session
                 posts.js    community board data
                 site.js     shared header/footer behavior and UI helpers
                 index.js, community.js, members.js, login.js, register.js
  media/         logo and illustrations (SVG, made for this project)
```

## About the data

There is no server yet. Accounts (`auth.js`) and board posts (`posts.js`) are saved in the browser's `localStorage`:

- data only exists in the browser where it was created, and clearing site data erases it;
- passwords are stored as SHA-256 hashes, not plain text, but this is a demo and **not real security**;
- the CV upload checks the file (PDF/Word, max 5 MB) but does not send it anywhere yet.

When a back-end is added, replace the functions in `auth.js` and `posts.js` with API calls. The pages call only those functions, so they won't need to change.

## Roadmap

- Back-end (for example Node.js + Express) with a real database for accounts, posts and CV uploads
- Member profile pages and a project showcase
- Notifications when someone replies to your post
