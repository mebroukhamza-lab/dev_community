# Dev Kit — Developers Online Community

A static website for a developer community: learning paths for each area of web development, links to courses and problem-solving sites, and member registration and login.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `dev/structure/index.html` | Topic search, resource links, CV upload, About section |
| Front-End | `dev/structure/front.html` | What front-end is, core tools, where to learn |
| Back-End | `dev/structure/back.html` | Same, for back-end |
| Data Base | `dev/structure/data.html` | Same, for databases |
| Full Stack | `dev/structure/full.html` | Same, for full-stack |
| Register | `dev/structure/register.html` | Create an account |
| Log in | `dev/structure/login.html` | Sign in; the home page then greets you by name |

## Run it

No build step. Serve the `dev` folder with any static server and open the home page:

```bash
cd dev
python -m http.server 8000
# then open http://localhost:8000/structure/index.html
```

Opening the HTML files directly also works in most browsers.

## Project layout

```
dev/
  structure/   HTML pages
  style/       style.css (home), topic.css (topic pages), login.css, register.css
  script/      auth.js (account store), index.js, login.js, register.js
```

## About accounts

There is no server yet. `dev/script/auth.js` saves accounts in the browser's `localStorage`, so an account only exists in the browser it was created in. Passwords are stored as SHA-256 hashes, not plain text, but this is a demo and **not real security**. When a back-end is added, replace the functions in `auth.js` with API calls. The rest of the pages won't need to change.

The CV upload on the home page checks the file (max 5 MB) but does not send it anywhere yet.

## Roadmap

- Back-end (for example Node.js + Express) with a real database for accounts and CV uploads
- Member profiles and a list of community members
- Add the `media/` folder (audio and video used on the home page) to the repo
