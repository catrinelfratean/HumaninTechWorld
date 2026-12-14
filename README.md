# HumaninTechWorld website

The AI Career Check-up, About page and Legal page in English (root), Spanish (`es/`) and Catalan (`ca/`). Plain HTML, no build step.

## Files

- `index.html`: the check-up (landing, questions, email, scores and report)
- `about.html`: About HumaninTechWorld
- `legal.html`: legal notice, terms, privacy and cookie policy
- `es/` and `ca/`: the same three pages in Spanish and Catalan. Each page has an EN · ES · CA switcher at the top
- `fonts.css` and `fonts/`: fonts hosted with the site, so no visitor data goes to Google
- `favicon.svg`: the magenta H browser icon
- `google-sheet-script.gs`: script for your leads Google Sheet (not used by the site itself)

## 1. Publish on GitHub Pages (about 10 minutes)

1. Go to github.com and sign in.
2. Click **+** (top right) > **New repository**.
3. Name it `humanintechworld`. Set it to **Public**. Don't add a README. Click **Create repository**.
4. On the new repository page, click **uploading an existing file**.
5. Drag in **everything inside this folder** (all the files and the `fonts` folder), not the folder itself. Click **Commit changes**.
6. Go to **Settings > Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main** and folder **/ (root)**. Click **Save**.
7. Wait 1 to 2 minutes and refresh. Your site is at `https://YOUR-USERNAME.github.io/humanintechworld/`.

This is a separate repository from your portfolio, so the two never affect each other.

## 2. Switch on email saving to your Google Sheet

1. Open your sheet "AI Career Check-up leads".
2. **Extensions > Apps Script**. Delete what's there, paste all of `google-sheet-script.gs`, and save.
3. **Deploy > New deployment**. Click the gear and pick **Web app**. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy** and approve the permissions.
4. Copy the **Web app URL** (it ends in `/exec`).
5. On GitHub, open `index.html`, click the pencil icon to edit, find `const SHEET_WEBHOOK = "";` and paste the URL between the quotes. Click **Commit changes**. Do the same in `es/index.html` and `ca/index.html`.
6. After a minute, take the check-up on your live site with a test email. A new row appears in the Leads tab.

## 3. Before you share it

- Fill in the yellow fields in `legal.html`, `es/legal.html` and `ca/legal.html`: legal name, NIF, address, contact email, VAT and cancellation terms for 1:1 sessions, and how long you keep leads.
- Have the legal text checked by a lawyer or data-protection adviser.

## 4. Optional: your own domain

If you own a domain such as humanintechworld.com:

1. In **Settings > Pages > Custom domain**, type the domain and save.
2. At your domain provider, add the DNS records GitHub shows (four A records for the bare domain, or a CNAME record pointing `www` to `YOUR-USERNAME.github.io`).
3. Once it works, tick **Enforce HTTPS**.

## Making changes later

Edit any file on GitHub with the pencil icon and commit. The site updates within a minute or two.

Note: on this hosted version, the report is built from your answers by rules in the page. The AI-written version only works in the Claude preview.
