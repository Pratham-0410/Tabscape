<p align="center"><img src="assets/logo.png" width="112" height="112" alt="Tabscape logo"></p>

<h1 align="center">Tabscape</h1>

<p align="center"><b>A new tab that feels like a quiet place, not another to-do list.</b></p>

<p align="center">
  <a href="https://github.com/Harshit-Maurya838/Tabscape/releases/latest"><img src="https://img.shields.io/github/v/release/Harshit-Maurya838/Tabscape?label=release&color=7a86ff" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/PRs-welcome-ff7aa8" alt="Pull requests welcome">
</p>

<p align="center"><img src="assets/demo.webp" width="820" alt="Tabscape launch video clip: a big 9:41 clock rises from behind dusk hills, then the picture, clock and cut-out layers pull apart in 3D"></p>

<p align="center">
  <a href="https://github.com/Harshit-Maurya838/Tabscape/releases/latest/download/Tabscape.zip"><img src="https://img.shields.io/badge/Download-Tabscape-7a86ff?style=for-the-badge&logo=googlechrome&logoColor=white" height="44" alt="Download Tabscape"></a>
</p>

<p align="center"><b>Set up in about a minute:</b></p>

<p align="center">
  1. Unzip the download and keep the <code>Tabscape</code> folder somewhere it can stay<br>
  2. Open <code>chrome://extensions</code> and turn on <b>Developer mode</b> (top right)<br>
  3. Click <b>Load unpacked</b> and choose the <code>Tabscape</code> folder that has <code>manifest.json</code> directly inside it<br>
  4. Open a new tab and choose <b>Keep it</b> if Chrome asks
</p>

<p align="center"><sub>Full steps, other browsers and updating: <a href="#install-in-chrome">Install in Chrome</a> · "Manifest file is missing"? See <a href="#troubleshooting">Troubleshooting</a></sub></p>

---

## Why Tabscape

You open a new tab dozens of times a day. Most of the time it's for a split second, on the way to somewhere else. But that split second sets the mood. A wall of tiles, news headlines and notification counts makes you feel busy before you've even started. A blank white page feels like nothing at all.

Tabscape tries to make that moment feel calm. It's built like the home screen of a good TV: a beautiful picture, a big clock tucked *behind* the landscape so it feels part of the scene, and only the few things you actually reach for, waiting quietly at the bottom. Nothing blinks, nothing asks for your attention, nothing tries to sell you anything.

A few ideas guide every decision:

- **Calm first.** The page should feel like looking out of a window, not at a dashboard. Everything that isn't the picture and the time stays small, soft and out of the way until you need it.
- **Yours, not ours.** Your apps, your wallpapers, your layout. Chill and Work modes let the same browser feel different at 11 pm on a Sunday and 10 am on a Monday.
- **Private by default.** There's no account, no server and no tracking. Your settings, notes and watch history live in your browser and never leave it. Even the 3D wallpaper engine runs entirely on your own computer.
- **Fast and light.** It's plain HTML, CSS and JavaScript with no framework and no build step, so a new tab opens instantly.

## Features

<p align="center"><img src="assets/screenshot-work-mode.jpg" width="820" alt="Tabscape in Work mode: a large clock over a snowy mountain at night, with focus timer, coding contests, GitHub contributions, calendar and to-do widgets, a search bar and an app dock"></p>
<p align="center"><sub>Work mode with the focus timer, coding contests, GitHub, calendar and to-do widgets</sub></p>

**The home screen**
- A large clock that sits behind hills, trees and mountains, with a date above it
- Four built-in wallpapers (Dusk, Glen, Mist and Mountains), each with its own clock position and fade
- Clock colours picked from your wallpaper, plus Default, Dark and a colour picker of your own
- Clock size, weight, fade and position, wallpaper blur, small clock in the top bar, 12/24-hour time
- Text turns dark automatically on light wallpapers so it stays readable
- Night mode that dims everything for late evenings

**3D Wallpaper Engine**
- Turn any photo into a wallpaper with the clock behind the subject
- Uses an on-device depth model (an optional ~27 MB download); your photo never leaves your computer
- Fine-tune the depth, edge softness and clock height, or paint the cut-out by hand

