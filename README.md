# Ctrl Academy

For a single-file version, download [Ctrl-Academy.html](https://github.com/kkieren999/Ctrl-Academy/raw/refs/heads/main/Ctrl-Academy.html) and open the saved file in your browser. Run `python3 build.py` after changing the sources to regenerate it.

A Year 7 file management simulator. Open index.html in a desktop browser with a keyboard and mouse, or serve this folder with `python3 -m http.server 3000` and visit http://localhost:3000.

* Folder basics teaches creating, moving and renaming.
* Keyboard skills checks Ctrl-click, cutting, pasting and copying.
* Downloads rescue simulates a school portal and challenges students to sort ten files into subject folders.

Choose **Check step** after each action. Each step awards 50 XP once. Restart mission resets that mission's virtual files and retains earned XP. Use separate browser profiles for separate learners. Progress uses localStorage when available and can be lost when clearing site data. File URL storage varies by browser.

The virtual files are metadata only. There is no real download, cloud sync, account, telemetry, or access to school files. Start, Edge, OneDrive, documents and the taskbar are limited simulations. Browser and OS shortcuts can take precedence. Use New > Folder if Ctrl+Shift+N is reserved.

## Tests

With the server running, install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium` and `node tests/missions.cjs`. Alternatively set CHROMIUM to a local Chromium executable.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
