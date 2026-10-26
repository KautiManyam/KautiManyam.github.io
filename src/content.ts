export type Link = { label: string; href: string };
export type Project = {
  id: string; title: string; eyebrow: string; summary: string; metric: string; metricLabel: string;
  stack: string[]; bullets: string[]; caveat?: string; role?: string; links: Link[]; image: string;
};
export type Experience = { title: string; organization: string; date: string; location: string; bullets: string[] };
export type Skill = { name: string; use: string };
export const content = {
  seo: { title: 'Kauti’s World | Kautilya Manyam', description: 'Kautilya Manyam, Georgia Tech CS student building fast, reliable systems and machine learning. Explore research, projects, and Summer 2027 internship interests.', origin: 'https://kautimanyam.github.io', shareDescription: 'Fast systems. Thoughtful machine learning. A little world of things I’ve built.' },
  name: 'Kautilya Manyam', nickname: 'Kauti', brand: "Kauti’s World",
  pitch: 'Georgia Tech CS student building fast, reliable systems and machine learning that people actually use.',
  lookingFor: 'Summer 2027 internships in software engineering, machine learning, and data.',
  email: 'kauti.maanyam@gmail.com',
  links: [
    { label: 'Resume PDF', href: './resume.pdf' },
    { label: 'GitHub', href: 'https://github.com/KautiManyam' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kauti-manyam-aaa747285/' },
    { label: 'Email', href: 'mailto:kauti.maanyam@gmail.com' },
  ] satisfies Link[],
  about: "I'm a computer science student at Georgia Tech (GPA 3.89, graduating May 2028) who likes problems where speed, correctness, and real people all matter. I do machine learning research that fed a public health decision for Santa Clara County, build low-latency systems in C++ and Python, and ship products to real students. My favorite recent build is Roots, a live translator that helps people talk with family in their own language.",
  education: { school: 'Georgia Institute of Technology', degree: 'B.S. Computer Science', gpa: '3.89', graduation: 'Expected May 2028', location: 'Atlanta, GA', citizenship: 'US citizen', coursework: ['Data Structures & Algorithms', 'Algorithms & Design', 'Computer Organization', 'Intro to AI'] },
  stats: [
    { value: '325,000+', label: 'leakage-safe forecasts', short: 'forecasts', target: 'research' },
    { value: '185K+', label: 'orders per second', short: 'orders/sec', target: 'engine' },
    { value: '99.1%', label: 'repeat-query latency cut', short: 'latency cut', target: 'data' },
    { value: '200+', label: 'students using my work', short: 'students', target: 'campus' },
  ],
  biomes: [
    { id: 'home', label: 'Home', name: 'Spawn meadow', title: 'A little world of things I build.', icon: 'home' },
    { id: 'research', label: 'Research', name: 'Research lab', title: 'Better signals. Real decisions.', icon: 'flask' },
    { id: 'roots', label: 'Roots', name: 'Roots village', title: 'A little closer to home.', icon: 'sprout' },
    { id: 'engine', label: 'Engine', name: 'Engine hall', title: 'Every microsecond matters.', icon: 'cpu' },
    { id: 'data', label: 'Data', name: 'Frozen vault', title: 'Ask freely. Query safely.', icon: 'database' },
    { id: 'racing', label: 'Racing', name: 'Race track', title: 'Code that meets the road.', icon: 'flag' },
    { id: 'campus', label: 'Campus', name: 'Campus quarter', title: 'Built with people.', icon: 'school' },
    { id: 'skills', label: 'Skills', name: 'Crafting table', title: 'Tools of the trade.', icon: 'wrench' },
    { id: 'contact', label: 'Contact', name: 'The next chapter', title: 'Let’s build something good.', icon: 'mail' },
  ],
  research: {
    title: 'Machine Learning Researcher', organization: 'Georgia Tech · Dr. Shihao Yang', date: 'Jan 2026 to present', location: 'Atlanta',
    bullets: [
      "Generated 325,000+ leakage-safe forecasts for Children's Healthcare of Atlanta by building checkpointed Python pipelines that benchmark 125 models across patient arrivals, hospitalizations, and PICU arrivals.",
      'Strengthened forecast reproducibility and auditability by building an interactive Python dashboard for hospital-demand model comparisons and identifying 65 duplicate method aliases in the benchmark.',
      "Cut dengue nowcasting RMSE up to 92% versus a seasonal baseline at 95% interval coverage using WHO, Google Trends, and Wikipedia data, informing Santa Clara County's use of Wikipedia pageview signals.",
    ],
    note: 'Dengue nowcasting was co-developed with the research team.',
    link: { label: 'Explore the research', href: 'https://github.com/KautiManyam/Dengue-Fever-Nowcasting-for-India' },
  },
  experience: [
    { title: 'Software Engineering Intern', organization: 'LearnerSnapshot (Nation Builders Inc.)', date: 'Jun 2025 to Jan 2026', location: 'Remote', bullets: [
      'Refactored 80% of a production React frontend into reusable dashboard, activity, and form components with shared state management, enabling interactive workflows for 200+ students across 3+ schools.',
      'Built reusable Chef API service modules with async data fetching, loading states, and error handling.',
      'Wrote automated tests for student workflows and shipped predictive-analytics features in Agile sprints.',
    ] },
    { title: 'Data Engineer & Analyst', organization: 'Georgia Tech Sports Valuation + Analytics VIP', date: 'Dec 2025 to present', location: 'Atlanta', bullets: [
      'Cut weekly data-processing time 80% by building automated Python ETL pipelines that score 700+ NFL players per slate, delivering reproducible, consistent player-level inputs for weekly risk-return analysis.',
      'Improved volatility signal detection 30% across 150,000+ NFL observations by replacing a standard-deviation risk metric with a more responsive EWMA-weighted score after adversarial tests exposed its failures.',
    ] },
  ] satisfies Experience[],
  projects: [
    { id: 'roots', title: 'Roots', eyebrow: 'Real-Time AI Translator & Teacher', summary: 'Helping families talk across languages, and need a translator a little less with every call.', metric: '~0.5s', metricLabel: 'post-sentence latency', stack: ['Python', 'WebSockets', 'PyTorch', 'IndicTrans2', 'ElevenLabs', 'Laya'], bullets: [
      'Built at HackGT 13 with a team of 4. Translates Telugu to English live on video calls and teaches the learner as they go. Known words stay in Telugu.',
      'A Python WebSocket streaming backend chains Meta Muse speech recognition, IndicTrans2 translation, and ElevenLabs voice synthesis, integrating 7 AI models through concurrent PyTorch/MPS inference and cloud APIs.',
      'Local Laya intent routing hit 97% accuracy in 44ms on project tests, about 18x faster than a cloud LLM call.',
    ], caveat: 'Latency measured on an M4 Mac, excluding the speech service’s own ~0.7s endpointing delay. Intent results are from 64/66 labeled lines. Real WhatsApp call and live two-way verification remain pending.', role: 'I built the backend pipeline, concurrency, and test harness, and helped refactor the mobile app.', links: [{ label: 'View source', href: 'https://github.com/KautiManyam/hackgt-13' }, { label: 'Devpost story', href: 'https://devpost.com/software/weave-09gud3' }], image: 'roots' },
    { id: 'engine', title: 'Price-Time Priority Matching Engine', eyebrow: 'Low-latency systems', summary: 'A multithreaded C++ engine built around speed, fairness, and correctness.', metric: '185K+', metricLabel: 'orders/sec at 8.3 microseconds p99 latency', stack: ['C++', 'TCP', 'Docker', 'CMake', 'ThreadSanitizer'], bullets: [
      'Sustained 185K+ orders/sec at 8.3 microseconds p99 latency with a multithreaded C++ engine and a lock-free SPSC ring buffer that separates TCP ingestion from order execution.',
      'Enforced price-time priority (FIFO levels, partial fills), validated by 40+ tests and ThreadSanitizer.',
    ], links: [{ label: 'View source', href: 'TODO' }], image: 'engine' },
    { id: 'data', title: 'Snowflake Enterprise Data Access Platform', eyebrow: 'Governed natural-language analytics', summary: 'From a plain-English question to validated SQL, with authorization built in.', metric: '99.1%', metricLabel: 'repeat-query latency cut', stack: ['Python', 'FastAPI', 'Snowflake', 'Redis', 'OpenAI', 'LangGraph'], bullets: [
      'FastAPI/LangGraph APIs translate natural language into validated SQL over 170M+ Snowflake records (95% accuracy on 20 tests), with PostgreSQL for user and query metadata.',
      'Cut repeat-query latency 99.1% (2,257ms to 19.9ms) with Redis caching.',
      'Fixed a SQL authorization flaw and blocked 12 simulated unauthorized requests in GitHub Actions security tests.',
    ], caveat: 'Evaluated on 20 hand-verified targeted questions. The public dataset’s 170M+ records are almost entirely in US_ADDRESSES. Large-table queries require filters.', links: [{ label: 'View source', href: 'https://github.com/KautiManyam/snowflake-llm-analytics-d110be' }], image: 'data' },
    { id: 'racing', title: 'HyTech Racing', eyebrow: 'Formula SAE · Software team', summary: 'Reliable sensor data for Georgia Tech’s electric/driverless race car.', metric: 'C++', metricLabel: 'from GPIO pulses to live telemetry', stack: ['C++', 'Linux', 'Raspberry Pi', 'Protocol Buffers'], bullets: [
      'Built a multithreaded C++ GPIO sensor driver using mutexes and condition variables for nonblocking flowmeter sampling on Georgia Tech’s Formula SAE electric/driverless race car.',
      'Integrated Protocol Buffers, Foxglove telemetry, and MCAP logs for live monitoring and replay, with Linux services built using CMake, Docker, and systemd with graceful signal handling.',
    ], links: [{ label: 'View source', href: 'TODO' }], image: 'racing' },
  ] satisfies Project[],
  campus: [
    { title: 'Delta Theta Tau', subtitle: 'Founding member & Tech Chair', body: 'Helping start an engineering fraternity at Georgia Tech. I build the website, set up email, and handle the group’s technology operations. We are not yet a Theta Tau candidate chapter.' },
    { title: 'Johns Creek High School', subtitle: 'Varsity tennis captain · State champion', body: 'A starter on the junior-year state championship tennis team, the school’s sixth consecutive title. As a senior, our team won the region and reached the state semifinals.' },
    { title: 'Beyond the keyboard', subtitle: 'Curiosity doesn’t clock out', body: 'HyTech Racing, HackGT 13, Big Data Big Impact, and GT China Study Abroad. Off-screen, I’m also into fragrances and exploring niche interests.' },
  ],
  skills: [
    { group: 'Languages', items: [
      { name: 'Python', use: 'Forecasting pipelines, Roots streaming, and data APIs.' }, { name: 'Java', use: 'Computer science coursework.' }, { name: 'C++', use: 'Matching engine and a multithreaded GPIO sensor driver.' }, { name: 'C', use: 'Computer organization and systems coursework.' }, { name: 'SQL', use: 'Validated Snowflake analytics and query metadata.' }, { name: 'TypeScript', use: 'React applications and this portfolio.' }, { name: 'JavaScript', use: 'Frontend product development.' }, { name: 'HTML/CSS', use: 'Accessible web interfaces.' },
    ] },
    { group: 'AI & ML', items: [
      { name: 'PyTorch', use: 'Concurrent local inference in Roots.' }, { name: 'scikit-learn', use: 'Machine learning and forecasting workflows.' }, { name: 'LangGraph', use: 'SQL generation, validation, and summarization.' }, { name: 'OpenAI API', use: 'Natural-language data access.' }, { name: 'IndicTrans2', use: 'Telugu to English translation in Roots.' }, { name: 'Laya', use: 'Local intent routing and project evaluations.' }, { name: 'Hugging Face', use: 'Local model workflows for Roots.' }, { name: 'ElevenLabs', use: 'Voice synthesis in Roots.' },
    ] },
    { group: 'Backend & Data', items: [
      { name: 'React', use: 'Reusable production UI for 200+ students.' }, { name: 'FastAPI', use: 'Data analytics APIs.' }, { name: 'Snowflake', use: 'Governed queries over a public dataset.' }, { name: 'PostgreSQL', use: 'User and query metadata.' }, { name: 'Redis', use: 'Authorized repeat-query caching.' }, { name: 'REST APIs', use: 'Data services and frontend integrations.' }, { name: 'WebSockets', use: 'Streaming translation in Roots.' }, { name: 'Kafka', use: 'Matching-engine project tooling.' },
    ] },
    { group: 'Systems & Tools', items: [
      { name: 'Git', use: 'Version control across projects.' }, { name: 'GitHub Actions', use: 'Security regression checks.' }, { name: 'Linux', use: 'Raspberry Pi services.' }, { name: 'Docker', use: 'Reproducible application environments.' }, { name: 'CMake', use: 'C++ builds for systems projects.' }, { name: 'Protocol Buffers', use: 'Race-car telemetry serialization.' }, { name: 'ThreadSanitizer', use: 'Concurrency validation for the matching engine.' }, { name: 'CI/CD', use: 'Automated evaluation and security tests.' },
    ] },
  ] satisfies { group: string; items: Skill[] }[],
  ui: {
    greeting: 'Hello, world. I’m Kauti.', avatarGreeting: 'HEY, I’M KAUTI', shortSchool: 'Georgia Tech ’28',
    availability: 'Open to Summer 2027 internships', worldLabel: 'A portfolio, with a little room to explore.',
    scroll: 'Scroll to explore, or press S to skip to the classic view.',
    explore: 'Explore my work', classic: 'Classic view', world: 'World view',
    researchMetric: '325,000+', researchMetricLabel: 'leakage-safe forecasts',
    researchSecondary: 'RMSE down up to 92%', researchBaseline: 'versus a seasonal baseline · 95% interval coverage',
    campusAbout: 'A bit about me', experience: 'Experience beyond the lab', education: 'Still learning. Always building.',
    skillsIntro: 'An inventory earned by building. Select a tool to see where I’ve used it.',
    contactIntro: 'Have an interesting problem, an internship opportunity, or a favorite fragrance? I’d love to hear from you.',
    copy: 'Copy email', copied: 'Email copied to clipboard.', copyFailed: 'Copy unavailable. You can select the email address below.',
    footer: 'Built with curiosity. Every block, an original.',
    commandTitle: 'Where would you like to go?', commandPlaceholder: 'Type a command, like /tp projects',
    commandEmpty: 'No matching commands. Try /tp contact or /classic.',
    loading: ['Preparing the meadow…', '325,000+ forecasts. One curious builder.', 'Roots started with wanting to talk to family.'],
    sceneLabels: { forecast: '325,000+ forecasts', rmse: 'RMSE down up to 92%', timer: '~0.5s', engine: '185K+ orders/sec', latency: '8.3 microseconds p99', cache: '99.1% repeat-query latency cut', query: 'Question → validated SQL', telemetry: 'Live telemetry', portal: 'Say hello', craft: 'Build something', grandma: 'Grandparent', learner: 'Learner', telugu: 'అమ్మ, ఎలా ఉన్నావు?', english: 'Amma, how are you?' },
    banners: ['Delta Theta Tau', 'HyTech Racing', 'HackGT 13', 'Big Data Big Impact', 'GT China Study Abroad'],
    translationSteps: ['అమ్మ, ఎలా ఉన్నావు?', 'అమ్మ, how ఉన్నావు?', 'అమ్మ, how are you?'],
  },
} as const;

export const visibleLinks = (links: readonly Link[]) => links.filter(link => link.href && link.href !== 'TODO');
