const root = document.documentElement;
const themeButtons = document.querySelectorAll(".theme-dot");
const sidebar = document.getElementById("sidebar");
const sidebarScrim = document.getElementById("sidebar-scrim");
const searchOverlay = document.getElementById("search-overlay");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
const backToTop = document.getElementById("back-to-top");
const chatPanel = document.getElementById("chat-panel");
const chatLauncher = document.getElementById("chat-launcher");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");
const visitorCountLink = document.querySelector(".visitor-count-link");
const visitorCountDisplay = document.querySelector(".visitor-count-display");
const visitorCountValue = document.getElementById("visitor-count-value");
const visitorCountUnavailable = document.querySelector(".visitor-count-unavailable");
const helloVisitorOrdinal = document.getElementById("hello-visitor-ordinal");
const helloVisitorNote = document.querySelector(".hello-visitor-note");
const welcomeScreen = document.getElementById("welcome-screen");
const welcomeGreeting = document.getElementById("welcome-greeting");
const welcomeSkip = document.getElementById("welcome-skip");

function initializeWelcomeScreen() {
  if (!welcomeScreen || !welcomeGreeting || !welcomeSkip) return;

  const greetings = ["Namaste", "Hello", "Hola", "Bonjour", "Ciao", "Olá", "Konnichiwa", "Guten Tag", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "Welcome"];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = 20000;
  const lockedElements = [
    document.getElementById("sidebar"),
    document.querySelector(".page-shell"),
    document.querySelector(".chat-widget"),
    document.getElementById("back-to-top"),
  ].filter(Boolean);

  window.scrollTo(0, 0);
  lockedElements.forEach((element) => { element.inert = true; });
  document.body.classList.add("intro-active");
  welcomeScreen.style.setProperty("--welcome-duration", `${duration}ms`);
  welcomeSkip.focus({ preventScroll: true });

  let greetingIndex = 0;
  let rotationTimer;
  let dismissTimer;
  let isDismissed = false;

  const dismiss = (restoreFocus = false) => {
    if (isDismissed) return;
    isDismissed = true;
    window.clearInterval(rotationTimer);
    window.clearTimeout(dismissTimer);
    welcomeScreen.classList.add("is-leaving");
    document.body.classList.remove("intro-active");
    lockedElements.forEach((element) => { element.inert = false; });
    if (restoreFocus) {
      document.querySelector("#home h1")?.focus({ preventScroll: true });
    } else {
      welcomeSkip.blur();
    }
    window.scrollTo(0, 0);
    const previousScrollRestoration = document.documentElement.dataset.previousScrollRestoration;
    if (previousScrollRestoration && "scrollRestoration" in history) {
      history.scrollRestoration = previousScrollRestoration;
      delete document.documentElement.dataset.previousScrollRestoration;
    }
    window.setTimeout(() => {
      welcomeScreen.hidden = true;
      welcomeScreen.classList.remove("is-leaving");
    }, 450);
  };

  rotationTimer = window.setInterval(() => {
    greetingIndex += 1;
    welcomeGreeting.textContent = greetings[greetingIndex];
    if (!reducedMotion) {
      welcomeGreeting.classList.remove("is-changing");
      void welcomeGreeting.offsetWidth;
      welcomeGreeting.classList.add("is-changing");
    }
    if (greetingIndex === greetings.length - 1) window.clearInterval(rotationTimer);
  }, 2000);

  dismissTimer = window.setTimeout(dismiss, duration);
  welcomeSkip.addEventListener("click", () => dismiss(true));
  welcomeScreen.addEventListener("keydown", (event) => {
    if (event.key === "Escape") dismiss(true);
  });
}

initializeWelcomeScreen();

