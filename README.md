# The Proposal Kit

Three simple, beautiful templates for a marriage-proposal website. Plain HTML, CSS, a little
vanilla JavaScript, and your photos. **No build step, no dependencies, no server** — it runs from a
folder and hosts for free on GitHub Pages.

---

## See it right now

Double-click **`index.html`**. That opens the chooser in your browser and everything works offline.

To preview through a tiny local server instead (optional):

```powershell
cd proposal-site
python -m http.server 8000
# then open http://localhost:8000
```

### Open it on your iPhone (same Wi-Fi)

This is the quickest way to see it on your actual iPhone 11. Both devices must be on the same
Wi-Fi network.

1. Find your PC's local IP address:

   ```powershell
   ipconfig
   ```

   Look for **IPv4 Address** under your Wi-Fi adapter, e.g. `192.168.1.42`.

2. In a terminal in this folder, start the server on all network interfaces:

   ```powershell
   cd D:\Projects\proposal-site
   python -m http.server 8000 --bind 0.0.0.0
   ```

3. When Windows Firewall asks, allow **Python** on **Private networks**. If you never saw the
   prompt, add an inbound rule for TCP port `8000` on the Private profile.

4. On your iPhone, open Safari and go to `http://YOUR-PC-IP:8000/` — for example
   `http://192.168.1.42:8000/`.

5. Stop the server with **Ctrl+C** when you're done.

If it doesn't load, check that both devices are on the same Wi-Fi (not a guest network), that the
PC isn't on a VPN, and that the firewall rule exists. Anyone on your Wi-Fi can open the site while
the server is running, so stop it afterwards. Don't port-forward it to the internet.

**No internet? That's fine.** This only needs a local network. If the router has no internet,
connect both devices to it anyway and choose **Use Wi-Fi Anyway** on the iPhone when it warns about
no internet. The router only needs power. If there is no router at all, turn on **Mobile Hotspot**
in Windows 11 and connect the iPhone to that instead; the PC's hotspot address is usually
`192.168.137.1`, so the URL becomes `http://192.168.137.1:8000/`. If Windows refuses to enable the
hotspot without an internet connection, a travel router is the simplest reliable alternative.

---

## The three templates

| # | Template | File | Vibe |
|---|----------|------|------|
| 01 | **Forever** | `templates/forever.html` | Warm ivory, elegant serif, slow and classic |
| 02 | **Frames** | `templates/frames.html` | Modern editorial, sharp grids, huge type |
| 03 | **Adventure** | `templates/adventure.html` | Playful scrapbook, polaroids, runaway "No" button |

Open all three, then keep the one that feels right. You can delete the others afterwards.

Each template ends with a **Yes / No** moment:

- **Yes** triggers confetti, a little chime, and a celebration card.
- **No** is playful — it shrinks, changes its mind, or dodges the cursor (Adventure).

---

## Make it yours

Everything is in one HTML file per template. Open it in Notepad, VS Code, or any text editor.
Look for the `<!-- EDIT -->` comments, and change the words directly.

**The easy wins:**

1. **The words.** Headings, dates, captions, and the celebration message. Search the file for things
   like `2019 · The beginning` and replace them.
2. **The photos.** Your converted photos live in `assets/photos/`. To use a different image, drop a
   `.jpg` in there and point to it, e.g.
   ```html
   <img src="../assets/photos/our-trip.jpg" alt="Us at the lake" />
   ```
   (The `-sm.jpg` versions are just smaller copies used by the chooser cards. Optional.)
3. **The colours.** At the top of each template's `<style>` block there's a `:root { ... }` section.
   Change `--accent`, `--paper`, etc. and the whole page follows.
4. **The celebration text.** In the `celebration` block, edit "She said yes." to whatever you like.
5. **The chime.** If you'd rather not have a sound on "Yes", open `assets/js/proposal.js` and remove
   (or comment out) the `chime();` line inside `openCelebration`.

**To remove the little "← All templates" button** (visible in every preview), delete the line near
the top of `<body>`:

```html
<a class="back" href="../index.html">← All templates</a>
```

### Adding your own photos

Phone photos are often `.HEIC`, which most browsers won't display. Export or convert them to `.jpg`
first (on iPhone: Share → Save to Files as JPEG, or use any converter). Then copy them into
`assets/photos/` and update the `src` in the template.

Aim for images around 1600px on the long edge so pages stay fast. The included photos were
optimised that way.

---

## Host it for free on GitHub Pages

You need a GitHub account. The whole site is static, so this is genuinely a five-minute job.

1. **Create a repository** on GitHub — e.g. `proposal`. Keep it public.
2. **Upload the site.** On the repo page choose **Add file → Upload files**, then drag in the
   *contents* of this folder (`index.html`, `assets/`, `templates/`, `README.md`).
   Make sure `index.html` sits at the top level of the repo, not inside another folder.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then **Save**.
6. Wait a minute. Your site appears at:
   `https://YOUR-USERNAME.github.io/proposal/`

That's it. Any time you edit a file, commit it and Pages updates automatically.