**Apps and search**
- A dock of your own apps: paste a link and the name and icon are found for you
- Bar or Drawer style, drag to reorder, keyboard navigation
- One search box for your apps and the web, with Google, Claude, ChatGPT, Perplexity and more
- Developer shortcuts: `!so`, `!mdn`, `!gh`, `!cf 1520A`, `!lc two-sum`, `!gfg`, `!cpp`, `!py`, `!java`, `!npm`, `!yt`, `!w`
- Start typing anywhere on the page to search
- Answers about your own day, from what Tabscape already has on your computer: `rain?`, `weather tomorrow`, `sunset`, `next meeting`, `today`, `am i free at 3`, `todos`, `next contest`, `when does work end`, `days until 25 dec`, `continue`
- Do things from search: `todo buy milk` adds a to-do, `note: call the bank` saves a note, `notes recipe` finds one, `work mode` switches mode
- Instant answers as you type: sums (`12*8.5`, `15% of 240`), units (`5 km in miles`, `30 c to f`, `2 gb in mb`) and world time (`time in tokyo`, `time in california`, or any town, like `time in sehore`). Press Enter to copy. Worked out on your computer; only a town it doesn't know is looked up by name with Open-Meteo

**Modes**
- Chill and Work (and more), each with its own apps, wallpaper and clock
- Optional fully separate setups per mode
- Switch by time of day: for example Work on weekday mornings, Chill in the evening. Picking a mode yourself always wins until the next scheduled change

**Widgets**
- To-do, Notes, Sticky note, Pomodoro, World clock, Weather, Calendar, Events, App folder
- Gmail accounts: every Gmail account signed in on your browser, one click to each inbox
- App folders that grow with your apps, or stay a compact square with the rest one click away
- GitHub contributions and Pinterest (GitLab and Jira coming soon)
- Coding contests: upcoming Codeforces, LeetCode, CodeChef and AtCoder contests with a countdown
- Snap to a grid or move freely; several sizes; each has its own small settings menu

**Notes**
- A built-in notes app that opens over the page, with starred notes pinned to the top

**Keep watching**
- Pick up where you left off on Prime Video, Netflix and JioHotstar
- Only what you watch in this browser, saved only on this computer

## Install in Chrome

Tabscape isn't on the Chrome Web Store yet, so you load it yourself. It takes about a minute.

1. **Download it.** Click **[Download Tabscape](https://github.com/Harshit-Maurya838/Tabscape/releases/latest/download/Tabscape.zip)**, or get `Tabscape.zip` from the [latest release](https://github.com/Harshit-Maurya838/Tabscape/releases/latest).
2. **Unzip it** somewhere it can stay, for example your Documents folder. You get a folder called `Tabscape`. Chrome loads the extension from this folder, so don't delete or move it afterwards.
3. **Open the extensions page.** Type `chrome://extensions` in the address bar and press Enter.
4. **Turn on Developer mode** with the switch in the top-right corner.
5. **Click "Load unpacked"** (top left) and choose the folder that has **`manifest.json` directly inside it** (next to the `assets`, `js` and `vendor` folders).
   - Unzipping can make a folder inside a folder, like `Tabscape\Tabscape`. Open them until you see `manifest.json`, and choose **that** folder.
   - Don't choose a folder *inside* it, like `js` or `assets`. Don't choose the outer folder either if `manifest.json` isn't directly in it.
6. **Open a new tab.** If Chrome asks whether to keep the changed new tab page, choose **Keep it**.

That's it. The Tabscape icon now appears in your extensions list.

> **Works in other Chromium browsers too.** Edge (`edge://extensions`), Brave (`brave://extensions`), Arc, Opera and Vivaldi all support "Load unpacked" in the same way.

### Troubleshooting

**"Manifest file is missing or unreadable"** means the folder you chose doesn't have `manifest.json` directly inside it. Look at the path in the error:

- It ends in `\js`, `\assets` or `\vendor` (or `/js`…): you went one folder too deep. Choose the folder **above** it.
- It ends in `Tabscape` but that folder only contains another `Tabscape` folder: choose the **inner** `Tabscape`.

Then click **Load unpacked** again and pick the folder where you can see `manifest.json`. The download location doesn't matter (Downloads, Documents, a download manager's folder), as long as you don't move or delete the folder afterwards.

**Tabscape disappeared, or shows an error after a while:** the folder was moved, renamed or deleted (some download managers clean up their folders). Unzip Tabscape somewhere it can stay, such as Documents, and load it again.

### Updating

Tabscape tells you when a new release is out: a small notice appears in the corner of the new tab.

