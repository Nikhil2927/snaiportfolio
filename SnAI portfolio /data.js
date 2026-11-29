// Single source of truth for C Nikhil Reddy's portfolio content.
// Used by both the Sky Shrine modals and the Full Portfolio Reader View.

window.PORTFOLIO_DATA = {
  profile: {
    name: "C Nikhil Reddy",
    shortName: "Nikhil",
    studentId: "E26B07F0880",
    batch: "Ramanujan",
    lab: "Infinity",
    role: "B.Tech CSE & AI Student · Developer · Athlete",
    college: "Newton School of Technology, ADYPU Pune",
    phone: "9908583880",
    instagramHandle: "@nikhil_nickel_",
    instagramUrl: "https://www.instagram.com/nikhil_nickel_/",
    githubHandle: "Nikhil2927",
    githubUrl: "https://github.com/Nikhil2927",
    eduEmail: "e26b07f0880@adypu.edu.in",
    personalEmail: "nikhilreddychirra200808@gmail.com",
    trackerUrl: "https://s-ai-projects.github.io/sai-project-tracker/",
    avatar: "profile.jpg"
  },

  pullRequests: [
    {
      number: 101,
      taskId: "R01-T021",
      title: "Make the lucky draw fair and reproducible",
      summary:
        "Verified shuf fairness across 10,000 trials, added reproducible --random-source testing via draw.sh, and handled empty inputs, duplicates, and whitespace names with Bats tests.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/101",
      state: "Open"
    },
    {
      number: 102,
      taskId: "R01-T022",
      title: "Does grep -d skip work everywhere? Add portable find equivalent",
      summary:
        "Contrasted GNU grep vs BusyBox grep portability for -d skip and implemented a portable POSIX find alternative verified across environments.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/102",
      state: "Open"
    },
    {
      number: 103,
      taskId: "R01-T023",
      title: "Rebuild lspci -n from /sys and document pci.ids mapping",
      summary:
        "Traced lspci to kernel sysfs (/sys/bus/pci/devices) and pci.ids, built pci_from_sys.sh to parse numeric slot vendor:device entries, and documented lspci -nn.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/103",
      state: "Open"
    },
    {
      number: 104,
      taskId: "R01-T024",
      title: "Handle download failures with wget -O, add safe fetch and curl alternative",
      summary:
        "Documented wget -O 0-byte truncation on HTTP errors with exit codes, added atomic temporary-file downloads in fetch.sh, and added a safe curl -fsSL -o recipe.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/104",
      state: "Open"
    },
    {
      number: 105,
      taskId: "R01-T025",
      title: "Fix pass variables to awk recipe with single quotes and equality comparison",
      summary:
        "Fixed shell variable expansion caused by double quotes around an awk script and corrected assignment (=) to equality comparison (==).",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/105",
      state: "Open"
    },
    {
      number: 106,
      taskId: "R01-T026",
      title: "Teach greedy matching with .*, add quiz and non-greedy regex alternative",
      summary:
        "Explained how greedy .* over-matches across tokens in sed, created a 6-exercise interactive quiz with reference answers, and added a safe non-greedy alternative.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/106",
      state: "Open"
    },
    {
      number: 107,
      taskId: "R01-T027",
      title: "Explore Readline case commands, custom keybindings, and vi mode",
      summary:
        "Documented Readline upcase-word, downcase-word, and capitalize-word behavior under Emacs and vi modes with a custom inputrc demo and keybinding tip.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/107",
      state: "Open"
    },
    {
      number: 108,
      taskId: "R01-T028",
      title: "Document who options, utmp data source, and boot time comparison",
      summary:
        "Explained who flags (-b, -q, -u, -H, -a), /var/run/utmp accounting in containers, and compared who -b against uptime -s.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/108",
      state: "Open"
    },
    {
      number: 109,
      taskId: "R01-T029",
      title: "Test what 'Count all files' really counts, rename heading and add find counter",
      summary:
        "Proved ls | xargs -n1 wc -l counts lines and breaks on spaces/directories; renamed the heading and added a safe find . -maxdepth 1 -type f | wc -l counter with Bats tests.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/109",
      state: "Open"
    },
    {
      number: 110,
      taskId: "R01-T030",
      title: "Compare users with who and loginctl, add normalise script, benchmark, and unique users recipe",
      summary:
        "Analyzed duplicate session names in users, built normalise.sh across users/who/loginctl, benchmarked 200 runs with hyperfine, and updated README with who | awk | sort -u.",
      url: "https://github.com/S-AI-Projects/Bash-Oneliner/pull/110",
      state: "Open"
    }
  ],

  projects: [
    {
      title: "LLM Pipeline Explorer",
      badge: "AI / 3D Math Visualizer",
      liveUrl: "https://llm-peach.vercel.app",
      repoUrl: "https://github.com/Nikhil2927/LLM-",
      description:
        "Interactive browser-native educational app showing how text becomes WordPiece-inspired subword tokens, 32D vector embeddings, mean-pooled sentence vectors, cosine similarity scores, and 3D PCA coordinates.",
      tags: ["HTML5 / CSS3", "Vanilla JS", "Three.js", "KaTeX", "PCA & Embeddings"]
    },
    {
      title: "Perplexity Explorer",
      badge: "In-Browser Language Model",
      liveUrl: "https://perplexity-explorer-olive.vercel.app",
      repoUrl: "https://github.com/Nikhil2927/Perplexity-Explorer",
      description:
        "Token-by-token perplexity explorer powered in-browser by Xenova/distilgpt2. Inspects next-token probability bars, negative log-likelihoods, cross-entropy loss, and lets users test probabilities by hand.",
      tags: ["Xenova/distilgpt2", "JavaScript", "Probability Visualizer", "Interactive UI"]
    },
    {
      title: "Mini Google 1998 (16-Bit Bleach Edition)",
      badge: "Search Engine & PageRank Lab",
      liveUrl: "https://mini-google1-ochre.vercel.app/",
      repoUrl: "https://github.com/Nikhil2927/MINI-GOOGLE",
      description:
        "Self-contained search engine comparing 1997 keyword frequency ranking against 1998 PageRank random walks and hybrid TF-IDF scoring across 55 indexed pages, complete with Levenshtein 'Did You Mean?' and retro pixel visuals.",
      tags: ["PageRank", "TF-IDF", "Levenshtein Fuzzy Search", "HTML / CSS / JS"]
    },
    {
      title: "S&AI Open Source — Bash-Oneliner",
      badge: "10 Verified Pull Requests",
      liveUrl: "https://github.com/S-AI-Projects/Bash-Oneliner/pulls?q=is%3Apr+author%3ANikhil2927",
      repoUrl: "https://github.com/Nikhil2927/Bash-Oneliner",
      description:
        "Authored 10 technical PRs (R01-T021 through R01-T030) for S-AI-Projects/Bash-Oneliner covering shell portability, sysfs PCI inspection, atomic downloads, awk/sed edge cases, Bats test suites, ShellCheck, and hyperfine benchmarks.",
      tags: ["Bash", "ShellCheck", "Bats Tests", "Hyperfine", "10 S&AI PRs"]
    }
  ],

  shrines: [
    {
      id: "education",
      num: "01",
      label: "Education",
      shrineName: "Sky Pillar Academy",
      subtitle: "Profile & Academic Foundation",
      x: 420,
      y: 330,
      pos3d: { x: -72, y: 8, z: -64 },
      accent: "#059669",
      icon: "🎓"
    },
    {
      id: "achievements",
      num: "02",
      label: "Achievements & PRs",
      shrineName: "Hall of Pull Requests",
      subtitle: "All 10 S&AI GitHub Pull Requests",
      x: 1100,
      y: 250,
      pos3d: { x: 0, y: 14, z: -92 },
      accent: "#0d9488",
      icon: "🏆"
    },
    {
      id: "sports",
      num: "03",
      label: "Sports",
      shrineName: "Cloud Court Arena",
      subtitle: "State Basketball, Football & Cricket",
      x: 1780,
      y: 340,
      pos3d: { x: 74, y: 9, z: -62 },
      accent: "#d97706",
      icon: "🏀"
    },
    {
      id: "skills",
      num: "04",
      label: "Skills",
      shrineName: "Emerald Forge",
      subtitle: "Systems, Web, AI & CLI Stack",
      x: 430,
      y: 980,
      pos3d: { x: -78, y: 6, z: 54 },
      accent: "#0284c7",
      icon: "⚡"
    },
    {
      id: "projects",
      num: "05",
      label: "Projects",
      shrineName: "Citadel of Builds",
      subtitle: "Live Vercel Apps & GitHub Repos",
      x: 1100,
      y: 1050,
      pos3d: { x: 0, y: 12, z: 84 },
      accent: "#16a34a",
      icon: "🚀"
    },
    {
      id: "contact",
      num: "06",
      label: "Contact",
      shrineName: "Horizon Beacon",
      subtitle: "Phone, Instagram & GitHub",
      x: 1770,
      y: 980,
      pos3d: { x: 76, y: 7, z: 56 },
      accent: "#e11d48",
      icon: "📡"
    }
  ]
};