async function initializeVisitorCount() {
  if (!visitorCountLink || !visitorCountDisplay || !visitorCountValue || !visitorCountUnavailable) return;

  const query = new URLSearchParams({
    path: visitorCountLink.dataset.counterPath,
    label: "visitors",
    labelColor: "#332b4b",
    countColor: "#65aa82",
    style: "flat",
    type: "total",
  });

  try {
    const response = await fetch(`https://api.visitorbadge.io/api/visitors?${query}`, {
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) throw new Error(`Visitor counter returned HTTP ${response.status}.`);

    const svgText = await response.text();
    const svgDocument = new DOMParser().parseFromString(svgText, "image/svg+xml");
    if (svgDocument.querySelector("parsererror")) throw new Error("Visitor counter returned invalid SVG.");

    const countLabel = svgDocument.querySelector("title")?.textContent
      || svgDocument.querySelector("svg")?.getAttribute("aria-label")
      || "";
    const countMatch = countLabel.match(/(\d[\d,]*)\s*$/);
    if (!countMatch) throw new Error("Visitor counter response did not include a count.");

    const count = Number(countMatch[1].replace(/,/g, ""));
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Visitor counter returned an invalid count.");

    const ordinal = formatOrdinal(count);
    visitorCountValue.textContent = `${ordinal} visitor`;
    if (helloVisitorOrdinal) helloVisitorOrdinal.textContent = ordinal;
    visitorCountLink.setAttribute("aria-label", `You are the ${ordinal} visitor. View portfolio visitor statistics.`);
    visitorCountDisplay.setAttribute("aria-busy", "false");
  } catch (error) {
    console.warn("Could not load the live visitor number.", error);
    visitorCountLink.hidden = true;
    visitorCountUnavailable.hidden = false;
    if (helloVisitorNote) helloVisitorNote.hidden = true;
    visitorCountDisplay.setAttribute("aria-busy", "false");
  }
}

function formatOrdinal(count) {
  const lastTwoDigits = count % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13
    ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" }[count % 10] || "th");
  return `${count}${suffix}`;
}

initializeVisitorCount();

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const theme = button.dataset.theme;
    root.dataset.theme = theme === "sherbet" ? "" : theme;
    themeButtons.forEach((item) => item.classList.toggle("selected", item === button));
  });
});

function closeSidebar() {
  sidebar.classList.remove("is-open");
  sidebarScrim.classList.remove("is-visible");
  document.body.classList.remove("menu-open");
}

document.getElementById("open-menu").addEventListener("click", () => {
  sidebar.classList.add("is-open");
  sidebarScrim.classList.add("is-visible");
  document.body.classList.add("menu-open");
});
document.getElementById("close-menu").addEventListener("click", closeSidebar);
sidebarScrim.addEventListener("click", closeSidebar);
sidebar.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeSidebar));
const sidebarToggle = document.getElementById("toggle-sidebar");
sidebarToggle.addEventListener("click", () => {
  const isCollapsed = sidebar.classList.toggle("is-collapsed");
  document.body.classList.toggle("sidebar-collapsed", isCollapsed);
  sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
  sidebarToggle.setAttribute("aria-label", isCollapsed ? "Expand side panel" : "Collapse side panel");
  sidebarToggle.title = isCollapsed ? "Expand side panel" : "Collapse side panel";
  sidebarToggle.textContent = isCollapsed ? "›" : "‹";
});

function openSearch() {
  searchOverlay.hidden = false;
  searchInput.value = "";
  filterSearchResults("");
  searchInput.focus();
}

function closeSearch() {
  searchOverlay.hidden = true;
}

function filterSearchResults(query) {
  const normalizedQuery = query.trim().toLowerCase();
  const links = [...searchResults.querySelectorAll("a")];
  let visibleCount = 0;

  links.forEach((link) => {
    const matches = link.textContent.toLowerCase().includes(normalizedQuery);
    link.hidden = !matches;
    if (matches) visibleCount += 1;
  });

  let emptyMessage = searchResults.querySelector(".search-empty");
  if (!visibleCount) {
    if (!emptyMessage) {
      emptyMessage = document.createElement("p");
      emptyMessage.className = "search-empty";
      emptyMessage.textContent = "No matching sections. Try another word.";
      searchResults.append(emptyMessage);
    }
  } else {
    emptyMessage?.remove();
  }
}

