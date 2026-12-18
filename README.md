# Vault Pet Plus

**A pixel cat that lives at the bottom of your vault, helps you build good note habits and grows every time you write.**

> A personal fork of [Vault Pet](https://github.com/elliott-json-park/obsidian-vault-pet) by Elliott Park. It keeps everything Vault Pet does and adds **Connect cards** (a sidebar panel to revisit an old card and link it to another, with a reason), **Tidy links**, and more cats to meet, tame and evolve. See [What Plus adds](#what-plus-adds). The rest of this README describes the original plugin, with notes where Plus differs (installation, commands, privacy).

Vault Pet turns writing into a cozy little game with a goal you can see. A hand-drawn pixel cat strolls along the bottom of your notes (never over the sidebars or the status bar, so it stays clear of their buttons), pulls out a tiny laptop and types along with you, and levels up from what you put into your notes. Its house has a **Home** made for working in Obsidian: today's goal, a focus timer with breaks, a to-do list, quests that teach good note habits (links, tags, daily notes, properties, tidying up), a small map of the notes around the one you're in, and your recent notes. Spend the coins on costumes, toys and snacks, collect badges, and watch your cat grow alongside your notes.

![Mochi the cat pulls out a tiny laptop and types along, a thought bubble over its head, while a paragraph of a novel is being written in the note above.](docs/typing.gif)

## What Plus adds

Plus treats every note as a card in a Zettelkasten (a slip box of linked notes). The point isn't to memorize your notes but to keep finding links between them, because new ideas come from cards that meet.

### Connect cards

Open **Connect cards** from the command palette, the status bar menu or your cat's right-click menu. It opens as a panel in the right sidebar, so your notes stay in the editor. Your cat also reminds you once a day when old cards are waiting.

- Your cat brings back an old card with a few cards it might connect to: the ones that mention each other, share tags or share the most neighbors come first, plus one drawn at random. **Show other cards** draws a new set, and the search box finds any card by title when the suggestions miss.
- Click a title to open that note in the editor (Ctrl+click for a new tab); hover for Obsidian's page preview. Read as much as you need before deciding.
- To connect, pick a card and write **one line on why** they're related. The reason is required, because it's the part worth having. Plus adds `- [[Other card]]：your reason` to the card, and by default a line back in the other card too. In settings you can name a heading (say `Related`) to keep these lines under, and turn the second line off.
- After you connect, you see the line that was added, how many cards it's linked with now, and how close your cat is to its next form. **Write as a new card** turns your reason into a new note in the same folder, linked to both cards, so the connection becomes an idea of its own. At the end you get a list of the reasons you wrote.
- There's no right or wrong. **Next** sends the card to its next box so it comes back in a few days; **Later** brings it back tomorrow without counting; **Not a card** retires a note that has nothing to connect (daily notes, templates). Cards with the fewest links come up first.

### Tidy links

**Tidy links** finds places where a note's title appears as plain text and offers to turn each one into a link. You see the before and after, and only the ones you press are changed.

### Meet, tame and evolve cats

- Now and then, your writing habits bring **a stranger cat** to visit. Click it to approach.
- **Taming:** offer it food from the shop, then answer a few questions. About half show a reason you wrote while connecting cards and ask which card you linked for it; the rest show a card and ask which card it's linked to, so a vault with only a few reasons doesn't repeat the same questions. The more you get right, the likelier it stays.
- Tamed cats go into the **Cat catalog**. **Bring along** any of them at any time; each grows on its own.
- **Evolution** needs a level plus the habits that breed likes. The Home shows what the next form needs, and each form is a whole new look.
- **Every cat is its own breed.** The breed decides the body, markings and evolution; its coat, ears and tail come in a few natural variants. The wardrobe offers only that breed's variants, unlocked by that cat's own level (the starter cat keeps the full list, and star furs fit any breed). A stranger cat arrives in a random variant, and that's the look it keeps. Breeds whose tail is part of the look (the Droplet cat's fish tail, the Sprout cat's leaf, the Stardust cat's star tip) always come with a long tail.

### Also in Plus

- **Traditional Chinese.** The whole Chinese interface is in Traditional Chinese.
- **Plus costumes.** A bamboo hat, clover collar, straw raincoat, pilgrim's pack, prayer beads, an ensō, a paper parasol, a paper lantern, a tea bowl and an ink brush, plus the pilgrim and zen sets, in the shop next to the originals.

