export type Lang = 'es' | 'en';

export const profile = {
  name: 'Marcos Luque Montiel',
  email: 'marluqmon8@gmail.com',
  linkedin: 'https://www.linkedin.com/in/marcos-luque-montiel-9202b93b1',
  github: 'https://github.com/maarcoos8',
  role: ['Backend & Full-Stack Developer', 'Java · Python'],
};

export const cvs = {
  es: { lang: 'es', label: 'Español', href: '/cv/Marcos_Luque_Montiel_CV_ES.pdf' },
  en: { lang: 'en', label: 'English', href: '/cv/Marcos_Luque_Montiel_CV_EN.pdf' },
};

const es = {
  title: 'Marcos Luque Montiel · Backend & Full-Stack Developer',
  description:
    'Desarrollador backend y full-stack en Málaga. Java, Python, FastAPI y Spring Boot. Proyectos, experiencia y contacto.',
  skip: 'Saltar al contenido',
  home: '/',
  other: { href: '/en/', label: 'English', short: 'EN', lang: 'en' },
  theme: 'Cambiar entre modo claro y oscuro',
  menu: 'Menú',
  nav: [
    ['proyectos', 'Proyectos'],
    ['experiencia', 'Experiencia'],
    ['sobre-mi', 'Sobre mí'],
    ['contacto', 'Contacto'],
  ],
  hero: {
    looking: 'Busco un puesto junior. Málaga, España.',
    line: 'Construyo backends que resuelven problemas reales, desde un CRM que un equipo usa a diario hasta recomendaciones con IA.',
    projects: 'Ver proyectos',
    projectsHref: '#proyectos',
    cv: 'Descargar CV',
    contact: 'Contacto',
    contactHref: '#contacto',
  },
  projects: { title: 'Proyectos', did: 'Qué hice', stack: 'Tecnologías', newTab: 'se abre en otra pestaña', zoom: 'Ampliar', viewer: 'Visor de capturas', prev: 'Captura anterior', next: 'Captura siguiente', close: 'Cerrar', flow: 'Cómo pasó de Access al CRM', others: 'Otros proyectos' },
  experience: {
    title: 'Experiencia y formación',
    jobs: [
      {
        role: 'Desarrollador de software freelance',
        place: 'Club Holidays Benalmádena',
        dates: 'abr 2026 – actualidad',
        text: 'Desarrollé en solitario un CRM a medida con Python, FastAPI y PostgreSQL. Lo desplegué en el servidor local del cliente, migré sus datos desde Microsoft Access y su equipo lo usa a diario.',
      },
      {
        role: 'Backend Developer (prácticas)',
        place: 'NTT DATA',
        dates: 'abr – sep 2026',
        text: 'Desarrollo backend y mantenimiento de portales web corporativos con Drupal. Participé en migraciones de datos y páginas, creé recetas de configuración y programé módulos a medida para ampliar la lógica de negocio y las funciones del sistema.',
      },
    ],
    education: 'Formación',
    degree: { title: 'Grado en Ingeniería del Software', place: 'Universidad de Málaga', dates: '2022 – 2026' },
    certs: 'Certificaciones',
    certList: ['GenAI Academy (NTT DATA): White Belt y Yellow Belt, niveles 1 y 2', 'AWS Certified Cloud Practitioner'],
    languages: 'Idiomas',
    languageList: ['Español nativo', 'Inglés B2'],
  },
  about: {
    title: 'Sobre mí',
    photoAlt: 'Retrato de Marcos Luque',
    text: [
      'Soy Marcos, ingeniero de software de Málaga. Me gusta construir backends que resuelvan problemas reales.',
      'Trabajo con IA de forma estructurada: divido el trabajo en sesiones, la IA propone un plan y yo lo reviso. Después se ejecuta, y leo el código antes de aceptarlo.',
    ],
    tech: 'Tecnologías',
    groups: [
      ['Backend', 'Java, Spring Boot, JPA, Python, FastAPI, SQLAlchemy'],
      ['IA y datos', 'Gemini API, embeddings/RAG, pandas, NumPy, pytest'],
      ['Bases de datos', 'PostgreSQL, PostGIS, MySQL, MongoDB'],
      ['Frontend, móvil y herramientas', 'Flutter, Android, JavaScript, HTML, CSS, Git, Docker, Vercel'],
    ],
  },
  contact: { title: '¿Hablamos?', text: 'Busco un puesto junior de backend o full-stack. Escríbeme y te respondo.', copy: 'Copiar email', copied: 'Copiado' },
  notFound: { title: 'Esta página no existe', text: 'Puede que el enlace esté mal o que la página haya cambiado de sitio.', back: 'Volver al inicio' },
};

