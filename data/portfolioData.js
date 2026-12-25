// All of the site's facts live here. Keep them true: no invented clients,
// numbers or skills.

export const PROFILE = {
  name: 'Khaled Hamo',
  nameArabic: 'خالد حمو',
  role: 'Freelance Web Developer',
  university: 'Al-Zaytoonah University of Jordan',
  email: 'khaled.engineer.dev@gmail.com',
};

export const SOCIAL = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/justkhaled' },
  { name: 'GitHub', url: 'https://github.com/Khaled-EKB' },
  { name: 'Instagram', url: 'https://www.instagram.com/kw.hamo/' },
];

export const MY_STORY = {
  live: 'https://khaled-ekb.github.io/hikayati/',
  source: 'https://github.com/Khaled-EKB/hikayati',
  builtWith: ['React', 'Vite', 'Three.js', 'a service worker', 'GitHub Actions'],
};

export const CASE_STUDIES = [
  {
    id: 'bakery',
    title: 'Operations system for a multi-branch bakery',
    status: 'In development',
    summary:
      'A bilingual system that takes daily production and deliveries off paper and phone calls.',
    problem:
      'The bakery ran daily production and deliveries to its branches on paper and phone calls.',
    work: 'As lead developer I interviewed the owner and the operations lead, and turned recordings and handwritten notes into a requirements document in Arabic and English. From that I designed the system: architecture, database schema, API specification and a backlog of 50 stories with acceptance tests.',
    result:
      'A working demo covers the whole daily cycle, from production to dispatch to delivery at each branch. Security follows OWASP ASVS. The full system is still being built.',
    builtWith: ['Next.js', 'a REST API described in OpenAPI', 'a relational database'],
    flow: ['Production', 'Dispatch', 'Branch delivery'],
    link: 'This is private client work, so there is no public link. Message me and I can talk you through it.',
  },
  {
    id: 'fitness',
    title: 'Fitness club website',
    status: 'Completed',
    summary: 'A multi-page site with class booking and membership sign-up.',
    problem:
      'A fitness club needed a website where people could book classes and sign up as members.',
    work: 'I built the full site and its booking and sign-up flows, then took it through testing and real user feedback.',
    result:
      'The finished flows were refined around the places where members actually struggled.',
    builtWith: ['React', 'JavaScript', 'Tailwind CSS'],
    link: 'There is no public link for this one. Message me and I can talk you through it.',
  },
];

// The bakery project told as a cake, from the bottom layer up. `layer` is the
// picture in public/work, `at` its height in the assembled cake.
export const METHOD = [
  { layer: 'sponge1', at: 0.27, step: 'Listen', text: 'I interviewed the owner and the operations lead, and worked from recordings and handwritten notes.' },
  { layer: 'cream', at: 0.56, step: 'Write it down', text: 'What I heard became a requirements document in Arabic and English, so everyone could read it and correct it.' },
  { layer: 'sponge2', at: 0.85, step: 'Design', text: 'Then the architecture, the database schema and the API specification, before any of the full system was coded.' },
  { layer: 'glaze', at: 1.1, step: 'Build', text: 'A backlog of 50 small stories, each with an acceptance test, and security that follows OWASP ASVS.' },
  { layer: 'top', at: 1.2, step: 'Show it working', text: 'A working demo covers the whole day, from production to dispatch to delivery at each branch.' },
];

// Only what Khaled actually knows. Tools used in one project belong to that
// project's "Built with" list instead.
export const SKILLS = [
  { group: 'I write', items: ['Java', 'JavaScript', 'HTML/CSS'] },
  { group: 'I build with', items: ['React', 'Next.js'] },
  { group: 'I know the basics of', items: ['Security', 'Networking'] },
];