**One click:** press **Update now**. The first time, your browser asks you to pick your `Tabscape` folder and allow Tabscape to edit it (it remembers the folder after that). Tabscape then downloads the release from GitHub, puts the new files in that folder and restarts itself. You can also start it from **Settings → About → Update now**.

**By hand:** download the new release, unzip it over the old folder, then press the **↻ reload** button on Tabscape's card in `chrome://extensions`.

Either way your settings, notes and wallpapers are kept, because they live in the browser, not in the folder.

If you cloned the repository instead, just `git pull` and press reload.

### Uninstalling

Click **Remove** on Tabscape's card in `chrome://extensions`. This also deletes everything Tabscape saved in your browser. If you want to keep your apps, modes and settings, use **Settings → Backup → Export** first (wallpapers you made aren't included in the backup).

## Install in Safari (Mac)

Safari runs the same code, wrapped in a small Mac app. You need Xcode (free on the Mac App Store).

1. Open `safari/Tabscape/Tabscape.xcodeproj` in Xcode.
2. Choose the **Tabscape** scheme and press **Run** (⌘R). A small Tabscape app opens. You can quit it once it's built.
3. In Safari, open **Settings → Advanced** and turn on **Show features for web developers**. Then, in the **Develop** menu, turn on **Allow Unsigned Extensions**. Safari turns this off each time it quits, so you'll do this again after a restart. Signing the app with your Apple developer team in Xcode saves you this step.
4. In **Settings → Extensions**, turn on **Tabscape** and allow it on all websites.
5. In **Settings → General**, set **New tabs open with** (and **New windows open with**, if you like) to **Tabscape**.

The Xcode project uses the files in the repository directly. After you change code, press Run again.

Some things work differently in Safari:

- **Update now** isn't offered. To update, `git pull` and press Run again.
- **Pinterest sign-in** isn't available, because Safari has no sign-in window for extensions. Public boards still work.
- App icons don't use the browser's saved favicons. Tabscape falls back to site logos and letter tiles.

## Getting started

- **Add an app:** press **+** in the dock and paste a link. The name and icon fill in by themselves.
- **Edit an app:** right-click it to rename, change its icon, move it to another mode or remove it. Drag to reorder.
- **Switch modes:** use the Chill / Work pills in the top-left corner.
- **Add a widget:** press **+**, open the Widgets tab and pick one. Right-click a widget, or use its gear, for its settings.
- **Change the wallpaper:** open **Settings → Wallpaper**.
- **Change the clock:** open **Settings → Clock** for its position, size and 12/24-hour time. Turn on **Advanced settings** for colour, fade, weight and more.
- **Make your own 3D wallpaper:** **Settings → Wallpaper → 3D Wallpaper Engine → Download**, then **Open**.

### Keyboard shortcuts

| Key | What it does |
| --- | --- |
| `/` or just start typing | Search |
| `Enter` | Open the top match |
| `!so` + query | Search a developer site directly (see the list under Apps and search) |
| `Shift` + `Enter` | Search the web |
| `←` `→` | Move between apps in the dock |
| `↑` | Open the app drawer (Drawer style) |
| `Esc` | Close the drawer, a menu or Notes |
| `⌘/Ctrl` + `N` | New note (in Notes) |
| `⌘/Ctrl` + `D` | Star the note (in Notes) |

## Privacy

Tabscape has no backend. It doesn't collect analytics, doesn't use cookies and doesn't send your data anywhere.