document.getElementById("open-search").addEventListener("click", openSearch);
document.getElementById("close-search").addEventListener("click", closeSearch);
searchInput.addEventListener("input", (event) => filterSearchResults(event.target.value));
searchResults.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeSearch();
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchResults.querySelector("a:not([hidden])")?.click();
  }
});
searchOverlay.addEventListener("click", (event) => {
  if (event.target === searchOverlay) closeSearch();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSearch();
    closeSidebar();
    closeChat();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
});

document.getElementById("wave-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const wave = button.querySelector(".wave");
  wave.classList.remove("is-waving");
  requestAnimationFrame(() => wave.classList.add("is-waving"));
});

document.getElementById("back-to-top").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 500);
}, { passive: true });

const portfolioProjects = [
  {
    name: "Locally",
    aliases: ["locally", "browser tools", "privacy tools", "client side utilities", "on-device tools"],
    summary: "A React and Vite collection of 150+ browser-based utilities, designed so many common tasks can run on-device without uploading files to a service.",
    stack: "React, Vite, and JavaScript",
    demo: "https://locally-seven.vercel.app",
    source: "https://github.com/Alan835217/Locally",
  },
  {
    name: "Kinetone",
    aliases: ["kinetone", "audio-visual", "audio visual", "music playground", "web audio", "music app"],
    summary: "An interactive audio-visual instrument that turns keyboard input into sound and reactive visuals, with loop recording and offline-friendly PWA support.",
    stack: "JavaScript, Web Audio, and PWA technologies",
    demo: "https://alan835217.github.io/Kinetone/",
    source: "https://github.com/Alan835217/Kinetone",
  },
  {
    name: "InvoiceForge",
    aliases: ["invoiceforge", "invoice", "invoicing", "billing", "invoice maker"],
    summary: "A client-side invoice app with a live preview, PDF and Excel exports, and invoice history stored locally in the browser.",
    stack: "HTML, CSS, and JavaScript",
    demo: "https://alan835217.github.io/InvoiceForge/",
    source: "https://github.com/Alan835217/InvoiceForge",
  },
  {
    name: "Smart File Toolkit Pro",
    aliases: ["smart file", "file toolkit", "toolkit pro", "ocr", "aes-256", "pdf tools", "image processing", "file processing"],
    summary: "A Python and Streamlit app for PDF and image processing, batch workflows, multilingual OCR, and AES-256 file-encryption features.",
    stack: "Python, Streamlit, and Tesseract OCR",
    demo: "https://smart-file-toolkit-pro-x3dzypktswocaj6wckwo7i.streamlit.app/",
    source: "https://github.com/Alan835217/Smart-File-Toolkit-Pro",
  },
  {
    name: "Clinica",
    aliases: ["clinica", "multi-disease", "disease prediction", "healthcare ml", "medical", "health dataset", "classifier", "machine learning", "classification model"],
    summary: "An educational Streamlit project for comparing machine-learning classifiers on health datasets. It is an experimental learning prototype, not a medical device or diagnostic tool.",
    stack: "Python, Streamlit, and machine-learning classifiers",
    demo: "https://multi-diseaseprediction-system.streamlit.app/",
    source: "https://github.com/Alan835217/Multi_Disease_Prediction_System",
  },
  {
    name: "Photo QR Studio",
    aliases: ["photo qr", "photoqr", "qr studio", "qr code", "qr codes", "qr generator"],
    summary: "A QR-code generator with photo customization, scan checks, and export options. It supports formats such as links, contact cards, Wi-Fi, and UPI details.",
    stack: "JavaScript and browser-based QR and image tools",
    demo: "https://photoqrstudio-fawn.vercel.app/",
    source: "https://github.com/Alan835217/Photo-QR-Studio",
  },
];

let lastPortfolioProject = null;

