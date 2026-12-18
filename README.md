# Ctrl Academy · Operation File Rescue

For a single-file version, download [Ctrl-Academy.html](https://github.com/kkieren999/Ctrl-Academy/raw/refs/heads/main/Ctrl-Academy.html) and open the saved file in your browser. Run `python3 build.py` after changing the sources to regenerate it.

A Year 7 file management simulator for a desktop browser with a keyboard and mouse. Use [the school site](https://kkieren999.github.io/Ctrl-Academy/) for class logins. For development, run `python3 -m http.server 3000` and visit http://localhost:3000. Encrypted profiles need Web Crypto and browser storage. Local HTML file storage support varies by browser.

## Set up your first class

GitHub Pages hosts the application. The browser keeps all profiles, practice files and registers locally. No Supabase project, school email, GitHub account or server is required for students or teachers. Progress on separate computers travels in files. There is no automatic online sync.

1. On your own teacher PC, select **Teacher area → Create my teacher dashboard**. Set a unique passphrase of at least 14 characters. Keep it safe. There is no password reset.
2. Select **New class**. Use a group label such as 7A and enter the number of students. Print the private login cards before closing the window. Only the agent number is needed on your separate school register. Avoid entering student names.
3. Optionally mute sounds or limit the lessons, then **Save class settings**. Choose **Save class file** and share that one file privately with the class on your usual school platform. Give each student only their own printed code. Use **Back up dashboard** to save a separate private teacher backup. Never distribute that backup.
4. On each student's first visit, have them select **Load a file**, choose the class JSON file and enter the two words and four digits on their card. Spaces, hyphens and capitalisation are flexible. Use the same browser and school profile next time. Students can change their avatar, nickname, sounds, text size, contrast, hints, motion, read-aloud option and demonstration speed under **Settings**. Read-aloud needs a locally installed English voice.
5. At the end of each lesson, students select **Save progress file** on the map, hand the file in privately through your school platform, then log out. To change PCs, choose **Load a file** on the new PC and open the latest progress file with the original code. A class file alone does not transfer the whole virtual desktop.
6. Open the correct class and select **Import progress files**. Select multiple returned files together. The dashboard keeps the highest step counts per mission for each agent. **Refresh** also checks for reports saved in the same browser. Select an agent for mission details or to replace a lost code. Back up the dashboard again after changes or imports.
7. After all nine missions, check independent work, choose **Verify independent skills** and approve. Print the certificate from the dashboard or share an updated class file so students can print it themselves. Students need to log out, load the updated class file and sign in again after a settings change, code replacement or approval.

**Independent use** — **Create my code** makes a personal profile, separate from all class registers. Write down the code. **Guest practice** opens the shared local practice save, including progress from before this update. Guest practice has no private code or file export. For class results, start with a teacher-issued code.

### Privacy and recovery

- Student profiles and teacher registers are encrypted locally with AES-GCM. A key is derived from the code or passphrase using PBKDF2-SHA256. Exported progress files contain the encrypted practice save and, for class members, a separate encrypted step summary. The teacher dashboard reads the summary only. The class file contains encrypted individual access records. Agent IDs and file metadata are visible. Keep all files on approved school systems and keep codes private.
- Clearing site data, using private browsing or changing browser profiles can remove access to local saves. Use **Teacher area → Restore backup** with your original passphrase to move your register. A replacement student code carries forward recorded progress only. A lost personal code cannot be recovered.
- Log out on shared PCs and decline browser prompts to save codes. Signed-in profiles time out after 20 minutes without interaction. The app has no central identity checks or remote revocation. Anyone can create a separate empty register. Old exports remain usable on other devices and short codes can be guessed. Keep sensitive information out of the app. Treat the dashboard as a practice aid and check competency in person.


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

Each of the 46 steps awards 50 XP and 10 coins once. Completing a level adds 25 coins. Open the chest at the end of each completed lesson to collect another 30 coins once. Optional Glitch traps award five coins each once and cover ZIP archives, sync, duplicates, file types, sorting and upload limits. The shop lets students buy and equip cosmetic rewards. Unequipping and re-equipping is free. Completing all nine levels unlocks a named printable certificate for independent and guest profiles. Class profiles also require teacher approval.

Legacy guest practice uses localStorage under `ctrlAcademyWeek`. The certificate name is used only for the certificate. Printing or saving a certificate creates a separate copy. Previously recorded first-level progress moves past the three new Explorer basics with credit for those actions. Replay the first level to practise them again.

The virtual desktop uses simulated school files and submissions. The login and dashboard only handle real files that you explicitly choose to load, download or print. Chrome and Edge can open a private window for Ctrl+Shift+N before a page gets a key event. Full screen does not guarantee interception. Teach New → Folder in the simulator. For New folder, Save As and Save, open Shortcuts during the relevant step and click the on-screen practice keys. These buttons only call simulator actions. If another window opens, return to the original tab.

## Open lab

Open lab is a separate, persistent practice desktop for the browser profile. Try creating a text document, editing it in the simulated Notepad, checking Properties and recovering it from the Recycle Bin. There is an optional file detective challenge. Reset lab affects only the practice desktop. Avoid entering personal information. The nine guided missions retain their own independent file sets so replaying one cannot affect any other mission.

## File Explorer practice

The technique on the lesson card is a suggestion. Use the toolbar, a context menu, drag and drop, Ctrl-drag to copy, or the keyboard. Click the blank part of the path bar to enter a path such as `Documents\Year 7`, use the search field, or right-click a file for its context menu. The + button opens another simulated tab. Cut or copy before switching tabs, or right-click a destination folder to paste into it.

## Tests

With the server running, install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium` and `node tests/missions.cjs`. Run `node tests/accounts.cjs` for cross-browser class file transfers, registration, settings, recovery and private saves. Run `CLASSROOM=1 node tests/missions.cjs` for the teacher approval and certificate route. Run `node tests/journey.cjs` to check the map, lab, rewards and progress migration. Run `node tests/alternatives.cjs` for keyboard and mixed-method coverage. Set DEMOS=1 to run all 46 demonstrations at accelerated speed and verify state restoration. Alternatively set CHROMIUM to a local Chromium executable. Use the URL environment variable to specify a different server address.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