- **Settings, apps, notes, widgets and wallpapers** are stored in your browser (`chrome.storage` and IndexedDB).
- **Keep watching** reads only the title, episode, poster and progress from the video player on Prime Video, Netflix and JioHotstar, and saves them on this computer. Turning it off deletes what was saved.
- **Gmail accounts** reads Gmail's own inbox feed (`mail.google.com/mail/u/0/feed/atom`, `/u/1`, …) with your browser's existing Gmail sign-in, to learn which email is at each number. Nothing else is used, and the list is kept on this computer and left out of backups.
- **Update check:** once a day Tabscape asks GitHub (`api.github.com`) for the latest release, to tell you when a new version is out. It sends nothing about you, and you can turn it off in **Settings → About**.
- **Network requests** are made only for what you use: app icons (from the sites themselves, the App Store, or Brandfetch if you add a key), weather from [Open-Meteo](https://open-meteo.com/), the town's name (also Open-Meteo) when you search for the time in a place Tabscape doesn't know, the depth model from Hugging Face when you choose to download it, the services you connect in widgets (Google Calendar, Outlook or iCloud calendar links, GitHub, Pinterest), and the public contest lists of Codeforces, LeetCode, CodeChef and AtCoder if you add the Coding contests widget. Tokens for those stay on this computer and are left out of backups.

### Why it asks for these permissions

| Permission | Why |
| --- | --- |
| `storage`, `unlimitedStorage` | Save your settings, notes and wallpapers locally |
| `favicon` | Show site icons for your apps |
| `declarativeNetRequestWithHostAccess` | Stop Gmail's sign-in box from popping up when the Gmail accounts widget checks your accounts |
| `alarms` | Ring your reminders on time, even with no new tab open |
| `notifications` (optional) | Show a reminder when its time comes, even with no new tab open. Asked for when you save your first reminder; if you say no, reminders still show in the new tab |
| `geolocation` | Local weather, only if you allow it (you can type a city instead) |
| `identity` | Sign in to Pinterest for the Pinterest widget |
| Access to listed sites | Only the services Tabscape's features talk to (Gmail, calendars, GitHub, coding contests, Tech news, Pinterest, Open-Meteo, App Store and Google icons, Hugging Face), plus Netflix, Prime Video and JioHotstar for Keep watching. The full list is in `manifest.json` |

## Project structure

```
Tabscape/
├── manifest.json        Chrome extension manifest (MV3)
├── newtab.html          The new tab page
├── styles.css           All styles for the new tab
├── engine.html/.css     The 3D Wallpaper Engine page
├── js/
│   ├── app.js           Boot, settings, dock, wallpapers, clock, modes
│   ├── widgets*.js      The widget layer and every widget type
│   ├── notes.js         The Notes app
│   ├── search.js        Search bar and engines
│   ├── engine.js        3D Wallpaper Engine (depth model + cut-out)
│   ├── palette.js       Clock colours picked from a picture
│   ├── watch-*.js       Keep watching content scripts
│   └── ...              Storage, weather, motion, dialogs and helpers
├── assets/              Icons, fonts and built-in wallpapers
├── vendor/ort/          ONNX Runtime Web (runs the depth model)
└── safari/              Xcode project that wraps Tabscape for Safari
```

There's no build step. Edit a file, press **↻ reload** on the extension card, and open a new tab.

## Contributing

Tabscape is open source, and contributions of every size are welcome: a bug report, a typo fix, a new widget, a wallpaper, or a whole new idea.

1. **Fork** this repository and clone your fork.
2. **Load it in Chrome** with *Load unpacked* (see [Install](#install-in-chrome)).
3. **Create a branch:** `git checkout -b my-change`
4. **Make your change**, then reload the extension and check it in a new tab.
5. **Open a pull request** describing what you changed and why. Screenshots or a short clip help a lot for anything visual.

The full guide, with where things live, how to add a widget and how releases work, is in [CONTRIBUTING.md](.github/CONTRIBUTING.md). A few things that keep the project feeling like itself:

- **Keep it calm.** New things should be quiet by default and stay out of the way until needed.
- **Keep it private.** No tracking, no accounts, no sending data to servers unless the user connects a service themselves.
- **Keep it light.** Plain JavaScript modules, no frameworks, no build tools.
- **Respect reduced motion.** Animations should be skipped when the system asks for less motion.

Not sure where to start? Open an [issue](https://github.com/Harshit-Maurya838/Tabscape/issues) to report a bug, suggest a feature, or ask a question.

## Roadmap

- Publish on the Chrome Web Store
- More built-in wallpapers
- Firefox support
- Sync settings across your computers (optional)

Have an idea? [Open an issue](https://github.com/Harshit-Maurya838/Tabscape/issues/new).

## Acknowledgements

- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (MIT) runs the depth model in the browser
- [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) powers the 3D Wallpaper Engine
- [Open-Meteo](https://open-meteo.com/) for free weather data
- [Oswald](https://fonts.google.com/specimen/Oswald) and [Inter](https://rsms.me/inter/) fonts (SIL Open Font License)

## License

Tabscape is released under the [MIT License](LICENSE). You're free to use, change and share it.

<p align="center">Made with care by <a href="https://github.com/Harshit-Maurya838">Harshit</a>. If Tabscape makes your new tab a little nicer, a ⭐ on GitHub means a lot.</p>
