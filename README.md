# Ctrl Academy · Operation File Rescue

For a single-file version, download [Ctrl-Academy.html](https://github.com/kkieren999/Ctrl-Academy/raw/refs/heads/main/Ctrl-Academy.html) and open the saved file in your browser. Run `python3 build.py` after changing the sources to regenerate it.

A Year 7 file management simulator. Open index.html in a desktop browser with a keyboard and mouse, or serve this folder with `python3 -m http.server 3000` and visit http://localhost:3000.

## Classroom plan

[Student link](https://kkieren999.github.io/Ctrl-Academy/)

Allow 15–20 minutes per session on a laptop with a mouse or trackpad and keyboard. These are planning estimates. No countdown affects marks. Learners can resume the last unfinished step. The continuous mission path has nine levels across three lessons. The glowing stop opens the next mission. Completed stops are replayable, and the bonus branches never block graduation.

| Lesson | Suggested route | Exit question |
| --- | --- | --- |
| 1 · Operation Boot Up | 3 min opening, minimising and restoring Explorer, 5 min building folders, 4 min renaming, 5 min grouping files, 2 min review | What does the extension tell you, and how would you find the file next week? |
| 2 · Operation File Rescue | 4 min each on moving and copying, 3 min on recovery, 5 min practising download and Save As, 2 min review | When would Save overwrite something you wanted to keep? |
| 3 · Operation Hand In | 3 min school portal, 3 min file detective, 6 min organising the boss desktop, 6 min handing in and checking the receipt, 2 min certificate | What proves the teacher received the assignment? |

Use **Mission map** to start the next session. Byte gives guidance and Glitch tests common misconceptions. Students can watch Show me, pause or press Escape, then try again without losing points. Mute sounds in the header or adjust the simulation volume in the Windows tray. OS reduced-motion preferences are respected. Use the panel toggle in the header to expand Byte’s coaching notes on larger screens. Revisit completed levels to practise with a different method.

### Teacher walkthrough

In the boss level, download Cells.pdf, create Science, Maths and English folders under Documents, then organise ten files. Science gets the volcano, rainforest, solar system and cells resources. Maths gets fractions, times tables and algebra. English gets the remaining three.

Open Edge again and download Field Notes.docx. Open it from Downloads. In Word, use Save As to create Reef Report.docx in OneDrive. Record Coral, click Save, then export the PDF. Return to Edge, attach the OneDrive PDF, submit, then confirm the receipt. The DOCX is a distractor. The final challenge uses the same saving routine students practised in lesson two.

### Progress and rewards

Each of the 46 steps awards 50 XP and 10 coins once. Completing a level adds 25 coins. Open the chest at the end of each completed lesson to collect another 30 coins once. Optional Glitch traps award five coins each once and cover ZIP archives, sync, duplicates, file types, sorting and upload limits. The shop lets students buy and equip cosmetic rewards. Unequipping and re-equipping is free. Completing all nine levels unlocks a named printable certificate.

Use separate browser profiles for different students. Progress, virtual assignments, optional agent nicknames and cosmetics use localStorage under ctrlAcademyWeek. Return to the same device, profile and URL. Clearing site data removes progress. Use a made-up nickname. The certificate name is only used in the preview. Printing or saving a certificate creates a separate copy. Previously recorded first-level progress moves past the three new Explorer basics with credit for those actions. Replay the first level to practise them again.

All school apps and files are simulations. No real files, cloud accounts or submissions are accessed. Teachers cannot see student work through this app. Chrome and Edge can open a private window for Ctrl+Shift+N before a page gets a key event. Full screen does not guarantee interception. Teach New → Folder in the simulator. For New folder, Save As and Save, open Shortcuts during the relevant step and click the on-screen practice keys. These buttons only call simulator actions. If another window opens, return to the original tab.

## Open lab

Open lab is a separate, persistent practice desktop for the browser profile. Try creating a text document, editing it in the simulated Notepad, checking Properties and recovering it from the Recycle Bin. There is an optional file detective challenge. Reset lab affects only the practice desktop. Avoid entering personal information. The nine guided missions retain their own independent file sets so replaying one cannot affect any other mission.

## File Explorer practice

The technique on the lesson card is a suggestion. Use the toolbar, a context menu, drag and drop, Ctrl-drag to copy, or the keyboard. Click the blank part of the path bar to enter a path such as `Documents\Year 7`, use the search field, or right-click a file for its context menu. The + button opens another simulated tab. Cut or copy before switching tabs, or right-click a destination folder to paste into it.

## Tests

With the server running, install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium` and `node tests/missions.cjs`. Run `node tests/journey.cjs` to check the map, lab, rewards and progress migration. Run `node tests/alternatives.cjs` for keyboard and mixed-method coverage. Set DEMOS=1 to run all 46 demonstrations at accelerated speed and verify state restoration. Alternatively set CHROMIUM to a local Chromium executable. Use the URL environment variable to specify a different server address.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
