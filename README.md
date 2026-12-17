# Ctrl Academy

For a single-file version, download [Ctrl-Academy.html](https://github.com/kkieren999/Ctrl-Academy/raw/refs/heads/main/Ctrl-Academy.html) and open the saved file in your browser. Run `python3 build.py` after changing the sources to regenerate it.

A Year 7 file management simulator. Open index.html in a desktop browser with a keyboard and mouse, or serve this folder with `python3 -m http.server 3000` and visit http://localhost:3000.

## Classroom plan

[Student link](https://kkieren999.github.io/Ctrl-Academy/)

Allow 15–20 minutes per session. These are planning estimates. Start with a two-minute demonstration, let students work at their own pace for 10–14 minutes, then use the last few minutes for the exit question.

| Session | Levels | Exit question |
| --- | --- | --- |
| Folder foundations | 1–3 · Navigate, build nested folders, rename and drag files | How would you find a science draft next week? |
| Smart moves | 4–6 · Select groups, copy, move and recover files | When would moving a file be a mistake? |
| Downloads rescue | 7–9 · Download, search and organise ten files | How could you check that every file is in the right place? |

Correct actions advance automatically. Show hint gives a clue. Show me demonstrates the current task with an animated pointer and highlighted keys on a temporary copy of the desktop. Pause, resume, or press Escape or Let me try to return early. Watching leaves XP and files unchanged. Sound can be muted in the header. For early finishers, try the six-question method quiz below the map or replay a level with a different method. There is no time limit.

Each of the 31 steps earns 50 XP once. Restarting a level resets its files while retaining XP. Completing all nine unlocks a printable certificate. The name is only used to render the preview. Printing or saving as PDF creates a copy outside the app.

Use separate browser profiles for different learners. This course saves under ctrlAcademyWeek in localStorage, separately from the earlier three-mission demo. Return to the same device, profile and URL. Clearing site data removes progress. File URL storage varies by browser.

The virtual files are metadata only. There is no real download, cloud sync, account, telemetry, or access to school files. Start, Edge, OneDrive, documents and the taskbar are limited simulations. Browser and OS shortcuts can take precedence. Use New > Folder if Ctrl+Shift+N is reserved.

## File Explorer practice

The technique on the lesson card is a suggestion. Use the toolbar, a context menu, drag and drop, Ctrl-drag to copy, or the keyboard. Try F4 and a path such as `Documents\Year 7`, Ctrl+F for search, Shift+F10 for a context menu, or Ctrl+arrow keys followed by Ctrl+Space to select separate files. The + button opens another simulated tab. Cut or copy before switching tabs, or right-click a destination folder to paste into it.

## Tests

With the server running, install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium` and `node tests/missions.cjs`. Run `node tests/alternatives.cjs` for keyboard and mixed-method coverage. Set DEMOS=1 to run all 31 demonstrations at accelerated speed and verify state restoration. Alternatively set CHROMIUM to a local Chromium executable.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
