# Year in Dots

Turn a LinkedIn year into an 18-second portrait film, a poster and a public page.

The site is plain HTML, CSS and JavaScript on GitHub Pages, with no build step. Sign-in and shared pages use [Supabase](https://supabase.com). Until Supabase is connected, everything except sign-in and sharing works.

## Put it online

1. Open the repository's **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The site appears at `https://<your-user>.github.io/<repository>/`. This copy is at `tharinduruwantha.me/year-in-dots`. If yours is elsewhere, change the `og:image` address in `index.html`.

## Turn on sign-in and sharing

1. Create a Supabase project.
2. Open **SQL Editor**, paste in `supabase/schema.sql` and run it.
3. In **Authentication > URL Configuration**, set the Site URL to your site's address and add the same address under Redirect URLs.
4. In **Authentication > Providers**, turn on LinkedIn (OIDC). It asks for a client ID and secret from an app you create at linkedin.com/developers (add the product "Sign In with LinkedIn using OpenID Connect"), and shows the callback address to paste there.
5. Deploy the picture helper: `supabase functions deploy avatar`. It lets the film use a person's LinkedIn photo when the browser is not allowed to read it directly.
6. Put the project URL and the **publishable** key in `js/config.js`. Google and GitHub sign-in are written there too: remove the `//` if you turn them on.

Provider secrets belong only in the Supabase dashboard. Never put a secret or `service_role` key in this repository.

## Who can do what

| Person | Can do |
| --- | --- |
| Visitor | Make and save films, open shared pages |
| Signed-in person | Publish, change or take down one page of their own |
| Site owner | Take down any page: set `hidden` to true for that row in the Supabase table editor |

These rules are enforced in the database (`supabase/schema.sql`), not only on the page.

## Good to know

- LinkedIn sign-in gives a name, email and picture. It does not give post analytics, so people load LinkedIn's export file or type their numbers.
- Each shared page shows the name on the owner's sign-in account. The database fills it in, so it cannot be faked from the page.
- Numbers on shared pages are entered by their owners and are not verified.
- A link posted on LinkedIn shows the same preview picture for every page.

## Run it on your computer

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` directly does not work, because browsers block modules from files.

## Files

| Path | What it does |
| --- | --- |
| `js/film.js` | Draws every frame of the film |
| `js/save.js` | Makes the MP4 and PNG, reads the LinkedIn export |
| `js/api.js` | Sign-in, publishing, loading shared pages |
| `js/app.js` | The screens and the editor |
| `vendor/` | supabase-js 2.121.0, mp4-muxer 5.1.3, SheetJS 0.18.5 |
