// All the words on the site. Edit here; the page builds itself from this list.
// shape: which form the character cloud takes (see shapes.js).
// bg, ink and accent come from each project's own theme, so keep them in step with it.
// Inside the cloud, dust (if given) replaces ink and glow replaces accent. dot is the mark in the plain list.
// try: the control under the cloud. kind = button | choice | text | date.
// Each choice is [value, label, explanation]; the explanation is optional and shows above the buttons.
// Refresh `commits` and `last` when you push a lot of new work.


export const PROJECTS = [
  {
    id: 'ocrflow', name: 'OCRFlow', shape: 'page', bg: '#07423b', ink: '#e9f5ef', accent: '#8ff0d8',
    title: 'It reads anything on your screen.',
    text: 'A photo of a page, a scanned PDF, a slide in a video call: OCRFlow turns the picture into text you can search, edit and copy. It is a real Mac app, and everything happens on your own computer, so private documents stay private.',
    facts: [
      ['5 releases', 'From 1.0 in April to 1.3 in November 2026, each one free to download.'],
      ['50 languages', 'One model reads English, Chinese, Japanese and dozens more. Others install in a click.'],
      ['Show it once', 'Turn one page yourself and OCRFlow repeats it, capturing a whole document for you.'],
    ],
    shot: ['shots/ocrflow.webp', 'OCRFlow window: a scanned report on the left, the recognized text and table on the right'], bare: true,
    links: [['Visit the website', 'https://yb311.github.io/OCRFlow/'], ['Watch the two-minute video', 'https://yb311.github.io/OCRFlow/media/tutorial-en.mp4'], ['Read the code', 'https://github.com/yb311/OCRFlow']],
    try: { kind: 'button', label: 'Scan it again' },
    made: 'Mac app', tech: 'Swift', commits: 85, start: 'Apr 2026', last: 'Nov 2026', code: 'https://github.com/yb311/OCRFlow',
  },
  {
    id: 'daily-brief', name: 'Daily Brief', shape: 'globe', bg: '#b3261e', ink: '#fff3ec', accent: '#ffd166',
    title: 'The day’s news, in two languages.',
    text: 'Every day this site gathers reports from news outlets around the world, groups the ones describing the same event, and has AI write a clear version in both English and Chinese. One tap switches between them, and you can listen instead of read.',
    facts: [
      ['2 sources, minimum', 'A story is published only when at least two independent outlets report it.'],
      ['Every 3 hours', 'Short updates go out around the clock, and each one links back to its source.'],
      ['186 commits', 'My busiest project, with more rounds of work saved to GitHub than any other on this page.'],
    ],
    shot: ['shots/daily-brief.webp', 'A Daily Brief article about the Last Supper, with an audio player and an outline'],
    links: [['Read today’s edition', 'https://daily-brief.app/en']],
    try: { kind: 'button', label: 'Translate the world' },
    made: 'Website', tech: 'TypeScript', commits: 186, start: 'Feb 2026', last: 'Dec 2026',
  },
  {
    id: 'personal-newsroom', name: 'Personal Newsroom', shape: 'storm', bg: '#4338b8', ink: '#dedcff', accent: '#ffffff',
    title: 'Say what you care about. Skip the rest.',
    text: 'News apps ask you to pick topics, and everyone who picks “Politics” gets the same feed. Here you write a sentence, the way you would say it to a friend. The app finds the stories that match it and tells you only what is new since yesterday.',
    facts: [
      ['Grew out of Daily Brief', 'Daily Brief writes one edition for everyone. This one writes an edition for you.'],
      ['Over 540 sources', 'A ready-made list of news feeds to choose from, and it works as a reader with no AI at all.'],
      ['Yours to keep', 'No account and no server. Your reading history lives on your own Mac, which needs an Apple chip.'],
    ],
    shot: ['shots/newsroom.webp', 'Personal Newsroom showing a daily brief'], note: 'Shown with sample stories.',
    links: [['Read the code', 'https://github.com/yb311/personal-newsroom'], ['Download for Mac', 'https://github.com/yb311/personal-newsroom/releases/latest']],
    try: { kind: 'text', label: 'Type what you care about', value: 'what changed today?' },
    made: 'Mac app', tech: 'TypeScript', commits: 72, start: 'Sep 2026', last: 'Dec 2026', code: 'https://github.com/yb311/personal-newsroom',
  },
  {
    id: 'unit-converter', name: 'Universal Converter', shape: 'surface', bg: '#f3efe9', ink: '#1a1a1f', accent: '#ae4e35', dust: '#9c3216', glow: '#1a1a1f', dot: '#c55a3e',
    title: 'Math that keeps the square root.',
    text: 'Most calculators turn √2 into 1.41421356. This one keeps the exact answer. Type an equation and it works out what kind of problem you wrote, from factoring to integrals, then solves it. It also converts more than 30 kinds of units.',
    facts: [
      ['Solves by itself', 'No menus to hunt through. It recognizes equations, systems, derivatives, limits and matrices.'],
      ['Inside your browser', 'The whole math engine runs on your device, with nothing to install.'],
      ['Honest answers', 'If it cannot finish a problem, it says so. It never reports that as “no solution.”'],
    ],
    shot: ['shots/unit-formula.webp', 'The calculator solving x² − 2x − 1 = 0 exactly, with 1 + √2 and 1 − √2 as the answers and the steps below'],
    links: [['Try the calculator', 'https://unit-converter-blond-sigma.vercel.app/formula'], ['Convert units', 'https://unit-converter-blond-sigma.vercel.app']],
    try: { kind: 'choice', label: 'Change the function', options: [['ripple', 'Ripple'], ['waves', 'Waves'], ['saddle', 'Saddle'], ['bell', 'Bell curve']] },
    made: 'Website', tech: 'JavaScript', commits: 25, start: 'Dec 2025', last: 'Dec 2026',
  },
  {
    id: 'time-elapsed', name: 'Time Elapsed', shape: 'clock', bg: '#c8ff2e', ink: '#0b0c0d', accent: '#5636e0', glow: '#2600c4',
    title: 'How long has it been?',
    text: 'Pick a moment and watch the time since then add up, second by second. Pick one in the future and it counts down instead. It does one job.',
    facts: [
      ['Counting now', 'The clock on this page started on December 14, 2025, the day I put the oldest of these projects on GitHub.'],
      ['Forward or back', 'It works out whether your date is past or future on its own.'],
      ['Clock changes included', 'A week is still a week, even when daylight saving time takes an hour out of it.'],
    ],
    shot: ['shots/time-elapsed.webp', 'Time Elapsed counting 367 days in very large numbers'],
    links: [['Start a clock', 'https://time-elapsed.vercel.app']],
    try: { kind: 'date', label: 'Count from your own date', value: '2025-12-14' },
    made: 'Website', tech: 'TypeScript', commits: 9, start: 'Feb 2026', last: 'Dec 2026',
  },
  {
    id: 'chart-ai', name: 'ChartAI', shape: 'chart', bg: '#a34a07', ink: '#fef3e2', accent: '#ffe0a3', dust: '#0f172a', glow: '#ffffff',
    title: 'Describe a chart and get one.',
    text: 'Paste some numbers or drop in a spreadsheet, then say what you want to see in plain words. ChartAI uses Google’s Gemini model to draw it, whether that means a bar chart, a map, a flowchart or a timeline. Then you can keep talking to it until it looks right.',
    facts: [
      ['More than bar charts', 'It also draws maps, flowcharts, timelines like this one, and tables you can sort.'],
      ['It checks its own work', 'Each chart is drawn out of sight first. If it breaks, the AI gets the error and up to two tries to fix it.'],
      ['Bring your own key', 'To make charts you need a Gemini key, which you can get from Google.'],
    ],
    shot: ['shots/chart-ai.webp', 'ChartAI with a short conversation on the left and a timeline of the eight projects on the right'], note: 'The real app, shown with an example request and answer.',
    links: [['Open ChartAI', 'https://chart-ai-seven.vercel.app']],
    try: { kind: 'choice', label: 'Redraw it', options: [
      ['bars', 'Bars', 'How many times I saved work to GitHub, project by project. The white bar is Daily Brief, with 186.'],
      ['line', 'Line', 'How many times I saved work to GitHub, from Daily Brief, with 186, down to Time Elapsed, with 9.'],
      ['donut', 'Donut', 'How I split my saved work on GitHub across eight projects. The white slice is Daily Brief, with 186.'],
    ] },
    made: 'Website', tech: 'TypeScript', commits: 11, start: 'Mar 2026', last: 'Dec 2026',
  },
  {
    id: 'omnivideo', name: 'OmniVideo AI', shape: 'sound', bg: '#1a5fcb', ink: '#e6f0ff', accent: '#c8ff4d',
    title: 'Ask a recording a question.',
    text: 'Upload a lecture or a meeting. OmniVideo writes out what was said and who said it, sums it up, and then answers questions about it, so you do not have to scrub through an hour of video to find one sentence.',
    facts: [
      ['Who said what', 'The transcript separates the speakers.'],
      ['No made-up words', 'The AI is told to mark unclear speech as [inaudible] instead of guessing.'],
      ['Keys stay locked', 'Your AI key is encrypted and never sent back to the page.'],
    ],
    shot: ['shots/omnivideo.webp', 'OmniVideo with a video lesson, its summary, and a question answered in the side panel'], note: 'The real app, shown with a sample lesson and example answers.',
    links: [],
    try: { kind: 'button', label: 'Play a sound' },
    made: 'Web app', tech: 'TypeScript', commits: 25, start: 'Dec 2025', last: 'Dec 2026',
  },
  {
    id: 'lumiere', name: 'Lumiere Tour Guide', shape: 'landmark', bg: '#2a1352', ink: '#ffdf9e', accent: '#ff6f91',
    title: 'Point your camera. Hear the story.',
    text: 'Take a photo of a landmark and Lumiere names it, looks up its history, and reads you a short, lively tour out loud. It speaks six languages. It is the oldest project on this page.',
    facts: [
      ['Under 80 words', 'Each tour is kept short enough to hear while you are still looking at the building.'],
      ['6 languages', 'English, Chinese, Spanish, Japanese, French and German.'],
    ],
    shot: ['shots/lumiere.webp', 'Lumiere telling the story of the Eiffel Tower over a photo of it at dusk'], note: 'Sample photo from Wikimedia Commons (CC0).',
    links: [],
    try: { kind: 'choice', label: 'Travel somewhere', options: [['eiffel', 'Eiffel Tower'], ['pyramid', 'Great Pyramid'], ['pagoda', 'Pagoda']] },
    made: 'Web app', tech: 'TypeScript', commits: 12, start: 'Dec 2025', last: 'Dec 2026',
  },
];