function normalizePortfolioText(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function findPortfolioProjects(query) {
  const normalizedQuery = normalizePortfolioText(query);
  return portfolioProjects.filter((project) =>
    project.aliases.some((alias) => normalizedQuery.includes(normalizePortfolioText(alias))),
  );
}

function isProjectFollowUp(query) {
  const normalizedQuery = normalizePortfolioText(query);
  return /\b(it|its|this|that|they|them|their)\b/.test(normalizedQuery)
    || /^(and )?(the )?(tech( stack)?|stack|technology|technologies|features|demo|source|links?|details?|more)$/.test(normalizedQuery)
    || /^(and )?(what|how|show|tell|give|more|can you)\b.*\b(tech|stack|language|feature|demo|source|link|detail|made|built|work)\b/.test(normalizedQuery);
}

function getProjectResponse(project, query) {
  const normalizedQuery = normalizePortfolioText(query);
  const asksStack = /\b(tech|stack|technology|technologies|language|framework|built with|made with)\b/.test(normalizedQuery);
  const asksFeatures = /\b(feature|features|does it do|what does|how does|function|purpose|about)\b/.test(normalizedQuery);
  const asksLinks = /\b(demo|live|link|source|code|github|repo|repository)\b/.test(normalizedQuery);
  const parts = [`${project.name}: ${project.summary}`];

  if (asksStack || (!asksFeatures && !asksLinks)) {
    parts.push(`Tech stack: ${project.stack}.`);
  }
  if (asksLinks) parts.push("I've included its live demo and GitHub source links below.");

  return parts.join(" ");
}

function getProjectRecommendation(query) {
  const normalizedQuery = normalizePortfolioText(query);
  const preferences = [
    { pattern: /\b(privacy|private|browser|on device|client side)\b/, project: "Locally" },
    { pattern: /\b(music|audio|sound|creative|instrument)\b/, project: "Kinetone" },
    { pattern: /\b(invoice|billing|accounting)\b/, project: "InvoiceForge" },
    { pattern: /\b(file|pdf|image|ocr|document)\b/, project: "Smart File Toolkit Pro" },
    { pattern: /\b(machine learning|ml|data|health|dataset)\b/, project: "Clinica" },
    { pattern: /\b(qr|code scan|contact card)\b/, project: "Photo QR Studio" },
  ];
  const match = preferences.find(({ pattern }) => pattern.test(normalizedQuery));

  if (!match) {
    return {
      text: "It depends on what you want to explore: Locally for privacy-minded browser utilities, Kinetone for interactive audio, InvoiceForge for invoicing, Smart File Toolkit Pro for document tools, Clinica for an educational ML demo, or Photo QR Studio for custom QR codes. Tell me what interests you and I can narrow it down.",
      projects: [],
    };
  }

  const project = portfolioProjects.find(({ name }) => name === match.project);
  return {
    text: `If you're interested in that, I'd recommend ${project.name}. ${project.summary} Its demo and source links are below.`,
    projects: [project],
  };
}

function getPortfolioAnswer(question) {
  const query = normalizePortfolioText(question);
  let matchedProjects = findPortfolioProjects(query);
  const asksWhichProjects = /\b(which|what|show|list)\b.*\b(project|projects)\b/.test(query);
  const technologyFilters = [
    { pattern: /\bpython\b/, stack: "python" },
    { pattern: /\b(javascript|js)\b/, stack: "javascript" },
    { pattern: /\breact\b/, stack: "react" },
    { pattern: /\bstreamlit\b/, stack: "streamlit" },
    { pattern: /\b(web audio|audio api)\b/, stack: "web audio" },
    { pattern: /\b(machine learning|ml)\b/, stack: "machine learning" },
    { pattern: /\bocr\b/, stack: "ocr" },
    { pattern: /\bsql\b/, stack: "sql" },
  ].filter(({ pattern }) => pattern.test(query));
  if (!matchedProjects.length && asksWhichProjects && technologyFilters.length) {
    matchedProjects = portfolioProjects.filter((project) =>
      technologyFilters.some(({ stack }) => normalizePortfolioText(project.stack).includes(stack)),
    );
    if (!matchedProjects.length) {
      return {
        text: `I don't have a confirmed ${technologyFilters.map(({ stack }) => stack).join(" or ")} stack for the featured projects. I can show the confirmed stacks or help you find projects by another technology.`,
        projects: [],
      };
    }
  }
  const mentionedAllProjects = /\b(all|every|list|show|what are|which are)\b/.test(query)
    && /\b(project|projects|work|portfolio)\b/.test(query);
  const projects = matchedProjects.length
    ? matchedProjects
    : isProjectFollowUp(query) && lastPortfolioProject
      ? [lastPortfolioProject]
      : mentionedAllProjects
        ? portfolioProjects
        : [];
  const topics = [];

  if (/\b(hi|hello|hey|greetings)\b/.test(query) && query.split(" ").length < 5) {
    return { text: "Hi! I'm Parmeshwar's portfolio assistant. Ask about a project, his skills, education, interests, or contact details.", projects: [] };
  }
  if (/\b(recommend|suggest|which should i|what should i|best project)\b/.test(query)) {
    const recommendation = getProjectRecommendation(query);
    if (recommendation.projects.length === 1) lastPortfolioProject = recommendation.projects[0];
    return recommendation;
  }
  if (projects.length) {
    const text = projects.length > 1
      ? `Here are ${projects.length === portfolioProjects.length ? "all the featured" : "the matching"} projects:\n${projects.map((project) => `• ${project.name}: ${project.summary} Tech stack: ${project.stack}.`).join("\n")}`
      : getProjectResponse(projects[0], query);
    if (projects.length === 1) lastPortfolioProject = projects[0];
    return { text, projects };
  }

  if (/\b(project|projects|portfolio|built|work|examples)\b/.test(query)) {
    topics.push(`Featured projects: ${portfolioProjects.map((project) => project.name).join(", ")}. Ask about a project by name for its summary, tech stack, and links.`);
  }
  if (/\b(skill|skills|technology|technologies|tech stack|programming|languages|frameworks|tools)\b/.test(query)) {
    topics.push("His résumé lists Python and SQL, plus NumPy, Pandas, Matplotlib, Seaborn, and Streamlit. His GitHub projects also use JavaScript, React, Vite, Web Audio, and machine-learning classifiers. Other tools include MySQL, SQLite, GitHub, Vercel, Jupyter, and VS Code.");
  }
  if (/\b(education|study|studying|degree|college|university|mca|bca)\b/.test(query)) {
    topics.push("Parmeshwar is pursuing an MCA at Birla Institute of Technology, Mesra (2025–2027 expected). He completed a BCA there from 2022–2025.");
  }
  if (/\b(location|where|city|ranchi|based)\b/.test(query)) {
    topics.push("Parmeshwar is based in Ranchi, Jharkhand, India.");
  }
  if (/\b(contact|email|phone|call|reach)\b/.test(query)) {
    topics.push("You can reach Parmeshwar at mahtoparmeshwar321@gmail.com or +91 95084 86856.");
  }
  if (/\b(github|linkedin|live link|demo|source code|repository|repo)\b/.test(query)) {
    topics.push("GitHub: github.com/Alan835217. Every featured project card includes its live demo and source repository links.");
  }
  if (/\b(interests?|interested|machine learning|ml|ai|data analysis|career|aspiring|software engineer)\b/.test(query)) {
    topics.push("Parmeshwar is an MCA candidate and aspiring Software Engineer. He's interested in practical applications, data analysis with Python libraries, and exploring Machine Learning and AI.");
  }
  if (/\b(experience|job|employment|employer)\b/.test(query)) {
    topics.push("The résumé doesn't list employment history, so this portfolio focuses on Parmeshwar's education, skills, and hands-on projects instead.");
  }
  if (/\b(ai|assistant|chatbot|smart|intelligent|llm|model)\b/.test(query)
    || /\b(who are you|what can you do|how do you work)\b/.test(query)) {
    topics.push("I'm a local, context-aware portfolio assistant: I can match project names and related terms, remember which project you're asking about for follow-ups, and answer from curated portfolio details. I don't connect to a generative AI service.");
  }

  if (topics.length) return { text: topics.join("\n\n"), projects: [] };
  return {
    text: "I couldn't find that detail in the portfolio yet. Try asking about project recommendations, a project's tech stack, education, skills, location, or contact details.",
    projects: [],
  };
}

function addChatMessage(text, sender) {
  const message = document.createElement("p");
  message.className = `chat-message ${sender}-message`;
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatQuestion(question) {
  const trimmedQuestion = question.trim();
  if (!trimmedQuestion) return;

  addChatMessage(trimmedQuestion, "user");
  const response = getPortfolioAnswer(trimmedQuestion);
  addChatMessage(response.text, "assistant");
  response.projects.forEach((project) => addChatProjectLinks(project));
}

function addChatProjectLinks(project) {
  const links = document.createElement("div");
  links.className = "chat-project-links";
  [
    { label: `${project.name} demo ↗`, href: project.demo },
    { label: `${project.name} source ↗`, href: project.source },
  ].forEach(({ label, href }) => {
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    links.append(link);
  });
  chatMessages.append(links);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function openChat() {
  chatPanel.hidden = false;
  chatLauncher.setAttribute("aria-expanded", "true");
  chatLauncher.setAttribute("aria-label", "Close Parmeshwar's portfolio assistant");
  chatInput.focus();
}

function closeChat() {
  chatPanel.hidden = true;
  chatLauncher.setAttribute("aria-expanded", "false");
  chatLauncher.setAttribute("aria-label", "Open Parmeshwar's portfolio assistant");
}

chatLauncher.addEventListener("click", () => {
  if (chatPanel.hidden) {
    openChat();
  } else {
    closeChat();
  }
});
document.getElementById("chat-close").addEventListener("click", () => {
  closeChat();
  chatLauncher.focus();
});
document.getElementById("chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  sendChatQuestion(chatInput.value);
  chatInput.value = "";
  chatInput.focus();
});
document.querySelectorAll("[data-chat-question]").forEach((button) => {
  button.addEventListener("click", () => sendChatQuestion(button.dataset.chatQuestion));
});

const sectionLinks = [...document.querySelectorAll(".nav-link")];
const sections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-25% 0px -65% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));
}