> **Privacy note:** with a free GitHub account, GitHub Pages sites are public. Anyone with the link
> can view the site and open the photos, and search engines may index it. The included
> `robots.txt` asks search engines not to index the site, but it does not make the files private.
> If you need real privacy, keep the site local, or use a host that supports password protection /
> access control.

> **Tip:** if you name the repo `YOUR-USERNAME.github.io`, the site is served at
> `https://YOUR-USERNAME.github.io/` with no extra path.

### Or push it with Git

If Git is installed and you've already created an empty repository on GitHub:

```powershell
cd D:\Projects\proposal-site
git init
git add .
git commit -m "Proposal site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/proposal.git
git push -u origin main
```

Then enable Pages as described above. GitHub will prompt you to sign in the first time you push.

### Prefer drag-and-drop?

[Netlify Drop](https://app.netlify.com/drop) hosts a folder for free: drag this folder onto the page
and you get a URL. No account needed to start.

---

## Preload it on the phone (no internet at the event)

You have two good options. Do one of them **before** the day, then test with
Airplane Mode on.

### Option A — preload the offline app (recommended)

The site includes a service worker (`sw.js`). After one visit over HTTPS it keeps the chooser, all
three templates, and every photo on the phone.

1. Put the site online once — GitHub Pages or Netlify Drop (above).
2. On the iPhone, open the site in **Safari** and wait a few seconds. The first load fills the
   offline cache.
3. Tap **Share → Add to Home Screen**.
4. Open the new Home Screen icon once. Then turn on **Airplane Mode** and open it again. If it
   loads, it will work at the event.
5. Don't clear Safari website data before the event. If you update the site, change `CACHE` in
   `sw.js` (e.g. `proposal-kit-v2`) and open the site online once more.

This was tested with the web server completely stopped: the cached pages, photos, Yes/No buttons,
lightbox, and celebration all still worked.

> The service worker needs HTTPS, so it won't cache over a plain `http://` LAN address. It also
> caches the public GitHub Pages copy; you can delete the repo after preloading if you want, but
> don't clear the phone's Safari data — that is what keeps it available.

### Option B — carry a self-contained copy in Files

`proposal-offline-iphone/` contains the chooser and all three templates with the CSS, JavaScript,
and photos embedded directly in each HTML file. The ready-to-AirDrop ZIP is
`proposal-offline-iphone.zip`.

1. AirDrop the ZIP (or the folder) to the iPhone and save it in **Files**.
2. Unzip it if needed.
3. Open `index.html` with an app that renders local HTML and JavaScript — **Documents by Readdle**
   (free), Koder, or Textastic. Safari and the Files Quick Look usually will not run local
   JavaScript, so the Yes button and lightbox may not work there.
4. Test in Airplane Mode before the day.

The offline copy is rebuilt with:

```powershell
python tools/build-offline.py
```

### Safety net

Screen-record a full run-through (Yes, confetti, celebration) and save it to Photos. If an app
misbehaves on the day, the video always plays.

---

## How it's built

```
proposal-site/
├─ index.html                   ← chooser / preview page
├─ sw.js                        ← offline cache (install once, works offline)
├─ manifest.json                ← Home Screen app metadata
├─ templates/
│  ├─ forever.html              ← template 01
│  ├─ frames.html               ← template 02
│  └─ adventure.html            ← template 03
├─ assets/
│  ├─ css/base.css              ← shared reset, celebration mechanics, lightbox
│  ├─ js/proposal.js            ← confetti, celebration, lightbox, scroll reveal, No button
│  ├─ js/pwa.js                 ← registers the offline cache on HTTPS
│  ├─ photos/                   ← optimised JPGs (full + -sm versions)
│  ├─ icon-*.png                ← Home Screen icons
│  └─ favicon.svg
├─ proposal-offline-iphone/     ← self-contained no-internet copy
├─ proposal-offline-iphone.zip  ← ZIP of the above, ready to AirDrop
├─ tools/build-offline.py       ← rebuilds the self-contained copy
└─ README.md
```

- All links are **relative**, so the site works from `file://` and from a subfolder on GitHub Pages.
- No external fonts or scripts — it works with no internet connection.
- The optional service worker (`sw.js`) caches the whole site after one HTTPS visit, so the Home
  Screen app keeps working offline.
- Respects `prefers-reduced-motion` (confetti and animations are skipped).
- Photos are clickable for a full-screen view. Press **Esc** to close.

---

## Troubleshooting

**Images are broken after I renamed things.** Paths are relative: from inside `templates/`,
photos are `../assets/photos/...`. From `index.html` they're `assets/photos/...`. Keep the folder
structure intact.

**The "No" button disappeared.** That's the joke — it shrinks away after a few clicks. Reload the
page to bring it back.

**I only want one template.** Open the one you like, and treat that file as the site. Update its
photo paths from `../assets/...` to `assets/...` if you move it to the root, or keep it in
`templates/` and keep the `assets/` folder alongside. The `../` prefix matters.

**Nothing happens on Yes.** Check that `assets/js/proposal.js` is loading (the path at the bottom of
the HTML must be correct). Confetti is disabled if your system is set to reduce motion — the
celebration card still appears. To preview the confetti anyway, add `?motion=1` to the page URL,
e.g. `templates/adventure.html?motion=1`.

---

Made to be edited. Go make it yours. ♥
