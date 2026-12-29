import type { Dictionary } from "../types/dictionary";

export const es: Dictionary = {
  identity: {
    name: "Hector Arrechea",
    tagline: "Software y seguridad. Santander, España.",
  },
  meta: {
    pages: {
      home: {
        title: "Hector Arrechea, ingeniero de software y seguridad",
        description:
          "Hector Arrechea, ingeniero informático con máster en Ciberseguridad, en Santander, España. Servicios backend, integraciones, aplicaciones web, plugins de Moodle y código abierto.",
      },
      projects: {
        title: "Proyectos · Hector Arrechea",
        description:
          "Librerías, herramientas de terminal y skills para agentes de código abierto de Hector Arrechea, con su documentación y sus comandos de instalación.",
      },
      packages: {
        title: "Paquetes · Hector Arrechea",
        description:
          "Todos los paquetes y skills que Hector Arrechea ha publicado o ayuda a mantener: versión, licencia, comandos de instalación, documentación y dónde encontrar cada uno.",
      },
      security: {
        title: "Seguridad · Hector Arrechea",
        description:
          "Estudios, titulaciones y docencia en ciberseguridad de Hector Arrechea, y cómo se nota la seguridad en su código.",
      },
      about: {
        title: "Sobre mí · Hector Arrechea",
        description:
          "Quién es Hector Arrechea: ingeniero informático en Santander, investigación, estudios y organizaciones.",
      },
    },
    ogImageAlt: "Hector Arrechea, ingeniero de software y seguridad.",
  },
  header: {
    skipToContent: "Saltar al contenido",
    navigation: "Secciones",
    language: "Idioma",
    darkTheme: "Tema oscuro",
    menu: "Menú",
  },
  nav: {
    projects: "Proyectos",
    packages: "Paquetes",
    security: "Seguridad",
    about: "Sobre mí",
    contact: "Contacto",
  },
  hero: {
    kicker: "Ingeniero de software · Seguridad",
    title: ["Construyo software", "seguro y fiable,", "de la primera idea", "a producción."],
    accent: "seguro y fiable",
    lead: "Soy Hector Arrechea, ingeniero informático con un máster en Ciberseguridad, en Santander, España. Desarrollo servicios backend, integraciones entre sistemas, aplicaciones web y plugins de Moodle, y los llevo a producción con Docker y CI/CD.",
    projects: "Ver proyectos",
  },
  home: {
    selected: "Proyectos destacados",
    allProjects: "Todos los proyectos",
    securityLink: "Más sobre seguridad",
  },
  terminal: {
    label: "Una ejecución de Octoform",
    tabs: "Ficheros y salida de Octoform",
    output: "Contenido de",
    caption: "Primero el plan, después se aplica lo que apruebas. De los tests de",
    captionLink: "Octoform",
  },
  areas: {
    development: {
      title: "Desarrollo",
      text: "Librerías de TypeScript y herramientas de terminal en npm, y plugins de Moodle en Didactika.",
    },
    security: {
      title: "Seguridad",
      text: "Máster en Ciberseguridad, auditor ISO 27001 y profesor de Ciberinteligencia.",
    },
    research: {
      title: "Investigación y docencia",
      text: "Investigador en CITICAN, doctorado recién empezado y un artículo en coautoría en Sensors.",
    },
  },
  projects: {
    title: "Proyectos",
    intro: "Librerías, herramientas de terminal y skills para agentes que hago o ayudo a hacer.",
    filter: "Mostrar",
    all: "Todos",
    filters: {
      governance: "Gobierno",
      events: "Eventos",
      data: "APIs y datos",
      moodle: "Moodle",
      skills: "Skills de agentes",
    },
    sentences: {
      octoform:
        "Describes tus organizaciones y repositorios de GitHub en un fichero YAML, revisas el plan y aplicas solo lo que apruebas.",
      kitsuform:
        "La misma idea para GitLab: enseña en qué difieren tus grupos y proyectos de un fichero YAML y aplica lo que has revisado.",
      octoformAction:
        "Muestra el plan en la pull request que cambia tu política, sin aplicar nada.",
      resilientmqCore:
        "Eventos de RabbitMQ con confirmación del publicador, reintentos limitados, cola de mensajes muertos y outbox transaccional.",
      mongooseConnector: "El almacén para MongoDB, con Mongoose.",
      prismaConnector: "El almacén para PostgreSQL, MySQL, MariaDB y SQLite, con Prisma.",
      httpResponseClient:
        "Tu servidor lanza errores HTTP tipados y el código que llama a la API recibe esos mismos errores.",
      prismaAutoread:
        "Con una sola declaración tienes endpoints de búsqueda sobre un modelo de Prisma, con filtros, orden y paginación.",
      prismaEntity:
        "Entidades Active Record, un constructor de consultas y operaciones por lotes sobre Prisma.",
      moodleClient:
        "Llama a los servicios web de Moodle desde TypeScript y convierte los errores que devuelve el sitio en errores de verdad.",
      moodlePlugins:
        "Los plugins de Moodle que desarrollamos en Didactika, con toda su documentación junta.",
    },
    skills: {
      rupFlow:
        "Convierte requisitos en documentación RUP básica con diagramas PlantUML, con cualquier agente de código.",
      rupFlowPro:
        "El flujo RUP completo: modelo de dominio, diseño y trazabilidad, de los documentos al código y al revés.",
      sharedgraph:
        "Construye una vez el grafo de código de un proyecto y lo comparte por Git, para que cualquier equipo o agente lo consulte.",
    },
    bundles: { resilientmqConnectors: "Conectores de ResilientMQ" },
    roles: {
      author: "Autor",
      leadContributor: "Colaborador principal",
      contributor: "Colaborador",
      cofounder: "Cofundador de Didactika",
    },
    documentation: "Docs",
    code: "Código",
    agensiFree: "Gratis en Agensi",
    agensiPaid: "Comprar en Agensi",
    pluginsName: "Plugins de Didactika",
    copyInstallOf: "Copiar el comando de instalación de",
    copied: "Copiado",
    copyFailed: "No se ha copiado",
  },
  packages: {
    title: "Paquetes",
    intro: "Los paquetes y skills que hago o ayudo a hacer, y dónde conseguir cada uno.",
    all: "Todos los paquetes",
    groups: {
      governance: "Gobierno",
      events: "Mensajería y eventos",
      data: "Datos y errores",
      skills: "Skills para agentes de código",
    },
    details: "Ficha",
    whereTitle: "Dónde encontrarlo",
    whereIntro: "Lo que está publicado hoy, paquete a paquete.",
    packageColumn: "Paquete",
    notPublished: "No publicado",
    on: "en",
    facts: { version: "Versión", license: "Licencia", role: "Mi papel", requires: "Requiere" },
    proprietary: "Propietaria",
    install: "Instalación",
    agensiNote: "rup-flow Pro es de pago. Consigue el ZIP en Agensi y descomprímelo.",
    documentation: "Documentación",
    docLabels: {
      overview: "Resumen",
      getStarted: "Primeros pasos",
      firstUse: "Primer uso",
      guides: "Guías",
      codingAgents: "Agentes de código",
      frameworks: "Frameworks",
      troubleshooting: "Solución de problemas",
      reference: "Referencia",
      architecture: "Arquitectura",
      changelog: "Cambios",
      readme: "README",
      compare: "Gratis y Pro",
      documentationSet: "Conjunto documental",
      getPro: "Conseguir Pro",
    },
    related: "Relacionados",
    previous: "Anterior",
    next: "Siguiente",
    pager: "Más paquetes",
    pageDescription: "Comandos de instalación, versión, licencia y documentación.",
    pluginsTitle: "Plugins de Moodle",
    pluginsIntro: "Plugins que hacemos en Didactika y que tienen versión publicada y documentación.",
    pluginColumn: "Plugin",
    docsColumn: "Docs",
    releasesColumn: "Versiones",
    releases: "GitHub",
    pluginNames: {
      delegateAccount: "Cuentas delegadas",
      serviceManager: "Gestor de servicios",
      autograder: "Autocalificador",
      autograderReport: "Informe del autocalificador",
      extendedNav: "Navegación ampliada",
      modOverrides: "Excepciones de actividad",
      multiDash: "Varios paneles",
      smartUrl: "Smart URL",
      youtubePlayer: "Reproductor para YouTube",
      bunnyPlayer: "Reproductor de Bunny Stream",
      courseUrls: "Enlaces del curso",
      identifiers: "Identificadores bibliográficos",
    },
    pluginSentences: {
      delegateAccount: "Deja que las personas que elijas entren como otras cuentas, solo cuando y el tiempo que permitas.",
      serviceManager: "Crea y gestiona servicios web a partir de esquemas YAML versionados.",
      autograder: "Califica las actividades completadas que ningún docente ha calificado.",
      autograderReport: "Muestra lo que Autograder decidió para cada estudiante.",
      extendedNav: "Da forma a las navegaciones de Moodle y mantiene a cada usuario en sus páginas.",
      modOverrides: "Excepciones de fechas por usuario y grupo en foros y talleres.",
      multiDash: "Varios paneles según rol, cohorte o nombre, y cómo cambiar entre ellos.",
      smartUrl: "Una actividad de URL que muestra el recurso dentro de Moodle y lo describe.",
      youtubePlayer: "Reproduce enlaces de YouTube en Smart URL con el reproductor de privacidad mejorada.",
      bunnyPlayer: "Reproduce vídeos de Bunny Stream en Smart URL.",
      courseUrls: "Crea una Smart URL desde una actividad de URL que ya tiene el curso.",
      identifiers: "Añade a Smart URL un tipo de campo ISBN.",
    },
    sitesTitle: "Webs de documentación",
    sitesIntro: "Guías, referencia y arquitectura, en inglés y en español.",
    portalName: "Documentación de Didactika",
    portalSentence: "Plugins de Moodle, paquetes de npm y servicios, por versión.",
  },
  visuals: {
    plan: {
      label: "Cómo aplica Octoform un cambio",
      steps: [
        { name: "octoform.yml", detail: "lo que quieres" },
        { name: "plan", detail: "solo lectura" },
        { name: "apply", detail: "cuando dices sí" },
      ],
      blocked: "Un ajuste que no puede leer se marca como bloqueado, no se adivina.",
    },
    retry: {
      label: "Qué le pasa a un evento",
      queue: "cola",
      consumer: "consumidor",
      delivered: "hecho",
      publish: { when: "publica", name: "outbox transaccional", detail: "confirmado" },
      paths: [
        { when: "falla", name: "cola de reintento", detail: "espera y vuelve" },
        { when: "último intento", name: "mensajes muertos", detail: "confirmado antes del ack" },
      ],
    },
    errors: {
      label: "Un error, tipado en los dos lados",
      server: "servidor",
      wire: "404 application/problem+json",
      client: "cliente",
      typed: "params.id tiene tipo",
    },
    model: {
      requirement:
        "Un cliente puede hacer un pedido de uno o varios productos. Un pedido tiene al menos una línea.",
      alt: "Modelo de dominio que dibuja rup-flow, en inglés: un cliente (Customer) se relaciona con un pedido (Order); el pedido se compone de líneas (OrderLine) y tiene una dirección (Address); cada línea remite a un producto (Product).",
    },
  },
  security: {
    title: "Seguridad",
    intro: "Lo que he estudiado y enseño, y dónde puedes comprobarlo en el código.",
    credentials: "Titulaciones y docencia",
    practice: "Cómo se nota en mi código",
    proofs: {
      plan: {
        title: "Nada se escribe sin verlo",
        text: "Octoform enseña un plan y pregunta antes de escribir. Un estado que no puede leer bloquea el cambio.",
      },
      provenance: {
        title: "Paquetes con procedencia",
        text: "Octoform, Kitsuform y http-response-client se publican en npm desde CI, con procedencia verificable.",
      },
      deadLetter: {
        title: "Los eventos fallidos se conservan",
        text: "En ResilientMQ acaban en una cola de mensajes muertos, confirmados allí antes de dar por recibido el original.",
      },
      reporting: {
        title: "Una vía privada para avisar",
        text: "Octoform recibe avisos de vulnerabilidades en privado y publica su política de seguridad.",
      },
    },
  },
  aboutIntro: "Ingeniero informático en Santander, España.",
  background: {
    title: "Trayectoria",
    research: "Investigación",
    studies: "Estudios",
    organizations: "Organizaciones",
  },
  entries: {
    degree: {
      title: "Grado en Ingeniería Informática",
      detail: "Universidad Europea del Atlántico",
    },
    masters: { title: "Máster en Ciberseguridad", detail: "UNIR" },
    iso27001: { title: "Auditor ISO 27001", detail: "Gestión de la seguridad de la información" },
    ismsForum: { title: "Especialista en ciberseguridad", detail: "ISMS Forum" },
    article: {
      title:
        "Development of a Machine Learning-Based Predictive Model and Clinically Oriented Web Application for 30-Day Mortality Following Cardiac Surgery",
      detail: "Artículo en coautoría en Sensors, 2026",
    },
    phd: {
      title: "Doctorado, recién empezado",
      detail:
        "Universidad Europea del Atlántico. Aseguramiento de la calidad y auditoría continua en arquitecturas dirigidas por eventos.",
    },
    citican: { title: "Investigador", detail: "CITICAN" },
    cyberintelligence: {
      title: "Doy clase de Ciberinteligencia",
      detail: "Los materiales del curso son públicos",
    },
  },
  organizations: {
    didactika:
      "Cofundador. Plugins de Moodle, librerías de TypeScript y servicios de backend, como código abierto.",
    resilientmq: "Autor. Una librería de RabbitMQ para Node.js y sus conectores de almacenamiento.",
  },
  about: {
    title: "Sobre mí",
    portraitAlt: "Hector Arrechea",
    paragraphs: [
      "Soy ingeniero informático y llevo cinco años desarrollando software. Estudié en la Universidad Europea del Atlántico e hice un máster en Ciberseguridad en la UNIR.",
      "Prefiero aprender un trabajo haciéndolo que leyendo sobre él, y voy a buscar los problemas que no salieron a la primera. Casi todo esto lo aprendí equivocándome primero.",
      "Trabajo mejor con gente alrededor y donde una idea se puede probar en lugar de discutirla. No me importa liderar cuando un proyecto necesita que alguien lo haga.",
    ],
  },
  contact: {
    title: "Contacto",
    headline: "¿Quieres construir algo conmigo o has encontrado un fallo?",
    text: "Búscame en LinkedIn o abre una incidencia en el repositorio, en GitHub.",
  },
  footer: {
    line: "Software y seguridad. Santander, España.",
    projects: "Proyectos",
    documentation: "Documentación",
    elsewhere: "En otros sitios",
    source: "Código fuente",
    support: "Apóyame en Ko-fi",
  },
  notFound: {
    title: "404: página no encontrada",
    text: "No hay nada en esta dirección.",
    home: "Volver a la portada",
  },
};
