import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const modulePath = fileURLToPath(import.meta.url);
const projectRoot = path.resolve(path.dirname(modulePath), "..");
const outputDirectory = path.join(projectRoot, "dist");
const supportedLanguages = ["it", "en", "de"];
const projectCategories = ["research", "academic"];

const sections = {
  research: ["I miei progetti", "My projects", "Meine Projekte"],
  intensification: [
    "Intensificazione dei processi",
    "Process intensification",
    "Prozessintensivierung",
  ],
  sustainability: [
    "Processi sostenibili",
    "Sustainable processes",
    "Nachhaltige Prozesse",
  ],
  about: ["Profilo", "About", "Über mich"],
  languages: ["Lingue", "Languages", "Sprachen"],
};

const sectionCopy = {
  it: {
    empty: "Non ci sono ancora articoli in italiano.",
    back: "Torna al portfolio",
    language: "Lingua",
  },
  en: {
    empty: "No articles in English yet.",
    back: "Back to portfolio",
    language: "Language",
  },
  de: {
    empty: "Noch keine Artikel auf Deutsch.",
    back: "Zurück zum Portfolio",
    language: "Sprache",
  },
};

const sectionIntros = {
  research: {
    it: {
      eyebrow: "Progetti di ricerca",
      description:
        "I progetti nei quali prende forma il mio lavoro di ricerca e di dottorato.",
    },
    en: {
      eyebrow: "Research projects",
      description:
        "The projects that shape my research and doctoral work.",
    },
    de: {
      eyebrow: "Forschungsprojekte",
      description:
        "Die Projekte, die meine Forschung und meine Promotion prägen.",
    },
  },
  intensification: {
    it: {
      eyebrow: "Ambito di ricerca",
      description:
        "Ripensare come le operazioni dei processi chimici vengono organizzate, integrate e collegate.",
    },
    en: {
      eyebrow: "Research area",
      description:
        "Rethinking how chemical process operations are organised, integrated, and connected.",
    },
    de: {
      eyebrow: "Forschungsbereich",
      description:
        "Neu denken, wie chemische Verfahrensschritte organisiert, integriert und miteinander verbunden werden.",
    },
  },
  sustainability: {
    it: {
      eyebrow: "Ambito di ricerca",
      description:
        "Innovazione e sostenibilità nell’ingegneria chimica, con attenzione a processi, energia e risorse.",
    },
    en: {
      eyebrow: "Research area",
      description:
        "Innovation and sustainability in chemical engineering, with attention to processes, energy, and resources.",
    },
    de: {
      eyebrow: "Forschungsbereich",
      description:
        "Innovation und Nachhaltigkeit im Chemieingenieurwesen mit Blick auf Prozesse, Energie und Ressourcen.",
    },
  },
  about: {
    it: {
      eyebrow: "Profilo professionale",
      description:
        "Il mio percorso accademico, dalla formazione al progetto di dottorato alla TU/e.",
    },
    en: {
      eyebrow: "Professional profile",
      description: "My academic path, from my education to my doctoral project at TU/e.",
    },
    de: {
      eyebrow: "Berufliches Profil",
      description:
        "Mein akademischer Weg, von meiner Ausbildung bis zu meinem Promotionsprojekt an der TU/e.",
    },
  },
  languages: {
    it: {
      eyebrow: "Profilo",
      description: "Italiano, inglese e tedesco come parte del mio percorso professionale.",
    },
    en: {
      eyebrow: "Profile",
      description: "Italian, English, and German as part of my professional path.",
    },
    de: {
      eyebrow: "Profil",
      description: "Italienisch, Englisch und Deutsch als Teil meines beruflichen Weges.",
    },
  },
};

const contactCopy = {
  it: {
    title: "Contatti",
    eyebrow: "Contatti",
    description:
      "Per contatti professionali, puoi scrivermi via email oppure consultare i miei profili LinkedIn e ORCID.",
    email: "Email",
    linkedin: "LinkedIn",
    orcid: "ORCID",
  },
  en: {
    title: "Contact",
    eyebrow: "Get in touch",
    description:
      "For professional enquiries, you can email me or view my LinkedIn and ORCID profiles.",
    email: "Email",
    linkedin: "LinkedIn",
    orcid: "ORCID",
  },
  de: {
    title: "Kontakt",
    eyebrow: "Kontakt",
    description:
      "Für berufliche Anfragen können Sie mir eine E-Mail schreiben oder meine Profile auf LinkedIn und ORCID aufrufen.",
    email: "E-Mail",
    linkedin: "LinkedIn",
    orcid: "ORCID",
  },
};

