export const meta = {
  name: 'coffee-start-judge',
  description: 'The coffee company\'s Let\'s get started page, judged by looking through one lens each: the owner\'s eyes, a newcomer\'s first morning, and craft at every size',
  phases: [
    { title: 'Judge', detail: 'one lens each, from pictures and by driving the page' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const C = `${S}/coffee`
const T = '/home/user/smaltfl-coffee/tools/three-jobs'

const SETTING = `You are one of three judges of ONE NEW PAGE of a product, for its owner. You judge alone, through one lens. A panel that likes everything is useless: be exact and hard, and say what you SEE, naming the picture.

THE OWNER. They own the product (smaltfl: data pipelines run in the browser), are a data engineer, look at it in the DARK scheme, in Edge on Windows where scrollbars take room, in a window of about 3440x1270, and on a laptop. Their standing steer: "its falling back to a lot of words lets try to get back to more images and visuals that dive into details and highlight areas you should think about not sentances you need to think through to get to the decision". Pictures first; a label is three words at most and a number; a screen's one sentence is its headline; one filled button a screen. A grey page is "very generic": they want "a really polished, well thought out modern app design".
What they asked for last night (whole, in C/rulings-0.md with what was decided: READ IT FIRST): a second company in the product's design prototype, started from NOTHING, so that tomorrow morning they and the designer add its first files and flows together and see how the tool feels to someone starting out: "a new section created and a nice lets get started page ... so that you and I can start adding the initial files and flows ... don't actually load anything up yet".
C is ${C}. The prototype is in ${T} (README.md, BUILD.md section 4 the fixed rules, KIT.md, COFFEE.md for the new company's state). The new company is Smalt Coffee & Tea; its page is app/coffee/index.html; it opens on the company's first morning with eight files waiting in a folder and nothing taken in. The other company, Larkspur estate (app/index.html), is the product as designed so far: open ${S}/r5/meet5/x-paused-3440x1270.png and ${S}/r5/meet4/c-quiet-1920x1080.png to see what the new page must belong beside.

THE PICTURES (PNG; open them with the Read tool), in ${C}/look1/ , taken with scrollbars that take room: dark-3440x1270.png (the owner's window), dark-1920x1080.png, dark-1410x990.png, dark-1366x768.png, dark-390x844.png (a phone), light-3440x1270.png, light-1410x990.png; cut-folder.png and cut-file.png (the two halves at twice the density: open these for anything small); act-other-tile.png (after a press on another file's tile), act-europe.png (the European tills' file opened: semicolons, decimal commas), act-taken.png (after "Take it in"), act-next1.png, act-next7.png, act-next7-3440.png and act-next13-1410.png (after Next was pressed once, seven and thirteen times: the folder over days); empty-pipeline.png, empty-model.png, empty-outputs.png, empty-access.png, empty-audit.png, empty-status.png, empty-new.png (the other views); menu.png (the menu that lists both companies).
You may drive the page yourself, and should for what a still picture cannot show: write a small Playwright script in ${C}/judge/LENS/ (require('playwright') works from any folder; chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }) gives scrollbars that take room; ${C}/build/tools/shots.cjs shows how the page is served and opened: copy what you need), save pictures there and open them. Write only inside ${C}/judge/LENS/. Change no file of the repository. The page is given no knowledge of what is odd in the data (that is deliberate): do not ask it to say what is planted.`

const LENSES = {
  glance: `YOUR LENS: THE OWNER'S EYES (the hand test). At their own window first (3440x1270), then the laptop (1410x990 and 1366x768). Write what you understand in THREE SECONDS without reading; then cover every word and say what is still understood; then count the words you had to read to know (1) what this place is, (2) what has arrived, (3) what the open file is and whether it looks sound, (4) what to press. Name every sentence on the screen outside the headline. Does each picture itself point at what to think about (the odd dialect of the European file, the blanks, what names a row), or must it be read? Is the folder a picture of files arriving over days, or a table with small icons? Is the open file's shape something they would show another engineer, or a wall of small cards? Is it exciting to look at, or generic and grey? Does it feel like the same product as Larkspur's overview? Would THIS owner, tomorrow morning, say "nice, let's start"? Your score is "I got there by looking, and I want to press".`,
  newcomer: `YOUR LENS: THE NEWCOMER'S FIRST MORNING. You are a data engineer on your first day at Smalt Coffee & Tea; ten feeds will land in this folder every day and you must turn them into something the business can trust. Open the page as it is. In order: do you know what each of the eight files IS (whose it is, what a row is, how big, how it is written)? Can you tell which files will need care before they can be read (the semicolons and decimal commas, the byte-order mark, the NDJSON, the comma at each line's end) at a glance? Open three different files by their tiles (drive it): does the picture of each file tell you its shape truthfully: check five numbers on screen against the script's counts in app/coffee/files/<source>.js and against a count of your own from the first lines shown; say where a column's picture misleads or says nothing (a kind wrongly named, a bar with no scale, a number with no unit). Is "what names a row" clear and right? Press "Take it in" on two files: do you know what just happened, what did NOT happen (nothing is checked yet), and what comes next? Press Next a few times: do you see files arriving over days, what is new this morning, what is late? What is missing that you would need before trusting a file (and say whether it belongs on this first page or on a later one)? What here would annoy you on the tenth morning? Your score is "I know what I have and what to do first".`,
  craft: `YOUR LENS: THE CRAFT, AND WHETHER IT HOLDS. You are a senior product designer who checks before it ships. Judge the page as ONE designed thing beside Larkspur's overview: one vocabulary of marks, one rhythm of headings, gaps and edges, the type scale (12, 13, 15, 17, 20, 24, 32; the label face at 11), tokens only, a state never by colour alone, marks 3:1 and text 4.5:1 in dark and light, one filled button. Where does the eye land first, second, third at 3440x1270: is that the right order? Is any box mostly empty, any picture drawn small with room around it, anything cramped, clipped, cut with an ellipsis, overlapping, misaligned? Go through EVERY picture and drive what the set lacks: the keyboard (Tab to a tile, Enter, arrows across tiles if any, Tab to Take it in, Escape, the D or N keys if the frame uses them), the focus ring, a press on every kind of thing, resizing across 3440, 1920, 1410, 1366, 1024 and 390 and back with a file open, the phone (nothing scrolls sideways; the button reachable), light as well as dark, each of the four themes (add ?palette=verdigris, walnut or pewter to the address), reduced motion, a reload (it must start from nothing), the menu to Larkspur and back, each empty view (one picture and three words; a way back), Ctrl K. List every defect with its picture. Then the larger question: at the owner's window the folder on day one is mostly future days: is that the right use of half the window, and what would you do instead that still shows files arriving over days? Your score is "one designed thing that holds everywhere".`,
}

const SCHEMA = {
  type: 'object',
  properties: {
    read: { type: 'string', description: 'your read of the page through your lens, in a short paragraph' },
    score: { type: 'number', description: '0 to 10' },
    problems: { type: 'array', items: { type: 'object', properties: {
      what: { type: 'string' }, where: { type: 'string', description: 'the picture(s) and the part of the page' },
      fix: { type: 'string', description: 'what to do, checkable on a screenshot' },
      severity: { type: 'string', description: 'blocker (must not be shown to the owner), major, or minor' },
    }, required: ['what', 'where', 'fix', 'severity'] }, description: 'the worst first' },
    keep: { type: 'array', items: { type: 'string' } },
    morning: { type: 'string', description: 'is this the page to start the morning with: yes, after the blockers, or no; one or two sentences' },
  },
  required: ['read', 'score', 'problems', 'keep', 'morning'],
}

const lenses = (args && args.lenses) || Object.keys(LENSES)
phase('Judge')
const out = await parallel(lenses.map((l) => () => agent(SETTING.split('LENS').join(l) + '\n\n' + LENSES[l], { label: 'coffee-judge:' + l, phase: 'Judge', schema: SCHEMA }).then((r) => ({ lens: l, result: r }))))
return out.filter(Boolean)
