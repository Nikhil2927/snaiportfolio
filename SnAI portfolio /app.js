(function () {
  const d = window.PORTFOLIO_DATA;
  const p = d.profile;

  document.getElementById("hero-lead").textContent =
    "A Computer Science & AI student focused on open-source engineering, interactive web experiences, and turning complex ideas into practical tools.";

  document.getElementById("about-copy").textContent =
    `I’m ${p.name}, a first-year Computer Science & AI undergraduate at ${p.college}. I’m most engaged when I can investigate a problem deeply, write clear code, test edge cases, and build something useful. My work spans Linux and Bash tooling, browser-based AI visualizations, search algorithms, and responsive web applications. Beyond technology, basketball and team sport have shaped the discipline, communication, and calm decision-making I bring to every project.`;

  document.getElementById("facts").innerHTML = [
    ["Identity", p.studentId],
    ["Batch", p.batch],
    ["Lab", p.lab],
    ["Base", "Pune, Maharashtra"]
  ].map(([label, value]) => `
    <div class="fact">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");

  document.getElementById("education-list").innerHTML = `
    <article class="timeline-item">
      <div class="timeline-year">2026 — Present</div>
      <div>
        <span class="timeline-badge">Current</span>
        <h3>Bachelor of Technology — Computer Science &amp; AI</h3>
        <p>${p.college}</p>
        <small>Linux, C/C++, Python, Bash, automated testing, and browser-based AI systems.</small>
      </div>
    </article>
    <article class="timeline-item">
      <div class="timeline-year">Earlier</div>
      <div>
        <h3>Class XII (MPC) &amp; Class X</h3>
        <p>Bharatiya Vidya Bhavan (BVB), Tirupati</p>
        <small>Mathematics, Physics, and Chemistry with a focus on state-level basketball.</small>
      </div>
    </article>
  `;

  document.getElementById("projects").innerHTML = d.projects.map((project, index) => `
    <article class="project-card">
      <div class="project-number">0${index + 1}</div>
      <span class="project-badge">${project.badge}</span>
      <h3>${project.title}</h3>
      <p>${project.description}</p>
      <div class="tag-row">${project.tags.map((tag) => `<span>${tag}</span>`).join("")}</div>
      <div class="project-links">
        <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer">View project ↗</a>
        <a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer">Source code</a>
      </div>
    </article>
  `).join("");

  document.getElementById("tracker-link").href = p.trackerUrl;
  document.getElementById("pull-requests").innerHTML = d.pullRequests.map((pr) => `
    <a class="pr-row" href="${pr.url}" target="_blank" rel="noopener noreferrer">
      <span class="pr-number">#${pr.number}</span>
      <span class="pr-task">${pr.taskId}</span>
      <span class="pr-title">${pr.title}</span>
      <span class="pr-arrow">↗</span>
    </a>
  `).join("");

  document.getElementById("skills-grid").innerHTML = [
    ["Systems & Shell", ["Bash", "ShellCheck", "Bats", "awk", "sed", "POSIX find / grep", "sysfs", "hyperfine"]],
    ["Languages & Web", ["Python", "C / C++", "JavaScript", "HTML5", "CSS3", "Three.js", "KaTeX"]],
    ["AI & Data", ["Tokenization", "Embeddings", "Cosine similarity", "PCA", "Perplexity", "PageRank", "TF-IDF"]],
    ["Developer Tools", ["Git", "GitHub", "Open-source PRs", "Vercel", "VS Code", "Chrome DevTools"]]
  ].map(([title, items]) => `
    <article class="skill-card">
      <h3>${title}</h3>
      <div class="skill-tags">${items.map((item) => `<span>${item}</span>`).join("")}</div>
    </article>
  `).join("");

  document.getElementById("sports-grid").innerHTML = `
    <article class="sport-card featured-sport">
      <span class="sport-symbol">B</span>
      <div>
        <p>Primary discipline</p>
        <h3>State-Level Basketball</h3>
        <span>Perimeter shooting · Court vision · Team communication · Defensive composure</span>
      </div>
    </article>
    <article class="sport-card">
      <span class="sport-symbol">F</span>
      <div>
        <p>Football</p>
        <h3>Endurance &amp; tactics</h3>
      </div>
    </article>
    <article class="sport-card">
      <span class="sport-symbol">C</span>
      <div>
        <p>Cricket</p>
        <h3>Strategy &amp; reflexes</h3>
      </div>
    </article>
  `;

  const email = document.getElementById("contact-email");
  email.textContent = p.personalEmail;
  email.href = `mailto:${p.personalEmail}`;

  document.getElementById("contact-links").innerHTML = `
    <a href="tel:+91${p.phone}">Phone <span>↗</span></a>
    <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub <span>↗</span></a>
    <a href="${p.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram <span>↗</span></a>
  `;

  document.getElementById("year").textContent = new Date().getFullYear();

  const menuBtn = document.querySelector(".menu-btn");
  const navLinks = document.querySelector(".nav-links");
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!open));
    navLinks.classList.toggle("is-open", !open);
  });
  navLinks.addEventListener("click", () => {
    menuBtn.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  });
})();
