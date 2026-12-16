# Connect Dev Kit to Supabase

Until this is done, the site runs in **demo mode**: each visitor's accounts and posts stay in their own browser.
After it, everyone shares the same members, posts, replies, likes and projects.

Supabase's free plan is enough for a community this size.

## 1. Create the project (about 2 minutes)

1. Go to <https://supabase.com>, sign up and click **New project**.
2. Pick a name (for example `dev-kit`), a strong database password (keep it somewhere safe, the site never needs it) and the region closest to your members.
3. Wait until the project is ready.

## 2. Create the tables

1. In the project, open **SQL Editor → New query**.
2. Paste the whole content of [`schema.sql`](schema.sql) and click **Run**.
3. You should see "Success. No rows returned".

This creates the tables, the security rules and the welcome posts.

## 3. Set the sign-up options

In **Authentication → URL Configuration**:

- **Site URL**: `https://mebroukhamza-lab.github.io/dev_community/dev/structure/index.html`
- **Redirect URLs**: add `https://mebroukhamza-lab.github.io/dev_community/**`

That is where the "confirm your email" link sends new members.

In **Authentication → Sign In / Providers → Email**, you can choose:

- **Confirm email ON** (recommended): new members must click a link in an email before they can log in.
  Supabase's built-in email service only sends a few emails per hour. For a real launch, add your own
  email provider under **Authentication → Emails → SMTP Settings**.
- **Confirm email OFF**: members can log in right after registering. Easiest for testing.

## 4. Plug the keys into the site

In **Project Settings → API** (or **Data API**), copy:

- the **Project URL** (looks like `https://abcd1234.supabase.co`)
- the **anon public** key (a long text starting with `eyJ…`, or a key starting with `sb_publishable_…`)

Put them in [`dev/script/config.js`](../dev/script/config.js):

```js
window.DEVKIT_CONFIG = {
  supabaseUrl: "https://abcd1234.supabase.co",
  supabaseAnonKey: "eyJ...",
};
```

Commit and push. GitHub Pages updates the live site within a minute.

These two values are **meant to be public**: they are visible in the browser of every visitor anyway.
What protects the data are the rules in `schema.sql`. Never put the **service_role** / **secret** key in the site.

## What the security rules guarantee

- Anyone can read profiles, posts, replies, likes and projects. Emails are never public: they stay in Supabase's private auth tables.
- Only logged-in members can write, and only as themselves: author, ids and dates are filled in by the database and can't be faked.
- Members can only edit their own profile and delete their own posts, replies, likes and projects.
- The database itself checks lengths, topics, and that every link starts with `http://` or `https://`.

## Moderation

To remove something, open **Table Editor**, pick the table (`posts`, `replies`, `projects`, …), select the row and delete it.
To remove a member, delete them in **Authentication → Users**: their profile and everything they posted is deleted with them.
