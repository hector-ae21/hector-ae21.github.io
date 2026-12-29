import type { Dictionary } from "../types/dictionary";

export const en: Dictionary = {
  identity: {
    name: "Hector Arrechea",
    tagline: "Software and security. Santander, Spain.",
  },
  meta: {
    pages: {
      home: {
        title: "Hector Arrechea, software engineer and security",
        description:
          "Hector Arrechea, computer engineer with a master's in cybersecurity, in Santander, Spain. Backend services, integrations, web applications, Moodle plugins and open source.",
      },
      projects: {
        title: "Projects · Hector Arrechea",
        description:
          "Open-source libraries, command-line tools and agent skills by Hector Arrechea, with their documentation and install commands.",
      },
      packages: {
        title: "Packages · Hector Arrechea",
        description:
          "Every package and skill Hector Arrechea has published or helps maintain: version, license, install commands, documentation and where to find each one.",
      },
      security: {
        title: "Security · Hector Arrechea",
        description:
          "Cybersecurity studies, credentials and teaching of Hector Arrechea, and how security shows in his code.",
      },
      about: {
        title: "About · Hector Arrechea",
        description:
          "Who Hector Arrechea is: computer engineer in Santander, research, studies and organizations.",
      },
    },
    ogImageAlt: "Hector Arrechea, software engineer and security.",
  },
  header: {
    skipToContent: "Skip to content",
    navigation: "Sections",
    language: "Language",
    darkTheme: "Dark theme",
    menu: "Menu",
  },
  nav: {
    projects: "Projects",
    packages: "Packages",
    security: "Security",
    about: "About",
    contact: "Contact",
  },
  hero: {
    kicker: "Software engineer · Security",
    title: ["I build software that is", "secure and reliable,", "from the first idea", "to production."],
    accent: "secure and reliable",
    lead: "I'm Hector Arrechea, a computer engineer with a master's in cybersecurity, based in Santander, Spain. I build backend services, integrations between systems, web applications and Moodle plugins, and take them to production with Docker and CI/CD.",
    projects: "See projects",
  },
  home: {
    selected: "Selected projects",
    allProjects: "All projects",
    securityLink: "More on security",
  },
  terminal: {
    label: "A run of Octoform",
    tabs: "Octoform files and output",
    output: "Contents of",
    caption: "Plan first, then apply what you approve. From the tests of",
    captionLink: "Octoform",
  },
  areas: {
    development: {
      title: "Development",
      text: "TypeScript libraries and command-line tools on npm, and Moodle plugins at Didactika.",
    },
    security: {
      title: "Security",
      text: "Master's in cybersecurity, ISO 27001 auditor, and I teach Cyberintelligence.",
    },
    research: {
      title: "Research and teaching",
      text: "Researcher at CITICAN, a PhD just started and a co-authored article in Sensors.",
    },
  },
  projects: {
    title: "Projects",
    intro: "Libraries, command-line tools and agent skills that I build or help build.",
    filter: "Show",
    all: "All",
    filters: {
      governance: "Governance",
      events: "Events",
      data: "APIs and data",
      moodle: "Moodle",
      skills: "Agent skills",
    },
    sentences: {
      octoform:
        "Describe your GitHub organizations and repositories in one YAML file, review the plan, and apply only what you approve.",
      kitsuform:
        "The same idea for GitLab: it shows where your groups and projects differ from a YAML file and applies what you reviewed.",
      octoformAction:
        "Shows the plan in the pull request that changes your policy, without applying anything.",
      resilientmqCore:
        "RabbitMQ events with publisher confirms, bounded retries, a dead-letter queue and a transactional outbox.",
      mongooseConnector: "The store for MongoDB, through Mongoose.",
      prismaConnector: "The store for PostgreSQL, MySQL, MariaDB and SQLite, through Prisma.",
      httpResponseClient:
        "Your server throws typed HTTP errors and the code calling the API gets the same errors back.",
      prismaAutoread:
        "One declaration gives you search endpoints over a Prisma model, with filtering, sorting and pagination.",
      prismaEntity:
        "Active Record entities, a query builder and batch operations on top of Prisma.",
      moodleClient:
        "Calls Moodle web services from TypeScript and turns the errors the site reports into real errors.",
      moodlePlugins: "The Moodle plugins we build at Didactika, documented in one place.",
    },
    skills: {
      rupFlow:
        "Turns requirements into basic RUP documentation with PlantUML diagrams, with any AI coding agent.",
      rupFlowPro:
        "The complete RUP workflow: domain model, design and traceability, from documents to code and back.",
      sharedgraph:
        "Builds a code graph of a project once and shares it through Git, so every computer and agent can query it.",
    },
    bundles: { resilientmqConnectors: "ResilientMQ connectors" },
    roles: {
      author: "Author",
      leadContributor: "Lead contributor",
      contributor: "Contributor",
      cofounder: "Co-founder of Didactika",
    },
    documentation: "Docs",
    code: "Code",
    agensiFree: "Free on Agensi",
    agensiPaid: "Buy on Agensi",
    pluginsName: "Didactika plugins",
    copyInstallOf: "Copy install command of",
    copied: "Copied",
    copyFailed: "Not copied",
  },
  packages: {
    title: "Packages",
    intro: "The packages and skills I build or help build, and where to get each one.",
    all: "All packages",
    groups: {
      governance: "Governance",
      events: "Messaging and events",
      data: "Data and errors",
      skills: "Skills for coding agents",
    },
    details: "Details",
    whereTitle: "Where to find it",
    whereIntro: "What is published today, for each package.",
    packageColumn: "Package",
    notPublished: "Not published",
    on: "on",
    facts: { version: "Version", license: "License", role: "My role", requires: "Requires" },
    proprietary: "Proprietary",
    install: "Install",
    agensiNote: "rup-flow Pro is paid. Get the ZIP on Agensi, then unzip it.",
    documentation: "Documentation",
    docLabels: {
      overview: "Overview",
      getStarted: "Get started",
      firstUse: "First use",
      guides: "Guides",
      codingAgents: "Coding agents",
      frameworks: "Frameworks",
      troubleshooting: "Troubleshooting",
      reference: "Reference",
      architecture: "Architecture",
      changelog: "Changelog",
      readme: "README",
      compare: "Free and Pro",
      documentationSet: "Documentation set",
      getPro: "Get Pro",
    },
    related: "Related",
    previous: "Previous",
    next: "Next",
    pager: "More packages",
    pageDescription: "Install commands, version, license and documentation.",
    pluginsTitle: "Moodle plugins",
    pluginsIntro: "Plugins we build at Didactika that have a release and documentation.",
    pluginColumn: "Plugin",
    docsColumn: "Docs",
    releasesColumn: "Releases",
    releases: "GitHub",
    pluginNames: {
      delegateAccount: "Delegate account",
      serviceManager: "Service manager",
      autograder: "Autograder",
      autograderReport: "Autograder report",
      extendedNav: "Extended navigation",
      modOverrides: "Activity overrides",
      multiDash: "Multiple dashboards",
      smartUrl: "Smart URL",
      youtubePlayer: "Player for YouTube",
      bunnyPlayer: "Bunny Stream player",
      courseUrls: "Course links",
      identifiers: "Bibliographic identifiers",
    },
    pluginSentences: {
      delegateAccount: "Lets chosen people log in as other accounts, only when and for as long as you allow it.",
      serviceManager: "Creates and manages web services from versioned YAML schemas.",
      autograder: "Grades completed activities that no teacher has graded.",
      autograderReport: "Shows what Autograder decided for every student.",
      extendedNav: "Shapes every navigation of Moodle and keeps users on the pages meant for them.",
      modOverrides: "Date overrides by user and group for forums and workshops.",
      multiDash: "Several dashboards by role, cohort or name, and a way to change between them.",
      smartUrl: "A URL activity that shows the resource inside Moodle and describes it.",
      youtubePlayer: "Plays YouTube links in Smart URL with the privacy-enhanced player.",
      bunnyPlayer: "Plays Bunny Stream videos in Smart URL.",
      courseUrls: "Creates a Smart URL from a URL activity the course already has.",
      identifiers: "Adds an ISBN field type to Smart URL.",
    },
    sitesTitle: "Documentation sites",
    sitesIntro: "Guides, reference and architecture, in English and Spanish.",
    portalName: "Didactika Docs",
    portalSentence: "Moodle plugins, npm packages and services, by version.",
  },
  visuals: {
    plan: {
      label: "How Octoform applies a change",
      steps: [
        { name: "octoform.yml", detail: "what you intend" },
        { name: "plan", detail: "read only" },
        { name: "apply", detail: "after you say yes" },
      ],
      blocked: "A setting it cannot read is reported as blocked, not guessed.",
    },
    retry: {
      label: "What happens to an event",
      queue: "queue",
      consumer: "consumer",
      delivered: "done",
      publish: { when: "publish", name: "transactional outbox", detail: "publisher confirm" },
      paths: [
        { when: "fails", name: "retry queue", detail: "waits, then goes back" },
        { when: "last try", name: "dead-letter queue", detail: "confirmed before the ack" },
      ],
    },
    errors: {
      label: "One error, typed on both sides",
      server: "server",
      wire: "404 application/problem+json",
      client: "client",
      typed: "params.id is typed",
    },
    model: {
      requirement:
        "A customer can place an order for one or more products. An order has at least one line.",
      alt: "Domain model drawn by rup-flow: a Customer is linked to an Order; an Order is composed of OrderLines and has an Address; each OrderLine refers to a Product.",
    },
  },
  security: {
    title: "Security",
    intro: "What I have studied and teach, and where you can check it in the code.",
    credentials: "Credentials and teaching",
    practice: "How it shows in my code",
    proofs: {
      plan: {
        title: "Nothing is written unseen",
        text: "Octoform shows a plan and asks before writing. A state it cannot read blocks the change.",
      },
      provenance: {
        title: "Packages with provenance",
        text: "Octoform, Kitsuform and http-response-client are published to npm from CI, with provenance.",
      },
      deadLetter: {
        title: "Failed events are kept",
        text: "In ResilientMQ they end in a dead-letter queue, confirmed there before the original is acknowledged.",
      },
      reporting: {
        title: "A private way to report",
        text: "Octoform takes vulnerability reports in private, with a published security policy.",
      },
    },
  },
  aboutIntro: "Computer engineer in Santander, Spain.",
  background: {
    title: "Background",
    research: "Research",
    studies: "Studies",
    organizations: "Organizations",
  },
  entries: {
    degree: {
      title: "Degree in Computer Engineering",
      detail: "Universidad Europea del Atlántico",
    },
    masters: { title: "Master's in Cybersecurity", detail: "UNIR" },
    iso27001: { title: "ISO 27001 auditor", detail: "Information security management" },
    ismsForum: { title: "Cybersecurity specialist", detail: "ISMS Forum" },
    article: {
      title:
        "Development of a Machine Learning-Based Predictive Model and Clinically Oriented Web Application for 30-Day Mortality Following Cardiac Surgery",
      detail: "Co-authored article in Sensors, 2026",
    },
    phd: {
      title: "PhD, just started",
      detail:
        "Universidad Europea del Atlántico. Quality assurance and continuous auditing in event-driven architectures.",
    },
    citican: { title: "Researcher", detail: "CITICAN" },
    cyberintelligence: {
      title: "I teach Cyberintelligence",
      detail: "Course materials are public, written in Spanish",
    },
  },
  organizations: {
    didactika:
      "Co-founder. Moodle plugins, TypeScript libraries and backend services, as open source.",
    resilientmq: "Author. A RabbitMQ library for Node.js and its storage connectors.",
  },
  about: {
    title: "About",
    portraitAlt: "Hector Arrechea",
    paragraphs: [
      "I'm a computer engineer and have been building software for five years. I studied at Universidad Europea del Atlántico and did a master's in cybersecurity at UNIR.",
      "I would rather learn a job by doing it than by reading about it, and I go looking for the problems that did not work the first time. I learned most of this by getting it wrong first.",
      "I work best with people around and where an idea can be tried instead of argued about. I'm happy to lead when a project needs someone to.",
    ],
  },
  contact: {
    title: "Contact",
    headline: "Want to work on something, or found a bug?",
    text: "Find me on LinkedIn, or open an issue in the repository on GitHub.",
  },
  footer: {
    line: "Software and security. Santander, Spain.",
    projects: "Projects",
    documentation: "Documentation",
    elsewhere: "Elsewhere",
    source: "Source code",
    support: "Support me on Ko-fi",
  },
  notFound: {
    title: "404: page not found",
    text: "There is nothing at this address.",
    home: "Back to the home page",
  },
};