window.renderSectionContent = function (sectionId) {
  const d = window.PORTFOLIO_DATA;
  const p = d.profile;

  switch (sectionId) {
    case "education":
      return `
        <div class="profile-banner">
          <img src="${p.avatar}" alt="${p.name}" class="profile-photo" onerror="this.style.display='none'" />
          <div class="profile-meta">
            <div class="pill-row">
              <span class="chip chip-emerald">ID: ${p.studentId}</span>
              <span class="chip">${p.batch} Batch</span>
              <span class="chip">${p.lab} Lab</span>
            </div>
            <h3>${p.name}</h3>
            <p class="muted">${p.role}</p>
            <p class="bio-text">
              First-year Computer Science & AI undergraduate at <strong>${p.college}</strong>, passionate about
              open-source Linux/Bash engineering, interactive AI visualizations, and competitive athletics.
            </p>
          </div>
        </div>

        <div class="cards-stack">
          <article class="info-card">
            <div class="card-top">
              <span class="badge-live">Current · 1st Year B.Tech</span>
              <span class="card-loc">Pune, Maharashtra</span>
            </div>
            <h4>Bachelor of Technology — Computer Science &amp; AI</h4>
            <p class="inst">Newton School of Technology (ADYPU), Pune</p>
            <p>
              Building strong foundations in C/C++, Python, Linux command-line tooling, automated testing (Bats &amp; ShellCheck),
              and interactive browser-based AI/search systems.
            </p>
          </article>

          <article class="info-card">
            <div class="card-top">
              <span class="badge-muted">Class XII (MPC) &amp; Class X</span>
              <span class="card-loc">Tirupati, Andhra Pradesh</span>
            </div>
            <h4>Senior Secondary &amp; High School</h4>
            <p class="inst">Bharatiya Vidya Bhavan (BVB), Tirupati</p>
            <p>
              Completed Mathematics, Physics, and Chemistry (MPC) track while competing as a state-level basketball athlete.
            </p>
          </article>
        </div>
      `;

    case "achievements":
      return `
        <div class="summary-strip">
          <div>
            <strong>10 / 10 S&amp;AI Pull Requests</strong>
            <span>Authored by <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer">@${p.githubHandle}</a> on <code>S-AI-Projects/Bash-Oneliner</code></span>
          </div>
          <a class="btn-outline" href="${p.trackerUrl}" target="_blank" rel="noopener noreferrer">Open S&amp;AI Tracker ↗</a>
        </div>

        <div class="pr-grid">
          ${d.pullRequests
            .map(
              (pr) => `
            <article class="pr-card">
              <div class="pr-head">
                <span class="pr-task">${pr.taskId}</span>
                <span class="pr-num">PR #${pr.number} · ${pr.state}</span>
              </div>
              <h4>${pr.title}</h4>
              <p>${pr.summary}</p>
              <a class="pr-link" href="${pr.url}" target="_blank" rel="noopener noreferrer">
                View PR #${pr.number} on GitHub ↗
              </a>
            </article>
          `
            )
            .join("")}
        </div>
      `;

    case "sports":
      return `
        <div class="sports-grid">
          <article class="sport-card sport-featured">
            <div class="sport-icon">🏀</div>
            <div class="sport-body">
              <span class="badge-gold">Primary Discipline · State Level</span>
              <h3>State-Level Basketball Player</h3>
              <p>
                Represented at the <strong>State Level</strong> in Basketball. Competing under high-pressure game clocks
                sharpened my court vision, transition speed, perimeter shooting, defensive communication, and team-first composure.
              </p>
              <div class="pill-row">
                <span class="chip chip-amber">State-Level Athlete</span>
                <span class="chip">Court Vision &amp; Playmaking</span>
                <span class="chip">Clutch Composure</span>
              </div>
            </div>
          </article>

          <article class="sport-card">
            <div class="sport-icon">⚽</div>
            <div class="sport-body">
              <span class="badge-muted">Team Sport</span>
              <h3>Football</h3>
              <p>
                Active football player focusing on stamina, spatial awareness, quick passing combinations, and tactical wing/midfield play.
              </p>
              <div class="pill-row">
                <span class="chip">Endurance</span>
                <span class="chip">Tactical Passing</span>
              </div>
            </div>
          </article>

          <article class="sport-card">
            <div class="sport-icon">🏏</div>
            <div class="sport-body">
              <span class="badge-muted">Team Sport</span>
              <h3>Cricket</h3>
              <p>
                Regular cricket player bringing sharp fielding reflexes, strategic match reading, and steady temperament under pressure.
              </p>
              <div class="pill-row">
                <span class="chip">Match Strategy</span>
                <span class="chip">Agility &amp; Reflexes</span>
              </div>
            </div>
          </article>
        </div>
      `;

    case "skills":
      return `
        <div class="skills-grid">
          <article class="skill-group">
            <h4>🐧 Systems, Shell &amp; Testing</h4>
            <p class="muted">Used directly across all 10 S&amp;AI Bash-Oneliner PRs</p>
            <div class="pill-row">
              <span class="chip chip-emerald">Bash Scripting</span>
              <span class="chip">ShellCheck</span>
              <span class="chip">Bats Testing</span>
              <span class="chip">awk &amp; sed</span>
              <span class="chip">POSIX find / grep</span>
              <span class="chip">sysfs &amp; Linux CLI</span>
              <span class="chip">hyperfine</span>
            </div>
          </article>

          <article class="skill-group">
            <h4>💻 Languages &amp; Web Stack</h4>
            <p class="muted">Powering deployed web apps and academic builds</p>
            <div class="pill-row">
              <span class="chip chip-emerald">HTML5 &amp; CSS3</span>
              <span class="chip">JavaScript (ES6+)</span>
              <span class="chip">Canvas 2D</span>
              <span class="chip">Three.js</span>
              <span class="chip">KaTeX</span>
              <span class="chip">Python</span>
              <span class="chip">C / C++</span>
            </div>
          </article>

          <article class="skill-group">
            <h4>🧠 AI &amp; Search Foundations</h4>
            <p class="muted">Implemented interactively in Vercel projects</p>
            <div class="pill-row">
              <span class="chip">Subword Tokenization</span>
              <span class="chip">Vector Embeddings</span>
              <span class="chip">Cosine Similarity</span>
              <span class="chip">PCA 3D Projection</span>
              <span class="chip">Perplexity &amp; Log-Prob</span>
              <span class="chip">PageRank &amp; TF-IDF</span>
            </div>
          </article>

          <article class="skill-group">
            <h4>🛠️ Developer Workflow</h4>
            <p class="muted">Version control, deployment &amp; collaboration</p>
            <div class="pill-row">
              <span class="chip">Git &amp; GitHub</span>
              <span class="chip">Open-Source PRs</span>
              <span class="chip">Vercel</span>
              <span class="chip">VS Code</span>
              <span class="chip">Chrome DevTools</span>
            </div>
          </article>
        </div>
      `;

    case "projects":
      return `
        <div class="projects-grid">
          ${d.projects
            .map(
              (proj) => `
            <article class="project-card">
              <div class="project-top">
                <span class="badge-live">${proj.badge}</span>
              </div>
              <h4>${proj.title}</h4>
              <p>${proj.description}</p>
              <div class="pill-row">
                ${proj.tags.map((t) => `<span class="chip">${t}</span>`).join("")}
              </div>
              <div class="project-actions">
                <a class="btn-primary-sm" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer">Open Live Site ↗</a>
                <a class="btn-outline-sm" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      `;

    case "contact":
      return `
        <div class="contact-grid">
          <a class="contact-item" href="tel:+91${p.phone}">
            <span class="contact-icon">📞</span>
            <div>
              <span class="contact-label">Phone Number</span>
              <strong class="contact-val">${p.phone}</strong>
            </div>
            <span class="contact-go">Call ↗</span>
          </a>

          <a class="contact-item" href="${p.instagramUrl}" target="_blank" rel="noopener noreferrer">
            <span class="contact-icon">📸</span>
            <div>
              <span class="contact-label">Instagram</span>
              <strong class="contact-val">${p.instagramHandle}</strong>
            </div>
            <span class="contact-go">Open ↗</span>
          </a>

          <a class="contact-item" href="${p.githubUrl}" target="_blank" rel="noopener noreferrer">
            <span class="contact-icon">🐙</span>
            <div>
              <span class="contact-label">GitHub Profile</span>
              <strong class="contact-val">github.com/${p.githubHandle}</strong>
            </div>
            <span class="contact-go">Open ↗</span>
          </a>

          <a class="contact-item" href="mailto:${p.eduEmail}">
            <span class="contact-icon">🎓</span>
            <div>
              <span class="contact-label">University Email</span>
              <strong class="contact-val">${p.eduEmail}</strong>
            </div>
            <span class="contact-go">Email ↗</span>
          </a>

          <a class="contact-item" href="mailto:${p.personalEmail}">
            <span class="contact-icon">✉️</span>
            <div>
              <span class="contact-label">Personal Email</span>
              <strong class="contact-val">${p.personalEmail}</strong>
            </div>
            <span class="contact-go">Email ↗</span>
          </a>

          <div class="contact-item copy-box" onclick="window.copyPhone(this)">
            <span class="contact-icon">📋</span>
            <div>
              <span class="contact-label">Quick Copy Phone</span>
              <strong class="contact-val">${p.phone}</strong>
            </div>
            <span class="contact-go" id="copy-status">Copy</span>
          </div>
        </div>
      `;

    default:
      return "";
  }
};

