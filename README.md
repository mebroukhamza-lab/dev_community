# Dev Kit — Developers Online Community

A static website for a developer community: learning paths for each area of web development, a daily coding challenge, a discussion board, a project showcase, member profiles, notifications, and registration and login.

**Live site:** https://mebroukhamza-lab.github.io/dev_community/

No framework and no build step: plain HTML, CSS and JavaScript, with an optional [Supabase](https://supabase.com) back-end so all members share the same data.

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
supabase/        schema.sql (database + security rules), SETUP.md
index.html       redirect to the home page (for GitHub Pages)
404.html         not-found page (for GitHub Pages)
dev/
  structure/     HTML pages
  style/         style.css (home, community, members), topic.css, login.css, register.css
  script/        config.js   back-end settings (Supabase URL + public key)
                 data.js     data layer: accounts, posts, projects, inbox (cloud or demo)
                 site.js     shared header/footer behavior and UI helpers
                 one script per page: index, community, projects-page, members,
                 profile, notifications, login, register
  media/         logo and illustrations (SVG, made for this project)
```

## Back-end

The site has two modes, chosen by [`dev/script/config.js`](dev/script/config.js):

| Mode | When | Where data lives |
| --- | --- | --- |
| **Cloud** | `supabaseUrl` and `supabaseAnonKey` are filled | A shared Supabase (Postgres) database: every visitor sees the same members, posts and projects |
| **Demo** | both values are empty | Each visitor's own browser (`localStorage`): nothing is shared |

To switch to cloud mode, follow [`supabase/SETUP.md`](supabase/SETUP.md): create a free Supabase project, run [`supabase/schema.sql`](supabase/schema.sql), paste two public values into `config.js`.

How it is built:

- `dev/script/data.js` is the only file that talks to storage. It loads everything once, so pages read data instantly, and every change is saved to the back-end before the page updates.
- Members are identified by an id. Emails are never part of public data.
- Security lives in the database (row level security and column permissions in `schema.sql`): members can only write as themselves and only delete their own content, whatever a modified page tries to send.
- Every user text is displayed as plain text (no HTML injection), and links must be `http(s)`.
- In demo mode, passwords are stored as SHA-256 hashes; this is a demo, **not real security**. In cloud mode, Supabase Auth handles passwords.
- The CV upload checks the file (PDF/Word, max 5 MB) but does not send it anywhere yet.

## Roadmap

- Online CV upload (Supabase Storage)
- Live updates: new posts appear without reloading (Supabase Realtime)
- Mentoring: pair beginners with experienced members