### Coming from Vault Pet

On first run, Plus copies your Vault Pet save and turns the original plugin off, so the two don't both count your writing.

## Why you'll love it

- **A Home for getting things done.** Today's goal, a focus timer, a to-do list, today's quests, a note map and your recent notes, all on one screen. Reorder or hide sections with **Customize Home**, fold any section away, and it reads fine in the narrow right sidebar too.
- **It only touches your notes when you ask.** The to-do list lives inside Vault Pet. Nothing on the Home creates, edits or deletes a note; it only opens notes that already exist. (Plus's **Connect cards** and **Tidy links** are the exception; see [Privacy](#privacy).)
- **Quests that teach Obsidian.** Three a day: add a tag, write in your daily note, add a property, link an orphan note, move a note into a folder, open the graph view… Each one has a one-line "how" for first-timers.
- **A daily goal you can see.** Pick a goal like 300 words (or 1,000 characters) a day. A small bar in the status bar fills as you write, and on days you reach it your cat celebrates and pays you 100 coins. Keep it going for a goal streak.
- **Focus sessions with breaks.** Start a 15, 25 or 50 minute focus session from the Home, the status bar or the command palette. Your cat stops chatting, shows the time left above its head and cheers when you're done. Then take a 5 or 10 minute break and it calls you back. Turn on **Pomodoro rounds** and the breaks and the next rounds start on their own: four rounds with 5 minute breaks, a 15 minute break after the fourth, then it stops.
- **Writing and tasks both count.** Characters, links, new notes, writing sessions and every task you check off turn into XP and coins, so a day of to-dos feeds your cat too.
- **It keeps you company.** While you type, your cat types too. Start a new note and leave it blank, and it raises a little `!` and waits for your first line. Write for a while and stop, and it hops with joy.
- **It looks after you.** Lunch and dinner reminders, a stretch break after two hours of writing, and a gentle "go to bed" when it gets too late.
- **It knows when to talk.** Small talk waits for your breaks instead of interrupting a sentence, and it remembers what happened: the late night you wrote until 1 AM, the snack it always gets.
- **There's a lot to collect.** 358 costumes (56 of them endgame star costumes, 12 of them Plus's own), 36 toys and mini-games, 17 premium dishes, 20 fur colors, 13 ear shapes, 2 tail shapes and 174 badges. All 60 motions are free from the start: pick them per situation or switch them off.
- **Neighbors and a treasure workshop.** Neighbor friends drop by now and then, your cat finds tiny treasures, and you craft costumes out of them. Not your thing? Turn either one off in Settings, and nothing you've collected is lost.
- **It never runs out.** Levels stop at Lv.80, and from then on your writing earns stars for a shop of its own.
- **It's fair.** Only real new writing counts. Deleting and retyping, undo, pasting or dragging text in, and restoring a deleted note earn nothing.
- **It's private.** What your notes say is never stored or sent anywhere, and there's no network access at all. (Plus does keep note titles and paths; see [Privacy](#privacy).)

## Home

![The house Home in English: today's goal at 0 of 300 words with 15, 25 and 50 minute focus lengths, a Focus 25 min button and 5 and 10 minute breaks, then a to-do list with three to-dos and one done.](docs/home.png)

- **Today's goal and focus timer** at the top. Pick 15, 25 or 50 minutes and start; when you're done, start a 5 or 10 minute break right there. It shows how many sessions you finished today.
- **To-do.** Type and press Enter. Check it off and your cat hops; double-click to edit; drag the handle to reorder (or use the arrow keys on it); done ones fold away. Saved inside Vault Pet only (synced with your plugin data), so no notes are created. Finishing to-dos counts for quests and badges.
- **Current quests.** Three a day (hard, normal, easy), each with a short hint on how to do it. Stuck with one you can't do? Swap your unfinished quests once a day, any time. The orphan-note quest lists a few notes with no links so you can open one and link it.
- **Note map.** A live little graph of the note you have open and the notes up to two links away, moving like Obsidian's graph view: nodes push apart, links pull together, and you can drag a node around and watch the rest follow. It fits whatever width you give it, labels sit under the dots and fade as you zoom out, and bigger dots have more links. Hover a node to light up its neighbors, drag empty space to pan, click the map and scroll to zoom (or Ctrl+scroll), and double-click empty space to fit it all again. Click a dot to open that note, Ctrl+click to open it in a new tab, or jump to Obsidian's **Local graph** or **Graph view**. Below it: how many notes, links and orphan notes your vault has.
- **LP player.** Buy the **LP Table** in the shop's Toys corner and the Home gets an LP shelf. Every subfolder of your LP folder (default `LP`) is one record and the music files inside are its tracks. Press **Add music files** to pick songs and name the record, and Vault Pet copies them into the right folder for you (or drop files into the folder yourself). A one-line player shows the song, a progress line, previous, play, next and repeat (off, all records, or one song). Click a record to play it; **drag records to reorder the shelf and drag songs to reorder a record**, and when one record ends the next one on the shelf starts. Each record lists its songs with their lengths, and every record can have its own color and pattern (bought in the shop's LP corner) or follow your default look. The music keeps playing if you close the Home, and an option can also start it with your focus sessions. Right-click your cat → Toys → LP Table and it puts on headphones and lies down next to the turntable for a while (just the cat; music only plays from the Home).
- **Recent notes.** The notes you opened last, one click away, and how many you edited today.
- **Today's numbers and your cat.** Words or characters, links, new notes and finished tasks, then your cat's fullness (with a Feed button) and, in Plus, its evolution road. Your check-in streak sits at the top of the house, and the bell next to the focus timer turns on Do Not Disturb for an hour.

![Current quests: add 6 headings, add 5 links and finish a to-do on Home, each with a progress bar and a one-line hint, then the note map with Local graph and Graph view buttons.](docs/quests.png)

![The note map: the open note in the middle with the notes linked to it around it, and a line counting notes, links and orphan notes in the vault.](docs/note-map.png)

## Daily goal and focus sessions

![Writing a novel chapter on the left while the house on the right shows today's goal at 231 of 300 words (77%), a 12-day goal streak and a focus session with 23:33 left. Down on the floor, Mochi wears a wizard hat with a 23:34 timer above its head.](docs/listing/2-goal-focus.png)

- **Daily goal.** Count in words (English and other languages written with spaces) or characters (Korean, Chinese, Japanese). Choose 100, 300, 500 or 1,000 words, 1,667 for a 50K-words-in-a-month challenge, or any number you like. The house home shows a ring, how much is left, the last seven days and your goal streak. Change it from the house, the house settings or Obsidian's plugin settings.
- **Focus sessions.** Press **Focus** on the Home, click your cat's name in the status bar → **Start a focus session**, or run **Start focus session** from the command palette. Until it ends, your cat stays quiet (Do Not Disturb), a timer floats above its head and the status bar counts down. Finish for 2 coins and 1 XP per minute, then take a 5 or 10 minute break if you like. Stop early and nothing bad happens.
- **Pomodoro rounds.** Switch on **Pomodoro rounds** in the house settings (or Obsidian's plugin settings). After each focus session a 5 minute break starts by itself, and when it ends your cat starts the next round with the same length. The Home shows which round you're on (round 2/4). After the fourth round you get a 15 minute break and the set ends. Stopping a session ends the set.
- **Fair, as always.** The goal counts the same new writing as XP: pasted text and retyped text don't count.

## Meet your cat

Your cat lives on the floor of your workspace, just above the status bar. It naps, wanders, chases bugs and grooms itself, and it keeps things calm while you work.

| Action | What happens |
|---|---|
| Click | Pet it (hearts). Your cursor stays right where it was in your note |
| Rub side to side | It purrs |
| Drag | Pick it up and move it (it dangles, then lands) |
| Double-click | Open the house |
| Right-click | Feed it, give a snack, pull out a toy, quiet mode, hide, reset position, and with Plus, **Connect cards** and **Tidy links** |
| Click a speech bubble | Jump straight to the badge, quest or item it's talking about, and with Plus, to **Connect cards**, **Tidy links**, a stranger cat or the **Cat catalog** |

Clicks on the empty parts of the floor pass straight through to Obsidian, so your cat never gets in the way.


![Right-clicking the cat opens a menu with its fullness, today's writing, feeding, snacks, toys, size, mute, quiet mode and more, each with its own pixel icon.](docs/kitcommit-menu.png)

### Moods

| Mood | When | What it does |
|---|---|---|
| Writing with you | You're typing | Sits behind a laptop and types along, a thought bubble over its head |
| Waiting | A new note has stayed empty | Raises a `!` and waves until you write the first line |
| Watching | You were active in the last 5 minutes | Bounces, looks around, goes for walks |
| Lazing | 5–30 minutes idle | Breathes slowly, stretches, loafs |
| Sleepy | 30–60 minutes idle, or near bedtime | Half-closed eyes, yawns |
| Asleep | An hour or more idle | Curls up into a loaf, Zzz |
| Hungry | Mealtime came and nobody fed it | Stares at an empty bowl, ears down |

## How it grows

Your cat earns XP from what you write: new characters, links, new notes, coming back to write after a break, and tasks you check off (task notes you complete with the [TaskNotes](https://github.com/callumalpass/tasknotes) plugin count too). Daily goals, focus sessions, quests, badges and your check-in streak add bonuses, and with Plus so do connecting cards, tidying links and taming.

- Levels go up to Lv.80. After that, your writing earns stars for the star shop.
- Only new writing counts, from the day you install. Notes you already had, pasted text and restored notes don't.
- With Plus, each cat has its own level. A cat you tame starts at Lv.1 and grows while it's with you, and nothing you've unlocked locks again. Fur colors open by the level of the cat wearing them; the starter cat uses the highest level among your cats.

## Coins and the shop

Everything you write fills your wallet. The first 5,000 characters each day earn 1 coin per 5 characters, and after that 1 coin per 25. Every finished task is 5 coins, reaching your daily goal is 100 and a focus session pays 2 a minute. You also get 1,000 coins as a welcome gift.

| Category | What you get |
|---|---|
| Meals and snacks | Fill your cat's fullness. It walks over and eats them off the floor. Fullness is a bonus, not a penalty: a hungry cat just asks for food now and then, and still plays. Premium dishes do something extra: keep it full for hours, hide a treasure, tell a fortune or set off a surprise event (with the treasure workshop off: coins and the zoomies instead) |
| Costumes | 302 pieces across head, face, body, back, hand, effect and full sets (12 of them Plus's own). Layer one per slot, save up to three outfits |
| Toys | 36 toys and mini-games plus the LP Table: balls, yarn, a laser pointer, bubbles, a sunbeam, a fishbowl, a cat wheel, a slot machine, whack-a-cat, find-the-cat, beach ball volley, a paw piano, tug of war, a trampoline… After a long stretch of writing, your cat sometimes brings one over during your break. Click the bubble to play |
| LP | 10 record colors and 22 record patterns (dots, waves, paw prints, marble, galaxy, rainbow rings and more) to style each record. The LP Table itself is in the Toys corner |
| Star shop | 56 endgame costumes (celestial crowns, six-winged angel wings, a cat that becomes the sun…) and 3 animated fur colors (aurora, neon, hologram), bought only with stars |

New items unlock as you level up, all the way to Lv.80. Locked items show a faint preview, so you can see what you're working toward. Motions aren't sold: all 60 are yours from the start (see Settings).

![The star shop before Lv.80: endgame sets like Nebula Dragoon, Phoenix King, Lord of the Deep and World Tree Warden shown as faint locked previews, each priced in stars.](docs/kitcommit-starshop.png)

![The inventory: Mochi wears a wizard hat, an ancient archmage robe, a star wand and fireflies, with fur and ear-shape buttons below and the rest of the collection on the right.](docs/kitcommit-wardrobe.png)

## Quests, badges and more

- **Three daily quests** (hard, normal, easy), all about using Obsidian well: write, add links or tags, write in your daily note, add headings or properties, check off tasks, try an embed or callout, tidy notes into folders, link orphan notes, finish a focus session or a to-do, look around the graph view. Each comes with a one-line hint, and they pay out the moment you finish.
- **174 badges** across writing, **goals, focus and to-dos**, links, new notes, sessions, **using Obsidian** (tags, tasks, headings, embeds, callouts, daily notes, canvases, the graph, search, backlinks and outline panes) and **tidy habits** (properties, moving and renaming notes, rescuing orphan notes), plus streaks, daily rhythm, your cat and collecting. Several badges at once arrive as a single bubble.
- **Neighbor friends** drop by every couple of hours. Trade treasures, share a snack and become best friends, then call them over or gift them workshop costumes.
- **Surprise events**: your cat might dash off screen and come back with a tiny treasure, or chase a bird across your workspace. Tap a treasure on the floor to pick it up.
- **Treasure workshop**: craft costumes out of the treasures you find (the same costumes are also in the shop, so buy or craft, whichever you like). The treasure exchange turns spare treasures into the ones you need.
- Neighbors and the workshop can each be turned off in Settings. Turning one off sends a visiting friend home or tucks floor treasures into your box; your treasures, friendships and costumes stay, and it all picks up again when you turn it back on.
- **Once a day, your cat asks you something**: did you eat lunch, when are you going to bed, are you busy today. Say you're busy and it keeps the small talk to itself for two hours.

![The awards tab: 33 of 165 badges, with writing badges like First letter, Warming up, One page and A short story, each with its reward and the date it was earned.](docs/kitcommit-achievements.png)

## Stats and a card to show off

The Stats tab shows what you've written and the coins it earned, a weekday × hour heatmap of when you write best, your cat's household ledger and where your XP came from. Your cat even reads you a warm line at the top.

![A weekday by hour heatmap showing writing on weekday evenings and weekend mornings.](docs/kitcommit-stats.png)

Make your own show-off card: pick this month, last month or all time, choose up to six stats (characters, links, new notes, sessions, days, longest streak, busiest day, busiest hour, favorite folder, coins, badges, level change, XP, folders), a color, your cat's pose, a one-line caption and a post (4:5) or story (9:16) size. Then save it to your vault, copy the image or copy a ready-made caption. In the first week of each month, the house lets you know last month's card is ready.

![A September recap card in the night theme: Mochi at Lv.27 wrote 70.1K characters, with days together, longest streak, busiest day, busiest hour and favorite folder, plus a calendar of the days it wrote.](docs/kitcommit-card.png)

## Settings

Open the house (cat face in the ribbon, or double-click the cat; your cat's name in the status bar opens a quick menu) and go to **Settings**:

- **Daily goal**: on or off, words or characters, how many a day. **Focus session length**: 15, 25 or 50 minutes
- Name, size (5 steps), fur color, ear shape (13 shapes, free from the start), tail (long or a short nub)
- **Theme** for the house: Cream, Cocoa, Mint milk, Sakura, Milk choco, or Auto (follows your Obsidian light or dark theme)
- **Mute**: turns off every sound effect. Also in Obsidian's plugin settings and the command palette
- Language (English, 한국어, 繁體中文, Русский). It starts in the language your Obsidian is set to. The Russian translation of the original is by [@rimpk901](https://github.com/rimpk901)
- Speech bubbles, small talk, occasional Obsidian tips
- Lunch and dinner times, break reminder, when to get sleepy, bedtime, late-night nagging
- Motions for every situation, with a drag-and-drop editor. All motions are unlocked; switch a situation off to skip its motion, and choose whether full-set costumes mix in their own motions
- Folders that count toward growth (untick a folder to leave it out, or open its subfolders to leave out just one, like a planning folder next to your chapters)
- **Low power mode**: fewer frames and less wandering, to save battery
- **Neighbor friends** and the **treasure workshop** (surprise events, treasures, the exchange and crafting): each on or off
- Show or hide the cat on screen, reset its position, see what's new again, start over

Obsidian's own plugin settings for Vault Pet have the everyday switches too: show the cat, open the house in the right sidebar instead of a tab, mute, language, reset position, **Send feedback**, the daily goal and focus length, and Plus's **Connect cards** options (the heading links go under, and whether to write a line back in the other card).

## Commands

Start focus session · Stop focus session · Show today's goal · Open house · Open house in the right sidebar · Show today's quests · Open shop · Open wardrobe · Feed · Pet the cat · Toggle sound (mute) · Toggle quiet mode (1 hour) · Show or hide the cat · Hide the cat for 1 hour · Reset cat position · Stop playing · Connect cards (Plus) · Tidy links (Plus)

## Installation

Vault Pet Plus isn't in the Community plugins list. Copy `main.js`, `manifest.json` and `styles.css` from this repository into `<your vault>/.obsidian/plugins/vault-pet-plus/`, then enable **Vault Pet Plus** under **Settings → Community plugins**. To build them yourself, run `node scripts/build.js` (Node only, no dependencies).

The original plugin is in Community plugins as **Vault Pet**. You don't need both: Plus turns it off on first run (see [Coming from Vault Pet](#coming-from-vault-pet)).

**Optional font:** for the exact look, also copy the `fonts/` folder (Pretendard, SIL Open Font License) into the same plugin folder. Without it, Vault Pet uses the fonts on your system.

Vault Pet is desktop only, since petting, dragging and right-clicking your cat are a big part of the fun.

## Feedback

Vault Pet has no telemetry, so the only way to know what you like, what's broken and what's missing is if you say so.

- **A bug or a wish:** [open an issue](../../issues/new/choose). One sentence is enough. The **Send feedback** button in the house settings takes you to the same place.
- **Screenshots of your cat, questions, anything else:** [open an issue](../../issues) too.

## Privacy

- Notes are **read** to count your writing. Their contents are never stored or sent anywhere, and the plugin makes no network requests. Plus shows a card's title and the start of its first paragraph in its **Connect cards** panel and the taming window.
- Plus writes to your notes only when you press **Connect** (it adds one link line to the card, and one back in the other card unless you turn that off, see [Connect cards](#connect-cards)), **Write as a new card** (it creates one new note next to the card) or **Make it a link** in Tidy links (that one mention becomes a link). Nothing else creates or edits your notes.
- Vault Pet never stores file and folder paths as-is: each part of a path is replaced by a short hash. **Plus is different:** its review schedule (which card is due when) and its record of links that already earned XP keep note paths and titles as they are, so with Plus your data file does show the names of your notes.
- What is saved: for each note, its longest-ever character and link counts and a few feature counts (kept for a while after you delete a note, so restoring it doesn't count twice); hourly writing totals per top-level folder; your cat; and with Plus, the review schedule, the links that earned XP and your cats. All of it lives in `.obsidian/plugins/vault-pet-plus/data.json`.
- A PNG is only created in your vault when you press **Save image** on the show-off card.

### What Vault Pet accesses, and why

| Access | Why | When |
|---|---|---|
| **List of notes in your vault** | To remember how long each note already is, so writing you did before installing never counts, and to catch up on notes changed while Obsidian was closed | Once on first run, then only notes whose modified time changed. Folders you untick in the settings are skipped |
| **Reading notes** | To count new characters, links, tags, tasks, headings, embeds, callouts and properties. Plus also reads them to find due cards, link suggestions and taming questions | Vault Pet: only when a note changes. Plus: all notes every 10 minutes, and when you open **Connect cards**, **Tidy links** or **A stranger cat**. Contents are never stored |
| **Links between notes, recent notes, open panes** | For the Home note map, the orphan-note quest, recent notes and pane-opening quests and badges, using what Obsidian already knows (its link index, recently opened files, which pane is active) | While Obsidian runs. Only counts are saved, plus short hashes of notes already counted as linked |
| **Writing to notes (Plus)** | **Connect** adds a `- [[link]]：reason` line to the card (under the heading you chose, or at the end) and, unless turned off, one back in the other card; **Write as a new card** creates a note in the card's folder with your reason and links to both cards; **Make it a link** turns one plain mention into a link | Only when you press one of them, one note at a time. Plus never deletes notes |
| **Music files in your LP folder** | The Home LP player lists the audio files (mp3, m4a, wav, ogg, flac, webm, 3gp) in one folder of your vault and plays them through Obsidian's own file addresses. It also reads each file's header once to learn its length. **Add music files** copies the files you pick into that folder | Only after you buy the LP Player. The list is read when the Home opens and is never saved. Saved in the plugin data: the folder name, volume, repeat mode, the order of your records and songs (by folder and file name), each record's color and pattern, the last record played, and song lengths (keyed by a short hash of the path). Nothing is uploaded and nothing outside the vault is read |
| **Opening notes and the graph view** | Clicking a note on the Home, or the Local graph and Graph view buttons | Only when you click. It opens existing notes and Obsidian's own graph commands; it never creates notes |
| **Clipboard (write)** | The **Copy image** and **Copy caption** buttons on the show-off card | Only when you press one of them |
| **Text you paste or drop into a note** | So pasted text doesn't turn into XP and coins | Only at the moment you paste or drop it into a note. Only its length is measured; the text is never stored. Vault Pet never reads your clipboard at any other time |
| **Plugin data file** | Your cat, wallet, badges, hourly writing totals and your Home to-do list; with Plus, also the review schedule, the links that earned XP (by note path and title) and your cats | `.obsidian/plugins/vault-pet-plus/data.json`. The only other thing kept is a device name (next row) |
| **Backup of the data file** | To bring your cat back if `data.json` is ever damaged (a crash mid-save, a sync conflict) | Once a day, a copy is written next to it as `data.backup.json`. A damaged file is kept as `data.broken-<time>.json` rather than deleted. Before merging changes from another device, this device's copy is kept as `data.premerge.json` (at most every 10 minutes) |
| **A device name** | So two devices that sync the same vault merge their progress instead of overwriting each other | Made once and kept in Obsidian's local storage on this device, where it never syncs. It's a random string with nothing about you or the device in it |
| **Your browser (link only)** | The **Send feedback**, **Suggest a costume** and **Star on GitHub** buttons | Only when you press one of them. **Send feedback** opens this repository's issue page; **Suggest a costume** and **Star on GitHub** open the original Vault Pet's costume form and main page. Vault Pet itself still makes no network requests |

## FAQ

**I don't write much. I mostly use Obsidian for tasks and daily notes.** That works too. Every task you check off is 5 XP and 5 coins, new notes and links count, and you can set a small daily goal (or turn it off).

**Does the goal count words or characters?** Your choice. English starts with words, Korean and Chinese with characters. Words are counted like Obsidian does: Chinese and Japanese characters count one word each.

**Does the Home create notes?** No. The to-do list is stored in Vault Pet's own data file, and the note map, recent notes and orphan-note list only read your vault. Clicking a note opens one that already exists; a note that's gone is never re-created.

**I bought motions before 2.0. What happened to them?** Every motion is free now, so the ones you kept are simply yours. Motions that were retired in 2.0 (they didn't fit writing in Obsidian) were refunded at the price you paid, leftover treasures became coins, and costumes you crafted in the old workshop are still in your wardrobe (they're in the shop now too).

**Will old notes level up my cat?** No. Growth starts when you install. Adding to an old note later counts, but only the new part.

**Can I farm XP by pasting text?** No. Text you paste or drag into a note doesn't count. Each note also remembers its longest-ever length, even after you delete it, so retyping, restoring a note from the trash or a sync that re-creates files earns nothing. Notes moved in from a folder you left out start from their current size, and bulk changes are capped.

**Does it slow Obsidian down?** The cat lives in a lightweight transparent layer that ignores clicks except on the cat itself. Vault Pet reads your vault only when notes change; Plus also reads all notes every 10 minutes to count due cards and links to tidy.

**Can I use it on two devices?** Yes. If your vault syncs (Obsidian Sync, iCloud, …), Vault Pet merges what each device did instead of letting one overwrite the other: costumes, badges, coins, food and your writing history all carry over. With Plus, the cats you've tamed on each device are merged too. Where the cat sits, low-power mode, do-not-disturb and a running focus session stay per device. Keep every device on the same version of Vault Pet Plus.

**My cat disappeared or started over.** If the data file was damaged, Vault Pet restores your cat from the daily backup and tells you so. If that didn't happen, look in `.obsidian/plugins/vault-pet-plus/` for `data.backup.json` and please [open an issue](../../issues/new/choose).

**What happens after Lv.80?** Your level stays at 80, and every 2,000 XP after that becomes a star (plus 500 coins). Stars buy the endgame costumes and animated fur colors in the star shop.

**My cat talks too much.** Small talk waits for a pause in your writing and comes at most once an hour. If you close its chatter within two seconds three times in a row, it stays quiet for three hours. You can also turn small talk or all bubbles off in the settings.

---

## Other languages

### 中文

**Vault Pet Plus** 是 [Vault Pet](https://github.com/elliott-json-park/obsidian-vault-pet) 的個人分支，把每則筆記當成卡片盒裡的一張卡：重點不是背筆記，而是不斷找出卡片之間的連結。原版的功能全部保留，整個介面是繁體中文。

- **串連卡片**：在右側邊欄開一個面板，不擋編輯器。貓叼回一張舊卡，附上幾張可能相關的卡（互相提到、共同標籤、共同鄰居多的排前面，再加一張隨機抽的）。點標題就在編輯器打開，滑過會有預覽；推薦不合意可以「換一批」，或用標題搜尋任何一張卡。選一張、寫一句「為什麼相關」才能連。連結寫成 `- [[對方]]：理由`，預設兩張卡都寫；在外掛設定可以指定收在哪個標題下，或關掉寫到對方。「下次再看」明天再出現、不算拜訪；「不是卡片」讓日記、模板這類筆記不再出現。連完可按「寫成新卡片」，把理由變成同一個資料夾裡的新筆記，連回這兩張卡。
- **整理連結**：找出筆記裡以純文字出現的其他筆記標題，看過前後對照後，只改你按下的那幾處。
- **陌生的貓**：寫作習慣有時會引來一隻沒見過的貓。拿商店的食物靠近牠，再回答幾題，多半是「你用這個理由連到了哪一張卡」。收服的貓進**貓咪圖鑑**，隨時可以帶在身邊，各自成長、各自進化。
- **和原版不同的地方**：Plus 只在你按下按鈕時寫入或新建筆記，但複習排程和已給過經驗值的連結會以原始的筆記路徑和標題記下，而且每 10 分鐘讀一次所有筆記。詳見英文的 [Privacy](#privacy)。

語言：第一次啟動跟著 Obsidian 的介面語言；之後在 設定 → 社群外掛 → Vault Pet Plus → 語言，或在貓屋的「設定」頁切換（繁體中文／English／한국어／Русский）。

安裝：Plus 不在社群外掛清單裡，請看英文的 [Installation](#installation)。

### 한국어

**Vault Pet Plus** 는 [Vault Pet](https://github.com/elliott-json-park/obsidian-vault-pet) 의 개인 포크예요. 노트 하나하나를 메모 상자의 카드로 보고, 외우기보다 카드 사이의 연결을 계속 찾게 도와요. 원래 Vault Pet 의 기능은 모두 그대로예요.

- **카드 잇기**: 오른쪽 사이드바에 판이 열려서 편집기를 가리지 않아요. 고양이가 옛 카드 한 장과 이어질 만한 카드 몇 장을 가져와요 (서로 언급하거나 태그 · 이웃이 많이 겹치는 카드가 먼저, 우연히 뽑은 한 장도). 제목을 누르면 편집기에서 열리고, 올리면 미리보기가 떠요. 마음에 드는 카드가 없으면 '다른 카드 보기'를 누르거나 제목으로 아무 카드나 찾을 수 있어요. 하나를 고르고 왜 이어지는지 한 줄을 적어야 이어져요. 링크는 `- [[상대]]：이유` 꼴로, 기본으로 두 카드 모두에 써요. 플러그인 설정에서 어느 제목 아래에 쓸지 정하거나, 상대 카드에 쓰기를 끌 수 있어요. '다음에'는 내일 다시 나오고 본 것으로 치지 않아요. '카드 아님'은 일기 · 템플릿처럼 이을 일이 없는 노트를 다시 내지 않아요. 이은 뒤 '새 카드로 쓰기'를 누르면 이유가 같은 폴더의 새 노트가 되고, 두 카드로 링크해요.
- **링크 정리**: 다른 노트 제목이 그냥 글자로 적힌 곳을 찾아, 앞뒤를 보여 주고 누른 곳만 링크로 바꿔요.
- **낯선 고양이**: 글 쓰는 습관이 가끔 처음 보는 고양이를 불러와요. 상점 먹이를 주고 몇 문제에 답하면 돼요. 문제는 대개 '이 이유로 어느 카드와 이었나요?'예요. 데려온 고양이는 **고양이 도감**에 들어가고, 언제든 데리고 다닐 수 있어요. 고양이마다 따로 자라고 따로 진화해요.
- **원래 플러그인과 다른 점**: Plus 도 버튼을 눌렀을 때만 노트를 쓰거나 만들어요. 다만 복습 일정과 경험치를 준 링크는 노트 경로 · 제목 그대로 기록하고, 10분마다 모든 노트를 한 번 읽어요. 자세한 건 영어 [Privacy](#privacy) 를 보세요.

언어: 처음에는 옵시디언 언어를 따르고, 설정 → 커뮤니티 플러그인 → Vault Pet Plus → 언어, 또는 하우스 '설정'에서 바꿀 수 있어요 (한국어 / English / 繁體中文 / Русский).

설치: Plus 는 커뮤니티 플러그인 목록에 없어요. 영어 [Installation](#installation) 을 보세요.

---

Vault Pet Plus is a personal fork of [Vault Pet](https://github.com/elliott-json-park/obsidian-vault-pet), which is the Obsidian edition of the [Kit Commit](https://elliott-json-park.github.io/kitcommit-releases/) desktop pet. **An unofficial fan-made project**, not affiliated with, made by or endorsed by Anthropic or Obsidian.

MIT License · Pretendard font under the SIL Open Font License 1.1