const contactDetails = {
  email: "beatrice.ceccanti@gmail.com",
  linkedin: "https://www.linkedin.com/in/beatrice-ceccanti-a524b0208",
  orcid: "https://orcid.org/0009-0004-1772-2947",
};

const projectCategoryCopy = {
  research: {
    it: "Progetti di ricerca",
    en: "Research projects",
    de: "Forschungsprojekte",
  },
  academic: {
    it: "Progetti accademici",
    en: "Academic projects",
    de: "Akademische Projekte",
  },
};

const projectPageCopy = {
  it: {
    empty: "Non ci sono ancora progetti in italiano.",
    sources: "Approfondimenti",
  },
  en: {
    empty: "No projects in English yet.",
    sources: "Further information",
  },
  de: {
    empty: "Noch keine Projekte auf Deutsch.",
    sources: "Weitere Informationen",
  },
};

const projectFocusCopy = {
  it: "Il mio focus di dottorato",
  en: "My PhD focus",
  de: "Mein Promotionsschwerpunkt",
};

const sectionResources = {
  about: {
    it: "Profilo accademico ufficiale",
    en: "Official academic profile",
    de: "Offizielles akademisches Profil",
  },
};

export function normalizeBasePath(value) {
  const trimmed = (value ?? "").trim();
  if (!trimmed || trimmed === "/") return "";
  if (trimmed.startsWith("//") || trimmed.includes("\\") || /\s/.test(trimmed)) {
    throw new Error(`Invalid PAGES_BASE_PATH: ${value}`);
  }
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const normalized = withLeadingSlash.replace(/\/+$/, "");
  if (normalized.includes("..") || /[?#]/.test(normalized)) {
    throw new Error(`Invalid PAGES_BASE_PATH: ${value}`);
  }
  return normalized;
}

const basePath = normalizeBasePath(process.env.PAGES_BASE_PATH);
export const siteUrl = (pathname = "/", targetBasePath = basePath) =>
  `${targetBasePath}${pathname}` || "/";

export function extractHome(source) {
  const prefix = "export const home=";
  const start = source.indexOf(prefix);
  if (start === -1) throw new Error("Unable to find the home HTML in app/home.ts");

  const literal = source.slice(start + prefix.length).trim().replace(/;\s*$/, "");
  return JSON.parse(literal);
}

export function rewriteRootUrls(html, targetBasePath = basePath) {
  return html.replace(
    /(\s(?:href|src)=["'])\/(?!\/)/g,
    (_match, attribute) => `${attribute}${targetBasePath}/`,
  );
}

export function serializeForScript(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function isIsoCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateArticles(value) {
  if (!Array.isArray(value)) throw new Error("content/articles.json must contain an array");

  return value.map((article, index) => {
    const location = `content/articles.json, item ${index + 1}`;
    if (!article || typeof article !== "object" || Array.isArray(article)) {
      throw new Error(`${location}: expected an object`);
    }
    if (!Object.hasOwn(sections, article.section)) {
      throw new Error(`${location}: invalid section`);
    }
    if (!supportedLanguages.includes(article.language)) {
      throw new Error(`${location}: language must be it, en or de`);
    }
    if (typeof article.title !== "string" || !article.title.trim()) {
      throw new Error(`${location}: title is required`);
    }
    if (typeof article.body !== "string" || !article.body.trim()) {
      throw new Error(`${location}: body is required`);
    }
    if (Object.hasOwn(article, "published") && typeof article.published !== "boolean") {
      throw new Error(`${location}: published must be a boolean`);
    }
    if (
      Object.hasOwn(article, "updated") &&
      (typeof article.updated !== "string" || !isIsoCalendarDate(article.updated))
    ) {
      throw new Error(`${location}: updated must be a valid date in YYYY-MM-DD format`);
    }

    return {
      section: article.section,
      language: article.language,
      title: article.title.trim(),
      body: article.body.trim(),
      published: article.published ?? true,
      updated: article.updated ?? "",
    };
  });
}

export function validateProjects(value) {
  if (!Array.isArray(value)) throw new Error("content/projects.json must contain an array");

  const projectKeys = new Set();
  const projects = value.map((project, index) => {
    const location = `content/projects.json, item ${index + 1}`;
    if (!project || typeof project !== "object" || Array.isArray(project)) {
      throw new Error(`${location}: expected an object`);
    }
    if (typeof project.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
      throw new Error(`${location}: slug must use lowercase letters, numbers and hyphens`);
    }
    if (!projectCategories.includes(project.category)) {
      throw new Error(`${location}: category must be research or academic`);
    }
    if (!supportedLanguages.includes(project.language)) {
      throw new Error(`${location}: language must be it, en or de`);
    }
    if (typeof project.title !== "string" || !project.title.trim()) {
      throw new Error(`${location}: title is required`);
    }
    if (typeof project.period !== "string" || !project.period.trim()) {
      throw new Error(`${location}: period is required`);
    }
    if (typeof project.body !== "string" || !project.body.trim()) {
      throw new Error(`${location}: body is required`);
    }
    if (Object.hasOwn(project, "focus") && typeof project.focus !== "string") {
      throw new Error(`${location}: focus must be a string`);
    }
    if (!Array.isArray(project.sources)) {
      throw new Error(`${location}: sources must be an array`);
    }

    const sources = project.sources.map((source, sourceIndex) => {
      const sourceLocation = `${location}, source ${sourceIndex + 1}`;
      if (!source || typeof source !== "object" || Array.isArray(source)) {
        throw new Error(`${sourceLocation}: expected an object`);
      }
      if (typeof source.label !== "string" || !source.label.trim()) {
        throw new Error(`${sourceLocation}: label is required`);
      }
      if (typeof source.url !== "string") {
        throw new Error(`${sourceLocation}: URL is required`);
      }
      let parsedUrl;
      try {
        parsedUrl = new URL(source.url);
      } catch {
        throw new Error(`${sourceLocation}: URL must be valid`);
      }
      if (parsedUrl.protocol !== "https:") {
        throw new Error(`${sourceLocation}: URL must use HTTPS`);
      }
      return { label: source.label.trim(), url: parsedUrl.href };
    });

    if (Object.hasOwn(project, "published") && typeof project.published !== "boolean") {
      throw new Error(`${location}: published must be a boolean`);
    }
    if (
      Object.hasOwn(project, "updated") &&
      (typeof project.updated !== "string" || !isIsoCalendarDate(project.updated))
    ) {
      throw new Error(`${location}: updated must be a valid date in YYYY-MM-DD format`);
    }

    const projectKey = `${project.slug}:${project.language}`;
    if (projectKeys.has(projectKey)) {
      throw new Error(`${location}: duplicate slug and language`);
    }
    projectKeys.add(projectKey);

    return {
      slug: project.slug,
      category: project.category,
      language: project.language,
      title: project.title.trim(),
      period: project.period.trim(),
      body: project.body.trim(),
      focus: project.focus?.trim() ?? "",
      sources,
      published: project.published ?? true,
      updated: project.updated ?? "",
    };
  });

  const projectGroups = new Map();
  for (const project of projects) {
    if (!projectGroups.has(project.slug)) {
      projectGroups.set(project.slug, {
        category: project.category,
        languages: new Set(),
      });
    }
    const group = projectGroups.get(project.slug);
    if (group.category !== project.category) {
      throw new Error(`content/projects.json: inconsistent category for ${project.slug}`);
    }
    group.languages.add(project.language);
  }

  for (const [slug, group] of projectGroups) {
    const missingLanguages = supportedLanguages.filter(
      (language) => !group.languages.has(language),
    );
    if (missingLanguages.length) {
      throw new Error(
        `content/projects.json: ${slug} is missing languages: ${missingLanguages.join(", ")}`,
      );
    }
  }

  return projects;
}

function makeSectionPage(slug, head, articles) {
  const pageArticles = articles
    .filter((article) => article.published && article.section === slug)
    .sort((a, b) => b.updated.localeCompare(a.updated));

  const pageHead = rewriteRootUrls(
    head
      .replace(
        /<title[^>]*>.*?<\/title>/s,
        `<title>${sections[slug][0]} · Beatrice Ceccanti</title>`,
      )
      .replace(
        /<meta name="description" content="[^"]*">/,
        `<meta name="description" content="${sectionIntros[slug].it.description}">`,
      ),
  );

  const script = `
const sectionNames=${serializeForScript(sections[slug])};
const copy=${serializeForScript(sectionCopy)};
const intro=${serializeForScript(sectionIntros[slug])};
const articles=${serializeForScript(pageArticles)};
const resourcesCopy=${serializeForScript(sectionResources[slug] ?? {})};
const languageIndexes={it:0,en:1,de:2};
const locale=document.getElementById('locale');
const articleList=document.getElementById('articles');

function renderArticles(language){
  articleList.replaceChildren();
  const visible=articles.filter(article=>article.language===language);
  if(!visible.length){
    const message=document.createElement('p');
    message.textContent=copy[language].empty;
    articleList.append(message);
    return;
  }
  visible.forEach(article=>{
    const item=document.createElement('article');
    item.className='article-item';
    const heading=document.createElement('h2');
    heading.textContent=article.title;
    const body=document.createElement('div');
    body.className='article-body';
    body.textContent=article.body;
    item.append(heading,body);
    articleList.append(item);
  });
}

function setLanguage(language){
  if(!copy[language]) language='it';
  document.documentElement.lang=language;
  locale.value=language;
  document.getElementById('heading').textContent=sectionNames[languageIndexes[language]];
  document.getElementById('eyebrow').textContent=intro[language].eyebrow;
  document.getElementById('description').textContent=intro[language].description;
  document.getElementById('back').textContent=copy[language].back;
  document.getElementById('locale-label').textContent=copy[language].language;
  const resourcesHeading=document.getElementById('resources-heading');
  if(resourcesHeading) resourcesHeading.textContent=resourcesCopy[language];
  document.title=sectionNames[languageIndexes[language]]+' · Beatrice Ceccanti';
  renderArticles(language);
  try{localStorage.setItem('portfolio-language',language)}catch(error){}
}

let language='it';
try{language=localStorage.getItem('portfolio-language')||'it'}catch(error){}
locale.addEventListener('change',event=>setLanguage(event.target.value));
setLanguage(language);
`;

  return `<!doctype html>
<html lang="it">
${pageHead}
<body>
  <header>
    <nav class="wrap" aria-label="Navigazione principale">
      <a class="brand" href="${siteUrl("/")}"><span>BC</span><b>Beatrice Ceccanti</b></a>
      <div class="section-nav">
        <a href="${siteUrl("/")}" id="back">Portfolio</a>
        <label class="locale"><span id="locale-label">Lingua</span><select id="locale"><option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option></select></label>
      </div>
    </nav>
  </header>
  <main class="article-wrap">
    <p class="eyebrow" id="eyebrow">${sectionIntros[slug].it.eyebrow}</p>
    <h1 id="heading">${sections[slug][0]}</h1>
    <p class="article-intro" id="description">${sectionIntros[slug].it.description}</p>
    <div id="articles" aria-live="polite"></div>
    ${
      slug === "about"
        ? `<aside class="section-resources" aria-labelledby="resources-heading">
      <h2 id="resources-heading">${sectionResources.about.it}</h2>
      <div class="section-resource-links">
        <a href="https://research.tue.nl/p/en/persons/beatrice-ceccanti">TU/e Research Portal</a>
      </div>
    </aside>`
        : ""
    }
  </main>
  <script>${script}</script>
</body>
</html>`;
}

function makeProjectsPage(head, projects) {
  const pageProjects = projects
    .filter((project) => project.published)
    .sort((a, b) => {
      const categoryDifference =
        projectCategories.indexOf(a.category) - projectCategories.indexOf(b.category);
      return categoryDifference || b.updated.localeCompare(a.updated);
    });

  const pageHead = rewriteRootUrls(
    head
      .replace(
        /<title[^>]*>.*?<\/title>/s,
        `<title>${sections.research[0]} · Beatrice Ceccanti</title>`,
      )
      .replace(
        /<meta name="description" content="[^"]*">/,
        `<meta name="description" content="${sectionIntros.research.it.description}">`,
      ),
  );

  const script = `
const sectionNames=${serializeForScript(sections.research)};
const copy=${serializeForScript(sectionCopy)};
const intro=${serializeForScript(sectionIntros.research)};
const projects=${serializeForScript(pageProjects)};
const categoryCopy=${serializeForScript(projectCategoryCopy)};
const categoryOrder=${serializeForScript(projectCategories)};
const projectCopy=${serializeForScript(projectPageCopy)};
const focusCopy=${serializeForScript(projectFocusCopy)};
const languageIndexes={it:0,en:1,de:2};
const locale=document.getElementById('locale');
const projectList=document.getElementById('projects');

function renderProjects(language){
  projectList.replaceChildren();
  const visible=projects.filter(project=>project.language===language);
  if(!visible.length){
    const message=document.createElement('p');
    message.textContent=projectCopy[language].empty;
    projectList.append(message);
    return;
  }

  categoryOrder.forEach(category=>{
    const grouped=visible.filter(project=>project.category===category);
    if(!grouped.length) return;

    const group=document.createElement('section');
    group.className='project-group';
    const groupHeading=document.createElement('h2');
    groupHeading.textContent=categoryCopy[category][language];
    const grid=document.createElement('div');
    grid.className='project-grid';

    grouped.forEach(project=>{
      const item=document.createElement('article');
      item.className='project-item';
      const period=document.createElement('p');
      period.className='project-period';
      period.textContent=project.period;
      const heading=document.createElement('h3');
      heading.textContent=project.title;
      const body=document.createElement('div');
      body.className='article-body';
      body.textContent=project.body;
      const details=document.createElement('div');
      details.className='project-details';
      details.append(body);

      if(project.focus){
        details.classList.add('has-focus');
        const focus=document.createElement('aside');
        focus.className='project-focus';
        const focusHeading=document.createElement('h4');
        focusHeading.textContent=focusCopy[language];
        const focusBody=document.createElement('p');
        focusBody.textContent=project.focus;
        focus.append(focusHeading,focusBody);
        details.append(focus);
      }

      item.append(period,heading,details);

      if(project.sources.length){
        const sourceList=document.createElement('div');
        sourceList.className='project-source-links';
        sourceList.setAttribute('role','group');
        sourceList.setAttribute('aria-label',projectCopy[language].sources);
        project.sources.forEach(source=>{
          const link=document.createElement('a');
          link.href=source.url;
          link.textContent=source.label;
          link.rel='noopener noreferrer';
          sourceList.append(link);
        });
        item.append(sourceList);
      }

      grid.append(item);
    });

    group.append(groupHeading,grid);
    projectList.append(group);
  });
}

function setLanguage(language){
  if(!copy[language]) language='it';
  document.documentElement.lang=language;
  locale.value=language;
  document.getElementById('heading').textContent=sectionNames[languageIndexes[language]];
  document.getElementById('eyebrow').textContent=intro[language].eyebrow;
  document.getElementById('description').textContent=intro[language].description;
  document.getElementById('back').textContent=copy[language].back;
  document.getElementById('locale-label').textContent=copy[language].language;
  document.title=sectionNames[languageIndexes[language]]+' · Beatrice Ceccanti';
  renderProjects(language);
  try{localStorage.setItem('portfolio-language',language)}catch(error){}
}

let language='it';
try{language=localStorage.getItem('portfolio-language')||'it'}catch(error){}
locale.addEventListener('change',event=>setLanguage(event.target.value));
setLanguage(language);
`;

  return `<!doctype html>
<html lang="it">
${pageHead}
<body>
  <header>
    <nav class="wrap" aria-label="Navigazione principale">
      <a class="brand" href="${siteUrl("/")}"><span>BC</span><b>Beatrice Ceccanti</b></a>
      <div class="section-nav">
        <a href="${siteUrl("/")}" id="back">Torna al portfolio</a>
        <label class="locale"><span id="locale-label">Lingua</span><select id="locale"><option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option></select></label>
      </div>
    </nav>
  </header>
  <main class="article-wrap">
    <p class="eyebrow" id="eyebrow">${sectionIntros.research.it.eyebrow}</p>
    <h1 id="heading">${sections.research[0]}</h1>
    <p class="article-intro" id="description">${sectionIntros.research.it.description}</p>
    <div id="projects" aria-live="polite"></div>
  </main>
  <script>${script}</script>
</body>
</html>`;
}

function makeContactPage(head) {
  const pageHead = rewriteRootUrls(
    head
      .replace(
        /<title[^>]*>.*?<\/title>/s,
        `<title>${contactCopy.it.title} · Beatrice Ceccanti</title>`,
      )
      .replace(
        /<meta name="description" content="[^"]*">/,
        `<meta name="description" content="${contactCopy.it.description}">`,
      ),
  );

  const script = `
const contacts=${serializeForScript(contactCopy)};
const copy=${serializeForScript(sectionCopy)};
const locale=document.getElementById('locale');
const navigationLabels={it:'Navigazione principale',en:'Main navigation',de:'Hauptnavigation'};

function setLanguage(language){
  if(!contacts[language]) language='it';
  document.documentElement.lang=language;
  locale.value=language;
  document.getElementById('heading').textContent=contacts[language].title;
  document.getElementById('eyebrow').textContent=contacts[language].eyebrow;
  document.getElementById('description').textContent=contacts[language].description;
  document.getElementById('email-label').textContent=contacts[language].email;
  document.getElementById('linkedin-label').textContent=contacts[language].linkedin;
  document.getElementById('orcid-label').textContent=contacts[language].orcid;
  document.getElementById('back').textContent=copy[language].back;
  document.getElementById('locale-label').textContent=copy[language].language;
  document.querySelector('nav').setAttribute('aria-label',navigationLabels[language]);
  document.title=contacts[language].title+' · Beatrice Ceccanti';
  try{localStorage.setItem('portfolio-language',language)}catch(error){}
}

let language='it';
try{language=localStorage.getItem('portfolio-language')||'it'}catch(error){}
locale.addEventListener('change',event=>setLanguage(event.target.value));
setLanguage(language);
`;

  return `<!doctype html>
<html lang="it">
${pageHead}
<body>
  <header>
    <nav class="wrap" aria-label="Navigazione principale">
      <a class="brand" href="${siteUrl("/")}"><span>BC</span><b>Beatrice Ceccanti</b></a>
      <div class="section-nav">
        <a href="${siteUrl("/")}" id="back">Torna al portfolio</a>
        <label class="locale"><span id="locale-label">Lingua</span><select id="locale"><option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option></select></label>
      </div>
    </nav>
  </header>
  <main class="article-wrap">
    <p class="eyebrow" id="eyebrow">${contactCopy.it.eyebrow}</p>
    <h1 id="heading">${contactCopy.it.title}</h1>
    <p class="article-intro" id="description">${contactCopy.it.description}</p>
    <address class="contact-list" id="contact-details">
      <div class="contact-item">
        <div class="contact-heading">
          <svg class="contact-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="3" y="5" width="18" height="14" rx="1.5"></rect>
            <path d="m4 7 8 6 8-6"></path>
          </svg>
          <h2 id="email-label">${contactCopy.it.email}</h2>
        </div>
        <a href="mailto:${contactDetails.email}">${contactDetails.email}</a>
      </div>
      <div class="contact-item">
        <div class="contact-heading">
          <svg class="contact-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <path d="M8 10v7M8 7.5v.01M11.5 17v-7m0 3c.8-2 4.5-2.2 4.5 1.2V17"></path>
          </svg>
          <h2 id="linkedin-label">${contactCopy.it.linkedin}</h2>
        </div>
        <a href="${contactDetails.linkedin}">linkedin.com/in/beatrice-ceccanti-a524b0208</a>
      </div>
      <div class="contact-item">
        <div class="contact-heading">
          <svg class="contact-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="9"></circle>
            <path d="M8.2 10v6M8.2 7.7v.01M11.5 10h2.1a3 3 0 0 1 0 6h-2.1z"></path>
          </svg>
          <h2 id="orcid-label">${contactCopy.it.orcid}</h2>
        </div>
        <a href="${contactDetails.orcid}">orcid.org/0009-0004-1772-2947</a>
      </div>
    </address>
  </main>
  <script>${script}</script>
</body>
</html>`;
}

export async function build() {
  const [homeSource, articleSource, projectSource] = await Promise.all([
    readFile(path.join(projectRoot, "app", "home.ts"), "utf8"),
    readFile(path.join(projectRoot, "content", "articles.json"), "utf8"),
    readFile(path.join(projectRoot, "content", "projects.json"), "utf8"),
  ]);
  const home = extractHome(homeSource);
  const articles = validateArticles(JSON.parse(articleSource));
  const projects = validateProjects(JSON.parse(projectSource));
  const headMatch = home.match(/<head>[\s\S]*?<\/head>/);
  if (!headMatch) throw new Error("Unable to find the home page head");

  const sharedHead = headMatch[0].replace(
    "</style>",
    `.article-wrap{width:min(900px,88%);margin:0 auto;padding:65px 0 90px}.article-wrap h1{font-size:clamp(38px,6vw,62px);line-height:1.08;letter-spacing:-2px;margin:14px 0 18px}.article-intro{color:var(--muted);margin:0 0 50px}.section-nav{display:flex;align-items:center;gap:28px}.section-nav>a{text-decoration:none}.section-nav>a:hover{text-decoration:underline}.article-item{border-top:2px solid var(--cobalt);padding:30px 0}.article-item h2{font-size:27px;line-height:1.2;font-weight:500;margin:0 0 18px}.article-body{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--muted)}.project-group+.project-group{margin-top:58px}.project-group>h2{font-size:30px;font-weight:500;letter-spacing:-.7px;margin:0 0 24px}.project-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}.project-item{border-top:3px solid var(--cobalt);background:white;padding:30px}.project-period{color:var(--cobalt);font-size:13px;font-weight:700;margin:0 0 30px}.project-item h3{font-size:27px;line-height:1.2;font-weight:500;margin:0 0 18px}.project-details.has-focus{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(220px,.85fr);gap:28px;align-items:start}.project-focus{border-left:3px solid var(--cobalt);padding-left:18px}.project-focus h4{font-size:13px;text-transform:uppercase;letter-spacing:1.2px;color:var(--cobalt);margin:0 0 12px}.project-focus p{color:var(--muted);margin:0}.project-source-links{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}.project-source-links a{border:1px solid var(--cobalt);color:var(--cobalt);padding:8px 14px;text-decoration:none}.project-source-links a:hover{background:var(--cobalt);color:white}.section-resources{border-top:1px solid #d8deed;margin-top:24px;padding-top:30px}.section-resources h2{font-size:18px;font-weight:500;margin:0 0 16px}.section-resource-links{display:flex;flex-wrap:wrap;gap:12px}.section-resource-links a{border:1px solid var(--cobalt);color:var(--cobalt);padding:9px 16px;text-decoration:none}.section-resource-links a:hover{background:var(--cobalt);color:white}.contact-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px;font-style:normal}.contact-item{border-top:3px solid var(--cobalt);background:white;padding:30px;overflow-wrap:anywhere}.contact-heading{display:flex;align-items:center;gap:12px;margin:0 0 28px}.contact-item h2{font-size:14px;text-transform:uppercase;letter-spacing:1.5px;color:var(--cobalt);margin:0}.contact-icon{width:27px;height:27px;flex:none;color:var(--cobalt);fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.8}.contact-item a{font-size:clamp(17px,2.4vw,23px);text-underline-offset:5px}@media(max-width:750px){.section-nav{width:100%;justify-content:space-between;gap:15px}.article-wrap{padding:45px 0 65px}.article-wrap h1{letter-spacing:-1px}.article-intro{margin-bottom:35px}.project-grid{grid-template-columns:1fr}.project-item{padding:26px}.project-details.has-focus{grid-template-columns:1fr}.contact-list{grid-template-columns:1fr}.contact-item{padding:26px}}</style>`,
  );

  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await cp(path.join(projectRoot, "public"), outputDirectory, { recursive: true });
  await writeFile(path.join(outputDirectory, "index.html"), rewriteRootUrls(home), "utf8");
  await writeFile(path.join(outputDirectory, ".nojekyll"), "", "utf8");

  await Promise.all([
    ...Object.keys(sections)
      .filter((slug) => !["research", "languages"].includes(slug))
      .map(async (slug) => {
        const directory = path.join(outputDirectory, "section", slug);
        await mkdir(directory, { recursive: true });
        await writeFile(
          path.join(directory, "index.html"),
          makeSectionPage(slug, sharedHead, articles),
          "utf8",
        );
      }),
    (async () => {
      const directory = path.join(outputDirectory, "section", "projects");
      await mkdir(directory, { recursive: true });
      await writeFile(
        path.join(directory, "index.html"),
        makeProjectsPage(sharedHead, projects),
        "utf8",
      );
    })(),
    (async () => {
      const directory = path.join(outputDirectory, "section", "contacts");
      await mkdir(directory, { recursive: true });
      await writeFile(
        path.join(directory, "index.html"),
        makeContactPage(sharedHead),
        "utf8",
      );
    })(),
  ]);

  console.log(
    `Static site built in ${path.relative(projectRoot, outputDirectory)}${basePath ? ` (base path: ${basePath})` : ""}`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === modulePath) {
  await build();
}