async function initializeAssistantAvatar3D() {
  const canvas = document.getElementById("assistant-3d-avatar");
  const avatarScene = canvas?.parentElement;
  const launcher = document.getElementById("chat-launcher");

  if (!canvas || !avatarScene || !launcher) return;

  let THREE;
  let GLTFLoader;
  try {
    [THREE, { GLTFLoader }] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
    ]);
  } catch (error) {
    console.warn("The 3D assistant libraries did not load; using the 2D avatar fallback.", error);
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    console.error("Could not initialize the 3D assistant avatar; using its 2D fallback.", error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    36,
    (canvas.clientWidth || 110) / (canvas.clientHeight || 130),
    0.1,
    50
  );
  renderer.setSize(canvas.clientWidth || 110, canvas.clientHeight || 130, false);
  camera.position.set(0, 0, 5.5);
  camera.lookAt(0, 0.02, 0);

  scene.add(new THREE.AmbientLight(0xffe9e9, 1.45));
  const keyLight = new THREE.DirectionalLight(0xfff1de, 2.4);
  keyLight.position.set(-3, 4, 5);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0x9fc8ff, 1.25);
  fillLight.position.set(3, 1, 4);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xffa4c0, 1.5);
  rimLight.position.set(0, 3, -3);
  scene.add(rimLight);

  const character = new THREE.Group();
  scene.add(character);
  let animatedCharacter = character;
  const sphereGeometry = new THREE.SphereGeometry(1, 32, 24);
  const materials = new Map();
  const getMaterial = (color, roughness, metalness) => {
    const key = `${color}-${roughness}-${metalness}`;
    if (!materials.has(key)) {
      materials.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness }));
    }
    return materials.get(key);
  };
  const addSphere = (parent, x, y, z, sx, sy, sz, color, roughness = 0.68, metalness = 0) => {
    const mesh = new THREE.Mesh(sphereGeometry, getMaterial(color, roughness, metalness));
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  };
  const addTube = (parent, points, radius, color, materialOptions = {}) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const geometry = new THREE.TubeGeometry(curve, 32, radius, 8, false);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...materialOptions });
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  const skin = "#ffd8c5";
  const hair = "#a85d78";
  const hairLight = "#d48b9b";
  const deepHair = "#633b59";
  const blue = "#527ed3";
  const navy = "#303652";
  const coat = "#80b5df";

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.76, 1.08, 8, 1),
    getMaterial(coat, 0.72, 0),
  );
  torso.position.set(0, -1.13, 0);
  torso.scale.z = 0.62;
  character.add(torso);
  addSphere(character, 0, -0.94, 0.31, 0.23, 0.53, 0.12, "#fff3ea");
  addSphere(character, -0.56, -0.94, 0.01, 0.2, 0.56, 0.2, coat);
  addSphere(character, 0.56, -0.94, 0.01, 0.2, 0.56, 0.2, coat);
  addSphere(character, 0, -0.35, 0.02, 0.23, 0.36, 0.25, skin);

  const headphoneArc = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.88, 0.45, -0.26),
    new THREE.Vector3(-0.98, 1.2, -0.28),
    new THREE.Vector3(-0.72, 1.75, -0.26),
    new THREE.Vector3(0, 1.93, -0.24),
    new THREE.Vector3(0.72, 1.75, -0.26),
    new THREE.Vector3(0.98, 1.2, -0.28),
    new THREE.Vector3(0.88, 0.45, -0.26),
  ]);
  character.add(new THREE.Mesh(
    new THREE.TubeGeometry(headphoneArc, 48, 0.085, 12, false),
    getMaterial(navy, 0.4, 0.12),
  ));

  addSphere(character, 0, 0.56, -0.12, 0.83, 1.03, 0.64, deepHair);
  addSphere(character, -0.69, 0.28, 0.02, 0.28, 0.86, 0.34, hair);
  addSphere(character, 0.69, 0.28, 0.02, 0.28, 0.86, 0.34, hair);
  addSphere(character, 0, 0.58, 0.03, 0.76, 0.94, 0.59, skin);
  addSphere(character, 0, 1.18, 0.04, 0.84, 0.71, 0.66, hair);

  const bangGeometry = new THREE.ConeGeometry(0.29, 0.92, 7);
  [[-0.38, 0.91, 0.53, 1.05], [-0.02, 1.02, 0.59, 0.9], [0.33, 1.06, 0.51, 0.74]].forEach(([x, y, z, height]) => {
    const bang = new THREE.Mesh(bangGeometry, getMaterial(hairLight, 0.63, 0));
    bang.position.set(x, y, z);
    bang.scale.set(1, height / 0.92, 0.72);
    bang.rotation.z = Math.PI;
    character.add(bang);
  });
  addSphere(character, -0.75, -0.06, 0.14, 0.2, 0.63, 0.24, hairLight);
  addSphere(character, 0.75, -0.06, 0.14, 0.2, 0.63, 0.24, hairLight);

  const eyes = [];
  const addEye = (x) => {
    const eye = new THREE.Group();
    eye.position.set(x, 0.68, 0.54);
    character.add(eye);
    addSphere(eye, 0, 0, 0, 0.205, 0.225, 0.09, "#fffaf5", 0.42);
    addSphere(eye, 0, -0.005, 0.07, 0.137, 0.164, 0.075, blue, 0.32, 0.02);
    addSphere(eye, 0, -0.015, 0.128, 0.065, 0.09, 0.04, "#17223e", 0.3);
    addSphere(eye, -0.047, 0.058, 0.16, 0.037, 0.045, 0.018, "#ffffff", 0.22);
    addSphere(eye, 0.046, -0.062, 0.158, 0.018, 0.022, 0.012, "#c8e8ff", 0.24);
    eyes.push(eye);
  };
  addEye(-0.31);
  addEye(0.31);

  addTube(character, [[-0.5, 0.99, 0.58], [-0.32, 1.06, 0.63], [-0.14, 1, 0.59]], 0.035, deepHair);
  addTube(character, [[0.14, 1, 0.59], [0.32, 1.06, 0.63], [0.5, 0.99, 0.58]], 0.035, deepHair);
  addSphere(character, 0, 0.42, 0.59, 0.035, 0.045, 0.025, "#d9958d");
  addTube(character, [[-0.11, 0.27, 0.59], [0, 0.23, 0.62], [0.11, 0.27, 0.59]], 0.018, "#9d5366");
  const blushMaterial = new THREE.MeshBasicMaterial({ color: "#e88899", transparent: true, opacity: 0.35, depthWrite: false });
  [-0.49, 0.49].forEach((x) => {
    const blush = new THREE.Mesh(sphereGeometry, blushMaterial);
    blush.position.set(x, 0.43, 0.51);
    blush.scale.set(0.13, 0.055, 0.025);
    character.add(blush);
  });

  [-1, 1].forEach((side) => {
    const earCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.22, 32),
      getMaterial(navy, 0.4, 0.12),
    );
    earCup.rotation.x = Math.PI / 2;
    earCup.position.set(side * 0.83, 0.48, 0.49);
    character.add(earCup);
    addSphere(character, side * 0.83, 0.48, 0.64, 0.22, 0.24, 0.055, blue, 0.33, 0.08);
    const earRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.025, 10, 32),
      getMaterial("#b9d8ff", 0.35, 0.16),
    );
    earRing.position.set(side * 0.83, 0.48, 0.69);
    character.add(earRing);
  });

  const starClip = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    getMaterial("#f3c878", 0.38, 0.1),
  );
  starClip.position.set(0.55, 1.42, 0.66);
  starClip.rotation.z = Math.PI / 4;
  character.add(starClip);

  let pointerX = 0;
  let pointerY = 0;
  launcher.addEventListener("pointermove", (event) => {
    const bounds = launcher.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.24;
    pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * -0.16;
  }, { passive: true });
  launcher.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let nextBlink = 1800;
  let blinkStartedAt = -1000;
  const animate = (time) => {
    requestAnimationFrame(animate);
    if (document.hidden) return;

    if (!reducedMotion) {
      animatedCharacter.position.y = -0.08 + Math.sin(time * 0.0017) * 0.035;
      animatedCharacter.rotation.y += (pointerX + Math.sin(time * 0.0007) * 0.045 - animatedCharacter.rotation.y) * 0.045;
      animatedCharacter.rotation.x += (pointerY - animatedCharacter.rotation.x) * 0.045;
      if (time > nextBlink) {
        blinkStartedAt = time;
        nextBlink = time + 2600 + Math.random() * 2300;
      }
      const blinkProgress = (time - blinkStartedAt) / 160;
      const blinkAmount = blinkProgress >= 0 && blinkProgress <= 1 ? Math.sin(Math.PI * blinkProgress) : 0;
      eyes.forEach((eye) => { eye.scale.y = 1 - blinkAmount * 0.92; });
    }

    renderer.render(scene, camera);
  };

  renderer.render(scene, camera);
  avatarScene.classList.add("webgl-ready");
  const modelUrl = new URL("./assets/cozy-villager-blacksmith.glb", document.baseURI).href;
  const loader = new GLTFLoader();
  loader.load(modelUrl, (gltf) => {
    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());

    if (!Number.isFinite(size.y) || size.y <= 0) {
      console.error("The blacksmith avatar model has invalid dimensions; keeping the procedural 3D fallback.");
      return;
    }

    const scale = 3.35 / size.y;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    const modelRoot = new THREE.Group();
    modelRoot.add(model);
    scene.add(modelRoot);
    character.visible = false;
    animatedCharacter = modelRoot;
    avatarScene.classList.add("webgl-model-loaded");
  }, undefined, (error) => {
    console.warn("The blacksmith avatar model could not be loaded; keeping the procedural 3D fallback.", error);
  });
  requestAnimationFrame(animate);
}

initializeAssistantAvatar3D();
