# Publishing DataCheck on GitHub Pages (beginner guide)

You do not need to install anything. Everything is done in your web browser.

## Step 0 – Extract the ZIP
- **Windows:** right-click `DATACHECK.zip` → **Extract All…** → **Extract**.
- **Mac:** double-click the ZIP file.
Open the extracted folder. You should see `index.html` directly inside it, next to the `css`, `js`, `assets` and `docs` folders.

## 1. Create a GitHub account
1. Go to https://github.com and click **Sign up**.
2. Enter your email, a password and a username, then follow the prompts.
3. Verify your email address using the code GitHub sends you.

## 2. Create a new repository
1. Click the **+** icon at the top right → **New repository**.
2. Name it, for example `datacheck`.
3. Choose **Public** (free GitHub Pages needs a public repository on free accounts).
4. Tick **Add a README file**. This makes the `main` branch exist.
5. Click **Create repository**.

## 3. Upload the project files
1. In your new repository, click **Add file** → **Upload files**.
2. Open the extracted `DATACHECK` folder on your computer, press Ctrl+A (Cmd+A on Mac) to select everything inside it, and drag it all into the GitHub page. Dragging selected items keeps the folders (`css`, `js`, `assets`, `docs`).
3. Do **not** drag the ZIP file itself, and do not drag the outer `DATACHECK` folder, because `index.html` must be in the repository's top level.
4. Wait until every file shows in the list. Uploaded files `README.md` will overwrite the one GitHub made; that is fine.

## 4. Commit the files
1. Scroll down to **Commit changes**.
2. Leave the message as it is, or type "Add DataCheck".
3. Choose **Commit directly to the main branch**.
4. Click **Commit changes**.
5. Check the repository page: you should see `index.html`, `css`, `js`, `assets` and `docs`.

## 5. Open Settings
Click **Settings** (the gear tab at the top of your repository, next to Insights).

## 6. Find Pages
In the left sidebar, click **Pages**.

## 7. Choose Deploy from a branch
Under **Build and deployment**, set **Source** to **Deploy from a branch**.

## 8. Select main and /(root)
Set **Branch** to `main` and the folder to `/ (root)`.

## 9. Save and wait
Click **Save**. GitHub builds the site, which usually takes 1–3 minutes. Refresh the Pages settings page until a message appears: "Your site is live at …".

## 10. Open your website
Your address looks like `https://YOUR-USERNAME.github.io/datacheck/`. Click **Visit site** or paste the address into your browser. Bookmark it and share it.

## Troubleshooting
- **404 page:** wait a couple of minutes and refresh. Make sure `index.html` is in the top level of the repository, not inside another folder.
- **Page has no styling:** the `css` folder was probably not uploaded. Upload it again.
- **Excel files do not open or export:** your connection could not reach the SheetJS library on cdnjs. Reload the page; check that your network or a browser extension is not blocking cdnjs.cloudflare.com.
- **Updating later:** use **Add file → Upload files** again and commit. The site refreshes within a few minutes.