const en: typeof es = {
  title: 'Marcos Luque Montiel · Backend & Full-Stack Developer',
  description:
    'Backend and full-stack developer in Málaga, Spain. Java, Python, FastAPI and Spring Boot. Projects, experience and contact.',
  skip: 'Skip to content',
  home: '/en/',
  other: { href: '/', label: 'Español', short: 'ES', lang: 'es' },
  theme: 'Switch between light and dark mode',
  menu: 'Menu',
  nav: [
    ['projects', 'Projects'],
    ['experience', 'Experience'],
    ['about', 'About'],
    ['contact', 'Contact'],
  ],
  hero: {
    looking: 'Looking for a junior role. Málaga, Spain.',
    line: 'I build backends that solve real problems, from a CRM a team uses every day to AI-powered recommendations.',
    projects: 'View projects',
    projectsHref: '#projects',
    cv: 'Download CV',
    contact: 'Contact',
    contactHref: '#contact',
  },
  projects: { title: 'Projects', did: 'What I did', stack: 'Technologies', newTab: 'opens in a new tab', zoom: 'Enlarge', viewer: 'Screenshot viewer', prev: 'Previous screenshot', next: 'Next screenshot', close: 'Close', flow: 'From Access to the CRM', others: 'Other projects' },
  experience: {
    title: 'Experience and education',
    jobs: [
      {
        role: 'Freelance software developer',
        place: 'Club Holidays Benalmádena',
        dates: 'Apr 2026 – present',
        text: 'I built a custom CRM on my own with Python, FastAPI and PostgreSQL. I deployed it on the client’s local server and migrated their data from Microsoft Access, and their team uses it every day.',
      },
      {
        role: 'Backend Developer (internship)',
        place: 'NTT DATA',
        dates: 'Apr – Sep 2026',
        text: 'Backend development and maintenance of corporate web portals with Drupal. I took part in data and webpage migrations, created configuration recipes and programmed custom modules to extend business logic and core features.',
      },
    ],
    education: 'Education',
    degree: { title: 'BSc in Software Engineering', place: 'University of Málaga', dates: '2022 – 2026' },
    certs: 'Certifications',
    certList: ['GenAI Academy (NTT DATA): White Belt and Yellow Belt, levels 1 and 2', 'AWS Certified Cloud Practitioner'],
    languages: 'Languages',
    languageList: ['Spanish, native', 'English, B2'],
  },
  about: {
    title: 'About me',
    photoAlt: 'Portrait of Marcos Luque',
    text: [
      'I’m Marcos, a software engineer from Málaga. I like building backends that solve real problems.',
      'I work with AI in a structured way: I split the work into sessions, the AI proposes a plan and I review it. Then it gets carried out, and I read the code before accepting it.',
    ],
    tech: 'Technologies',
    groups: [
      ['Backend', 'Java, Spring Boot, JPA, Python, FastAPI, SQLAlchemy'],
      ['AI and data', 'Gemini API, embeddings/RAG, pandas, NumPy, pytest'],
      ['Databases', 'PostgreSQL, PostGIS, MySQL, MongoDB'],
      ['Frontend, mobile and tools', 'Flutter, Android, JavaScript, HTML, CSS, Git, Docker, Vercel'],
    ],
  },
  contact: { title: 'Let’s talk', text: 'I’m looking for a junior backend or full-stack role. Write to me and I’ll get back to you.', copy: 'Copy email', copied: 'Copied' },
  notFound: { title: 'This page doesn’t exist', text: 'The link may be wrong, or the page may have moved.', back: 'Back to the home page' },
};

export const ui = { es, en };
