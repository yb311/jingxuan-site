// Every stop in the city. Edit text here; the 3D scene reads this list.
// block: [x, z] grid block (0–13) where the landmark stands.
// shape: icon floating above the tower. demo: interactive widget mounted in the panel.

export const STOPS = [
  {
    id: 'home', label: 'Start', block: [6, 6], color: '#39ff9c', height: 16, shape: 'diamond',
    kicker: 'Hi, I’m',
    title: 'Jingxuan Zhou',
    demo: 'terminal',
    html: `
      <p class="lead">Student developer · Class of 2027 · Johns Creek, GA · future CS major.</p>
      <p>I build small tools for real problems. The first one was for my mom. About <b>36,000</b> people have used it since.</p>
      <div class="stats">
        <div><b data-count="36000">36,000</b>+<span>people used my chat-to-PDF tool</span></div>
        <div><b data-count="100000">100,000</b>+<span>PDF pages generated</span></div>
        <div><b data-count="1000">1,000</b>+<span>daily views on daily-brief.app</span></div>
        <div><b class="gold">GOLD</b><span>USACO, 10th grade</span></div>
      </div>
      <div class="callout">
        <b>This city is the demo.</b> Click any glowing building and my car plans a route with
        <b>A*</b>. Roads close at random on the way, and it has to re-plan and detour.
      </div>`,
  },
  {
    id: 'chatpdf', label: 'Chat-to-PDF', block: [2, 2], color: '#5ab8ff', height: 20, shape: 'stack',
    kicker: 'Co-founder & algorithm developer · Gr. 10',
    title: 'Chat-to-PDF',
    demo: 'chatpdf',
    html: `
      <p class="lead">My mom had printed long chat histories for a meeting with a lawyer. Each one ran down the page as a skinny strip, and she could barely read the dates.</p>
      <p>So I wrote a program that cuts the screenshot at the gaps between chat bubbles and lays the pieces out in columns, so the text can be much bigger. The pieces <b>overlap slightly</b>, so a line cut off at the bottom of one column is still whole at the top of the next.</p>
      <p>I released it as a WeChat Mini Program: <b>36,000+ users</b>, <b>100,000+ pages</b>. Then I designed an <b>iOS companion app</b> with a teacher, now submitted for App Store review.</p>
      <h4>Try the algorithm ↓</h4>`,
    photo: ['images/chat-to-pdf.jpg', 'A printed chat page laid out in columns'],
  },
  {
    id: 'dailybrief', label: 'daily-brief.app', block: [10, 3], color: '#ff5ca8', height: 26, shape: 'ring',
    kicker: 'Founder & sole developer · Gr. 11–12',
    title: 'daily-brief.app',
    demo: 'dailybrief',
    html: `
      <p class="lead">A bilingual news site I built on my own. <a href="https://daily-brief.app" target="_blank" rel="noopener">Open it ↗</a></p>
      <ul>
        <li>Merges reports from CNN, BBC and other outlets, and keeps only stories <b>covered by 2+ outlets</b> to cut repetition and bias.</li>
        <li>One tap switches between <b>English and 中文</b>, with text-to-speech in both languages for listening while driving or doing chores.</li>
        <li>Auto-updating “past 3 hours” briefings, added from reader feedback.</li>
        <li>Cut server cost from <b>$200 to $120 a month</b> by comparing API providers and reworking the pipeline.</li>
      </ul>
      <p class="chips"><span>50+ subscribers</span><span>1,000+ daily views</span></p>
      <h4>Try it: switch the language, press ▶</h4>`,
  },
  {
    id: 'usaco', label: 'USACO Gold', block: [11, 10], color: '#ffcc4d', height: 22, shape: 'trophy',
    kicker: 'Competitive programming · Gr. 9–10',
    title: 'USACO → Gold',
    demo: 'astar',
    html: `
      <p class="lead">Two years of algorithms practice, about 3 hours a week. I reached the Gold Division in 10th grade.</p>
      <p>When I got stuck, piling on more code never helped. Going back and finding a different way through did. That's what the car in this city does too.</p>
      <h4>What you're watching</h4>
      <p>The streets form a graph. A* searches it with a Manhattan-distance heuristic. When a road closes, that edge is removed and A* re-plans from the next intersection. The blue pillars are the intersections it explored.</p>`,
  },
  {
    id: 'robotics', label: 'VEX IQ Robotics', block: [3, 10], color: '#a07bff', height: 18, shape: 'knot',
    kicker: 'Robotics · age 10 → Gr. 11',
    title: 'VEX IQ Robotics',
    html: `
      <p class="lead">I spent weeks building VEX IQ robots and wrote the code that made them move.</p>
      <p>Getting one to balance kept sending me back for another piece. Then I took a cluttered robot apart and rebuilt it with fewer pieces, and it stood steadier.</p>
      <p class="chips"><span>China Excellence Award</span><span>Asia-Pacific Excellence</span><span>Teamwork 3rd</span></p>`,
    photo: ['images/robotics.jpg', 'VEX IQ robot'],
  },
  {
    id: 'teaching', label: 'Teaching & Service', block: [7, 12], color: '#4dffe1', height: 14, shape: 'cone',
    kicker: 'Volunteer · Gr. 9–10',
    title: 'Teaching & Service',
    html: `
      <p class="lead">Volunteer teaching assistant for Chinese lessons in Maryland's <b>STARTALK</b> program and at two Atlanta community schools.</p>
      <p>Also assistant organizer for the <b>Children's Entrepreneur Market</b>: financial-literacy classes and a youth market at City Hall.</p>
      <p class="chips"><span>President's Volunteer Service Award · Gold</span></p>`,
    photo: ['images/teaching.jpg', 'Helping in a Chinese class'],
  },
  {
    id: 'media', label: 'Media Studio', block: [1, 7], color: '#ff8a3d', height: 15, shape: 'ico',
    kicker: 'Video editor & creator · Gr. 9–12',
    title: 'Media Studio',
    html: `
      <p class="lead">I've made digital media since elementary school, and that work led me to computer science.</p>
      <p>I edit videos for two family-run WeChat accounts, <b>Mom in America</b> and <b>5G News</b>, covering world history, life in the U.S., and tech reviews.</p>`,
    photo: ['images/video.jpg', 'Video editing setup'],
  },
  {
    id: 'honors', label: 'Honors', block: [12, 6], color: '#ffe08a', height: 30, shape: 'column',
    kicker: 'On paper',
    title: 'Honors & Academics',
    html: `
      <ul class="honors">
        <li>USACO Gold Division <em>National · Gr. 10</em></li>
        <li>President's Volunteer Service Award, Gold <em>National · Gr. 10</em></li>
        <li>AP Scholar Award <em>National · Gr. 11</em></li>
        <li>U.S. Senator's Citation of Recognition <em>State · Gr. 9</em></li>
      </ul>
      <div class="aps"><div><b>5</b>AP CS Principles</div><div><b>5</b>AP Precalculus</div><div><b>5</b>AP Chinese</div><div><b>…</b>Calc BC · CS A</div></div>
      <p class="muted">Northview High School · weighted GPA 96.87/100 · Mandarin (native) &amp; English</p>`,
  },
  {
    id: 'contact', label: 'Contact', block: [6, 1], color: '#39ff9c', height: 12, shape: 'sphere',
    kicker: 'End of the road',
    title: 'Let’s build something.',
    html: `
      <p class="lead">In college I want to learn how people in other fields work, and build tools for the problems they run into.</p>
      <div class="links">
        <a class="btn primary" href="mailto:yb20090311@outlook.com">Email me</a>
        <a class="btn" href="https://github.com/yb311" target="_blank" rel="noopener">GitHub ↗</a>
        <a class="btn" href="https://daily-brief.app" target="_blank" rel="noopener">daily-brief.app ↗</a>
        <a class="btn" href="classic.html">Plain page version</a>
      </div>`,
  },
];
