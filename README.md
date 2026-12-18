# Ctrl Academy · Operation File Rescue

For a single-file version, download [Ctrl-Academy.html](https://github.com/kkieren999/Ctrl-Academy/raw/refs/heads/main/Ctrl-Academy.html) and open the saved file in your browser. Run `python3 build.py` after changing the sources to regenerate it.

A Year 7 file management simulator for a desktop browser with a keyboard and mouse. Use [the school site](https://kkieren999.github.io/Ctrl-Academy/) for class logins. For development, run `python3 -m http.server 3000` and visit http://localhost:3000. Encrypted profiles need Web Crypto and browser storage. Local HTML file storage support varies by browser.

## Set up your first class

GitHub Pages hosts the application. Each browser autosaves locally. Connected classes also save encrypted progress in the private [Ctrl-Academy-Progress](https://github.com/kkieren999/Ctrl-Academy-Progress) repository. Students use their class link and code, without a GitHub account or a Save button.

### Connect the school repository once

1. As the **kkieren999** account owner, confirm the repository name is **Ctrl-Academy-Progress** and visibility is **Private**. Keep it separate from this public app. If you see a 404 while signed in as **kkieren999**, check the exact repository name. If the repository is missing, [create it](https://github.com/new?name=Ctrl-Academy-Progress&visibility=private), choose **Private**, turn on **Add README** and select **Create repository**.
2. Open [Connect class autosave](https://ctrl-academy-sync.racingelm2048.chatgpt.site/). Follow the link there to create a fine-grained GitHub personal access token. Choose **Only select repositories** and grant access to **Ctrl-Academy-Progress** only. Set **Contents** to **Read and write** and retain the required read-only Metadata permission. Set an expiry and note the date.
3. Enter the token only on that setup page. It checks ownership, checks privacy and writes a file to the private progress folder. Copy the resulting **teacher pairing key** somewhere private. The key can be used for additional classes. Keep both secrets out of chat, source control and student materials.
4. Before expiry, reconnect on the same setup page with a new restricted token, then revoke the old token on GitHub. This rotates the pairing key for adding classes. Existing class links keep working.

### If connection fails

Check the code shown on the setup page. You can share the code itself when asking for help. Keep the token and teacher pairing key private.

| Code | What to check |
| --- | --- |
| REPO_ACCESS | Open [the progress repo](https://github.com/kkieren999/Ctrl-Academy-Progress) while signed in. If it opens, [edit the token](https://github.com/settings/personal-access-tokens) and select that exact repository under Repository access. If it returns a 404, check the owner and repo name in step 1. |
| FORMAT, SIGN_IN or OWNER | Check the token belongs to kkieren999, starts with `github_pat_` and has not expired. Replace a revoked, expired or lost token. |
| PRIVATE or ARCHIVED | Confirm the progress repository is private and active. Keep the public application repository separate. |
| READ or WRITE | Edit the token's **Contents** permission to **Read and write** for the progress repository only. Check branch rules if a write still fails. |
| BRANCH | Add a README in GitHub if the repo is empty. Otherwise check the default branch rules. |
| BUSY, UPSTREAM or NETWORK | Retry later. If the browser cannot reach the service, open the setup page directly. |
| STORAGE or SERVICE | The connection service needs attention. Report the code. Changing token permissions will not fix this. |

### In the classroom

1. On your own PC, select **Teacher area → Create my teacher dashboard**. Choose a unique passphrase of at least 14 characters. Existing teachers can open their register as usual.
2. Select **New class** or choose an existing class. Print private login cards before closing the codes window. Keep your list of names and agent numbers separately.
3. Choose **Connect autosave** in Class access. Paste the **teacher pairing key**. Choose **Copy class link** and share that link via your school platform. Each class has its own link. Existing students should use it on the PC with their current progress first. Once they see **Synced**, they can use the same link and code on another PC.
4. Use **Back up dashboard** after connecting, changing the class or importing work. Keep the encrypted backup and your teacher passphrase safe. Teacher registers stay local. Use **Teacher area → Restore backup** to move the register.
5. Have students log out before leaving a PC. **Saved here** means this browser has the work. **Synced** means the private GitHub copy is up to date. On narrow screens, hover over the status icon or check Settings for the full message. Closing a browser is less reliable than logging out when a network write is pending.
6. Select **Refresh** in the dashboard to bring in synced step counts. Select an agent to review missions or replace a lost code. A replacement keeps recorded step credit. Check independent work after all nine missions, then choose **Verify independent skills**. Print a certificate or have the student sign in again to print it. Lesson locks, class mute and approval apply at the next connected login.

### Offline and independent use

- For a class without online sync, share a class file and private codes. Students choose **Load a file** before their first login. To move progress manually, use **Settings → My code → Download a backup** and load it with the original code on the next computer. The teacher can select multiple backups under **Import progress files**.
- **Create my code** creates a personal browser-only profile. **Guest practice** opens a shared local practice save, including earlier progress from before the accounts update. Neither uses the class service.
- Use the gear to change the avatar, made-up nickname, sounds, text size, contrast, hints, motion, read-aloud and demonstration speed. Read-aloud requires an installed local English voice.

### Privacy, reliability and recovery

- The application encrypts profiles and teacher registers using AES-GCM with keys derived from codes or passphrases via PBKDF2-SHA256. Student and teacher files use separate keys. The teacher sees progress counts. The full practice save, including any nickname and virtual files, stays encrypted during upload. Avoid real names or sensitive work. Anyone with a student's code and class link may access their profile. These are practice accounts.
- The Sites service keeps the GitHub connection credential encrypted in its server database with a separate runtime secret. It stores a hash of the teacher pairing key. GitHub holds the class manifest and individual saves under `progress/<class-id>/`. File identifiers, change times, sizes and Git history are visible to repository administrators. Deleting a file does not erase its history. Keep the repo private. The service checks visibility before writes.
- Online updates are grouped to reduce GitHub API traffic. The app tries a first write within a few seconds, then usually waits about 90 seconds between changes. It also attempts to sync when leaving the tab and waits for pending work on logout. A failed connection keeps the local copy and retries. If both PCs changed, log in again and compare the two copies before choosing one. Use one PC at a time. GitHub rate limits and the per-save size cap can delay or stop syncing. This is designed for a classroom trial.
- If a connection fails, return to the same browser and computer and check your internet connection. If necessary, download a backup before clearing browser data. Teachers should check the private repository name, token expiry and permissions. Refresh after reconnecting. Never distribute the teacher backup. Signed-in profiles time out after 20 minutes without interaction. Decline browser prompts to save student codes.

## Classroom plan

[Student link](https://kkieren999.github.io/Ctrl-Academy/)

Allow 15–20 minutes per session on a laptop with a mouse or trackpad and keyboard. These are planning estimates. No countdown affects marks. Learners can resume the last unfinished step. The continuous mission path has nine levels across three lessons. The glowing stop opens the next mission. Completed stops are replayable, and the bonus branches never block graduation.

| Lesson | Suggested route | Exit question |
| --- | --- | --- |
| 1 · Operation Boot Up | 2 min PC basics tour, 3 min window controls, 4 min folder paths, 4 min useful filenames, 4 min moving into Year 7, 2 min review | What does the extension tell you, and how would you find the file next week? |
| 2 · Operation File Rescue | 3 min each on moving and copying, 3 min on recovery, 8 min downloading, saving and publishing a PDF, 2 min review | When would Save overwrite something you wanted to keep? |
| 3 · Operation Hand In | 3 min school portal, 3 min file detective, 6 min organising the boss desktop, 6 min handing in and checking the receipt, 2 min certificate | What proves the teacher received the assignment? |

Use **Mission map** to start the next session. Byte gives guidance and Glitch tests common misconceptions. Students can watch Show me, pause or press Escape, then try again without losing points. Mute sounds in the header or adjust the simulation volume in the Windows tray. OS reduced-motion preferences are respected. Use the panel toggle in the header to expand Byte’s coaching notes on larger screens. Revisit completed levels to practise with a different method.

### Teacher walkthrough

Use **PC basics** on the mission map to repeat the hands-on introduction. During File detective, use Search Downloads to find the rainforest photo, then clear the search to see the other files. In the boss level, download Cells.pdf, create Science, Maths and English folders under Documents, then organise ten files. Science gets the volcano, rainforest, solar system and cells resources. Maths gets fractions, times tables and algebra. English gets the remaining three.

1. Open Edge and download **Field Notes.docx**. Choose **Show in folder** and open the worksheet from Downloads.
2. In Word, choose **File → Save As → Browse**. Choose **OneDrive – School**, enter **Reef Report** and keep **Word Document (*.docx)**. Save, enter **Coral** in the observation area and click the Save icon.
3. In the guided practice at the end of Lesson 2 and again in the final challenge, choose **File → Export → Create PDF/XPS** and publish **Reef Report.pdf** to the same folder. **Save As → PDF** also works.
4. Return to the school portal in Edge. Choose **Attach file**, open OneDrive, select the PDF and click **Open**. Double-click or Enter works too. Check the filename before clicking **Submit**, then identify the file and status on the receipt. The teacher checklist groups independent observations into five areas. Check these before approving a class certificate.

The desktop apps are classroom simulations. The Word ribbon supports common editing tasks and selected tools on each tab. The assignment template protects the original. In Open lab, launch Word from the taskbar to try a blank document or open a recent file. Simulated printing, OneDrive, PDF publishing and school submissions stay inside the practice desktop. Only the Academy certificate uses actual browser printing.

### Progress and rewards

The full screen warm-up awards 50 XP and 10 coins once, bringing the maximum to 2,350 XP. Each of the 46 mission steps awards 50 XP and 10 coins once. Completing a level adds 25 coins. Open the chest at the end of each completed lesson to collect another 30 coins once. Optional Glitch traps award five coins each once and cover ZIP archives, sync, duplicates, file types, sorting and upload limits. The shop lets students buy and equip cosmetic rewards. Unequipping and re-equipping is free. Completing all nine levels unlocks a named printable certificate for independent and guest profiles. Class profiles also require teacher approval.

Legacy guest practice uses localStorage under `ctrlAcademyWeek`. The certificate name is used only for the certificate. Printing or saving a certificate creates a separate copy. Previously recorded first-level progress moves past the three new Explorer basics with credit for those actions. Replay the first level to practise them again.

Before the first mission, Byte guides students into full screen, out using **Esc** or the inward arrows, then back into full screen. Students finish the warm-up in full screen. The **PC basics** button on the map replays it. Skipping preserves access to all nine missions without awarding the warm-up reward. On a device that blocks full screen, students can practise the same sequence on a model screen for the same credit. The teacher sees which mode was used.

On later visits the simulator requests full screen at the first mission or Open lab launch. Press **Esc** or use **Exit full screen** in the header to leave it. The app stays windowed for the rest of that page visit unless the student uses the header button again. If school policy blocks full screen, practice continues in the current window.

The virtual desktop uses simulated school files and submissions. Connected classes automatically upload encrypted simulation progress. The simulator cannot browse your real folders. Chrome and Edge can open a private window for Ctrl+Shift+N before a page gets a key event. Full screen does not guarantee interception. Teach New → Folder in the simulator. Word for Windows uses F12 for Save As and Ctrl+Shift+S for Apply Styles. F12 can open developer tools. Ctrl+T can open a real browser tab. Use the **+** button for a practice tab. For safe keyboard practice, open **Shortcuts**, choose a command for the current window, then click the highlighted keys. New folder, New tab, Save As, Save, Open, Print, Search and Downloads are available in the relevant windows. If another window opens, return to the original tab.

During practice the key display lights up shortcut keys and clicks. It does not record keystrokes or display the ordinary letters typed in a document or filename. Toggle it in **Shortcuts**. Press Escape to leave Search, or use ↓ to select a search result. A New folder command received while searching applies to the current folder. In a mission Byte checks the destination and name. For free desktop practice, open **Open lab**, right-click the desktop and choose **New folder**.

Right-click inside the practice desktop to try menus in Explorer, Word, Edge, the taskbar and Open or Save As. Shift+F10 also opens a menu. Escape closes the menu first. In Word, select text before choosing an editing command. Context-menu paste uses text copied inside the simulator.

## Open lab

Open lab is a separate, persistent practice desktop for the browser profile. Try creating a text document, editing it in the simulated Notepad, checking Properties and recovering it from the Recycle Bin. There is an optional file detective challenge. Reset lab affects only the practice desktop. Avoid entering personal information. New missions carry forward a copy of earlier folders and files. Byte adds practice downloads when needed. The final challenge starts on a fresh PC. Replaying a mission leaves the other checkpoints intact. Returning to the map retains the virtual clipboard and Explorer view. The clipboard contains practice file references only.

## File Explorer practice

The technique on the lesson card is a suggestion. Use the toolbar, a context menu, drag and drop, Ctrl-drag to copy, or the keyboard. Click the blank part of the path bar to enter a path such as `Documents\Year 7`, use the search field, or right-click a file for its context menu. The + button opens another simulated tab. Cut or copy before switching tabs, or right-click a destination folder to paste into it.

## Tests

With the server running, install Playwright using `npm install --no-save playwright`, then `npx playwright install chromium` and `node tests/missions.cjs`. Run `node --test tests/connection.cjs` to verify setup error handling. Run `node tests/sync.cjs` with Node 22 or newer for class pairing, cross-device sync, agent separation, conflict handling, offline recovery and revocation. The test runs the worker source in `_sync/` against a simulated GitHub API with no production writes. Run `node tests/accounts.cjs` for cross-browser class file transfers, registration, settings, recovery and private saves. Run `CLASSROOM=1 node tests/missions.cjs` for the teacher approval and certificate route. Run `node tests/journey.cjs` to check the map, lab, rewards and progress migration. Run `node tests/alternatives.cjs` for keyboard and mixed-method coverage. Run `node tests/fullscreen.cjs` for automatic launch, exit, resume and blocked fullscreen requests. Run `node tests/controls.cjs` to check shortcut focus, on-screen keys, mouse menus, Word and a PDF hand-in. Automated browser input checks what the page does when it receives a shortcut. Check reserved keys separately on managed school devices. Run `node tests/windows.cjs` for document identity, window switching, file dialogs, conflict resolution and upload checks. Run `node tests/beginners.cjs` for the interactive tour, common detours, dialog state, sorting, clipboard and the 1024 × 640 laptop layout. Set DEMOS=1 to run all 47 demonstrations (save and export share one of the 46 credit markers) at accelerated speed and verify state restoration. Alternatively set CHROMIUM to a local Chromium executable. Use the URL environment variable to specify a different server address.

## Assets

Inter and Lucide licence files are under assets. The Windows wallpaper, app icons and system icons are Microsoft artwork sourced from [win11React public/img](https://github.com/blueedgetechno/win11React/tree/master/public/img) for the classroom simulation. Microsoft retains its rights in its imagery and marks. This independent prototype has no Microsoft affiliation. Review permissions or substitute your own artwork before wider distribution.
