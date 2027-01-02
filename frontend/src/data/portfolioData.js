// Canonical default portfolio data used when the database is not yet configured
// and as the initial seed structure inside the Admin panel.
export const defaultPortfolioData = {
  siteTitle: "Anmol Patil | Full Stack, AI & ML Developer",
  brandText: "Anmol Patil",
  defaultTheme: "light",
  enableTitleUnderlines: true,
  enableUnderlines: true,
  name: "Anmol Patil",
  title: "Full Stack, AI & ML Developer",
  role: "Website Development Intern | Brandkrit Technologies",
  tagline:
    "Engineering scalable full stack platforms, applied machine learning pipelines, and intelligent digital products.",
  location: "Kolhapur, Maharashtra, India",
  availabilityBadge: "Open to Full Time Work, Internship, Connect, Collab, Engineer",
  phone: "+91 9834628034",
  summary:
    "Computer Science undergraduate and Full Stack Developer specializing in the <u>MERN stack</u>, <u>Python</u>, cloud architecture, and <u>applied AI/ML systems</u>. Experienced in building B2B SaaS platforms, retail expansion intelligence tools, LLM-powered web applications, IoT civic systems, and clean responsive interfaces. Strong foundation in RESTful and GraphQL APIs, <u>FastAPI ML services</u>, <u>Model Context Protocol (MCP)</u>, Docker, and CI/CD pipelines.",
  about:
    "I am a Computer Science student at Sanjay Ghodawat University and a Website Development Intern at Brandkrit Technologies. My work sits at the intersection of full stack engineering and applied AI/ML, turning raw data, machine learning models, and modern cloud infrastructure into reliable, user-friendly products.",

  sectionPhotos: {
    hero: {
      url: "/Photograph.jpg",
      alt: "Anmol Patil portrait",
      caption: "Anmol Patil",
      visible: true,
      style: "portrait",
    },
    about: {
      url: "",
      alt: "About Anmol Patil",
      caption: "",
      visible: false,
      style: "card",
    },
    projects: {
      url: "",
      alt: "Projects banner",
      caption: "",
      visible: false,
      style: "banner",
    },
    skills: {
      url: "",
      alt: "Skills banner",
      caption: "",
      visible: false,
      style: "banner",
    },
    achievements: {
      url: "",
      alt: "Achievements banner",
      caption: "",
      visible: false,
      style: "banner",
    },
    contact: {
      url: "",
      alt: "Contact portrait",
      caption: "",
      visible: false,
      style: "avatar",
    },
  },

  sections: [
    {
      id: "hero",
      type: "hero",
      label: "Hero",
      eyebrow: "",
      headline: "",
      description: "",
      visible: true,
      order: 0,
    },
    {
      id: "about",
      type: "about",
      label: "About",
      eyebrow: "About",
      headline: "Building intelligent software end to end",
      description: "",
      visible: true,
      order: 1,
    },
    {
      id: "education",
      type: "education",
      label: "Education",
      eyebrow: "Academic Journey",
      headline: "Education",
      description:
        "Click any college or school card to view full details, coursework focus, achievements, and photo galleries.",
      visible: true,
      order: 2,
    },
    {
      id: "experience",
      type: "experience",
      label: "Experience",
      eyebrow: "Career",
      headline: "Experience",
      description:
        "Click any organization to explore responsibilities, engineering impact, tech stack, and images.",
      visible: true,
      order: 3,
    },
    {
      id: "projects",
      type: "projects",
      label: "Projects",
      eyebrow: "Selected Works",
      headline: "Projects",
      description:
        "End-to-end AI, machine learning, full stack, cloud, and IoT systems built from architecture to deployment.",
      visible: true,
      order: 4,
    },
    {
      id: "skills",
      type: "skills",
      label: "Skills",
      eyebrow: "Capabilities",
      headline: "Skills",
      description:
        "Tap any underlined skill to jump to and highlight the project, company, or achievement mentioning it.",
      visible: true,
      order: 5,
    },
    {
      id: "achievements",
      type: "achievements",
      label: "Achievements",
      eyebrow: "Recognition",
      headline: "Honours & Achievements",
      description:
        "National hackathon awards, builder club selections, competitions, and academic honours. Click any card for photos and details.",
      visible: true,
      order: 6,
    },
    {
      id: "contact",
      type: "contact",
      label: "Contact",
      eyebrow: "Let's Work Together",
      headline: "Got a project or AI idea in mind?",
      description:
        "Open to Full Time Roles, internships, full stack and ML collaborations, hackathon teams, and product engineering roles.",
      visible: true,
      order: 7,
    },
  ],

  navbar: [
    {
      id: "nav-about",
      label: "About",
      href: "#about",
      icon: "User",
      visible: true,
      showOnMobile: true,
      isExternal: false,
      order: 0,
    },
    {
      id: "nav-projects",
      label: "Projects",
      href: "#projects",
      icon: "Grid",
      visible: true,
      showOnMobile: true,
      isExternal: false,
      order: 1,
    },
    {
      id: "nav-skills",
      label: "Skills",
      href: "#skills",
      icon: "Brain",
      visible: true,
      showOnMobile: true,
      isExternal: false,
      order: 2,
    },
    {
      id: "nav-achievements",
      label: "Achievements",
      href: "#achievements",
      icon: "Trophy",
      visible: true,
      showOnMobile: false,
      isExternal: false,
      order: 3,
    },
    {
      id: "nav-contact",
      label: "Contact",
      href: "#contact",
      icon: "Mail",
      visible: true,
      showOnMobile: true,
      isExternal: false,
      order: 4,
    },
    {
      id: "nav-downloads",
      label: "Downloads",
      href: "/downloads",
      icon: "Download",
      visible: true,
      showOnMobile: true,
      isExternal: false,
      order: 5,
    },
  ],

  stats: [
    { id: "stat-1", value: "3+", label: "Years Coding", visible: true },
    { id: "stat-2", value: "12+", label: "Projects Built", visible: true },
    { id: "stat-3", value: "1.5 yrs", label: "Industry Exp", visible: true },
    { id: "stat-4", value: "8.51", label: "Current CGPA", visible: true },
  ],

  education: [
    {
      id: "edu-sgu",
      school: "Sanjay Ghodawat University, Kolhapur",
      degree: "B.Tech, Computer Science and Engineering",
      duration: "08/2024 - 05/2027",
      location: "Kolhapur, Maharashtra, India",
      score: "CGPA: 8.51",
      website: "",
      description:
        "Pursuing Bachelor of Technology in Computer Science and Engineering with emphasis on machine learning, artificial intelligence, scalable full stack development, database systems, and cloud engineering.",
      highlights: [
        "Current CGPA: 8.51 across core computer science, algorithms, and systems coursework",
        "Won Best Business Pitch at Triwizathon 2026 National Level Hackathon hosted at Sanjay Ghodawat University",
        "Active developer in hackathons, smart-city IoT initiatives, and applied AI/ML projects",
      ],
      tags: ["Computer Science", "Machine Learning", "AI Systems", "DSA", "DBMS", "Cloud Computing"],
      images: [],
      customFields: [
        { label: "Current Status", value: "Pursuing (Expected May 2027)" },
      ],
      visible: true,
    },
    {
      id: "edu-gcoek",
      school: "Government College of Engineering, Karad",
      degree: "B.Tech, Electronics and Telecommunication (Transferred)",
      duration: "08/2023 - 05/2024",
      location: "Karad, Maharashtra, India",
      score: "CGPA: 9.18",
      website: "",
      description:
        "Completed first-year engineering foundations in electronics, embedded systems, programming, and engineering mathematics before transferring to Computer Science and Engineering.",
      highlights: [
        "Secured 9.18 CGPA in the first year of engineering",
        "Built strong foundations in hardware-software interfacing and microcontroller thinking",
      ],
      tags: ["Embedded Systems", "C Programming", "Electronics", "Mathematics"],
      images: [],
      customFields: [],
      visible: true,
    },
    {
      id: "edu-jaysingpur",
      school: "Jaysingpur College, Jaysingpur",
      degree: "Higher Secondary Certificate (HSC)",
      duration: "06/2021 - 05/2023",
      location: "Jaysingpur, Maharashtra, India",
      score: "92.50%",
      website: "",
      description:
        "Completed Class 12 board studies in Science and Mathematics, earning top academic recognition at the taluka level.",
      highlights: [
        "1st Rank at Taluka Level in Class 12 (HSC) board examinations",
        "Strong foundation in physics, chemistry, mathematics, and analytical reasoning",
      ],
      tags: ["Science", "Mathematics", "Academic Merit"],
      images: [],
      customFields: [
        { label: "Distinction", value: "1st Rank, Taluka Level (HSC)" },
      ],
      visible: true,
    },
    {
      id: "edu-malu",
      school: "Laxminarayan Malu Highschool, Jaysingpur",
      degree: "Secondary School Certificate (SSC)",
      duration: "06/2020 - 07/2021",
      location: "Jaysingpur, Maharashtra, India",
      score: "99.60%",
      website: "",
      description:
        "Completed Secondary School Certificate with exceptional academic consistency across all subjects.",
      highlights: ["Scored 99.60% overall in SSC board examinations"],
      tags: ["SSC", "Academic Excellence"],
      images: [],
      customFields: [],
      visible: true,
    },
  ],

  experience: [
    {
      id: "exp-brandkrit",
      role: "Website Development Intern",
      company: "Brandkrit Technologies",
      location: "Pune, India (Remote)",
      duration: "12/2025 - Present",
      website: "",
      description:
        "Developing full stack web applications and modern digital experiences using the <u>MERN stack</u>, <u>cloud storage integrations</u>, <u>secure authentication</u>, and responsive design systems.",
      points: [
        "Built responsive web applications using the <u>MERN stack</u> (MongoDB, Express.js, React.js, Node.js) and Tailwind CSS.",
        "Implemented secure <u>JWT authentication</u> and integrated <u>Cloudinary storage</u> and payment gateways for reliable scalability.",
        "Collaborated on <u>RESTful API design</u>, performance optimization, and end-to-end deployment workflows.",
        "Integrated <u>AI-assisted features</u> and modern UI patterns to improve product usability and delivery speed.",
      ],
      tags: ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "JWT", "Cloudinary", "REST APIs"],
      images: [],
      customFields: [{ label: "Work Mode", value: "Remote" }],
      visible: true,
    },
    {
      id: "exp-yukti",
      role: "Full Stack Web Developer Intern",
      company: "Yukti Yantra",
      location: "Kolhapur, India (Remote)",
      duration: "07/2025 - 12/2025",
      website: "",
      description:
        "Contributed to <u>backend API architecture</u> and interactive frontend modules for data-driven web platforms with measurable query performance gains.",
      points: [
        "Engineered backend <u>REST APIs</u> using Node.js and PostgreSQL, optimizing database queries to improve data retrieval speeds by <u>20%</u>.",
        "Developed interactive frontend UI components utilizing HTML5, CSS3, JavaScript (ES6+), and React.js.",
      ],
      tags: ["Node.js", "PostgreSQL", "React.js", "JavaScript (ES6+)", "REST APIs"],
      images: [],
      customFields: [
        { label: "Work Mode", value: "Remote" },
        { label: "Performance Impact", value: "20% faster data retrieval" },
      ],
      visible: true,
    },
  ],

  // EXACT requested order: Karyakshetram, InteDesign, MixPort, CleanConnect, Dairy Management
  projects: [
    {
      id: "karyakshetram",
      name: "Karyakshetram",
      subtitle: "Retail Expansion Intelligence (MERN + ML)",
      category: "AI / ML & Full Stack",
      status: "Live",
      date: "2026",
      role: "Full Stack & ML Systems Developer",
      teamSize: "",
      link: "https://karyakshetram2.onrender.com",
      github: "https://github.com/1anmol1/Karyakshetram2",
      demoVideo: "",
      image: "",
      images: [],
      color: "#9f1239",
      tags: [
        "MongoDB",
        "Express.js",
        "React.js",
        "Node.js",
        "FastAPI",
        "Machine Learning",
        "LLM Integration",
        "Leaflet",
        "Docker",
      ],
      shortDescription:
        "Geospatial AI and MERN decision-intelligence platform that helps retail businesses predict where to open their next store, revenue certainty, and cannibalization impact.",
      longDescription:
        "Karyakshetram is a full stack Retail Expansion Intelligence platform designed for multi-store retail chains. Built on a spatial grid of Pune and PCMC covering 30 category profiles and POIs, it tells businesses where to open their next store, what revenue range to expect, how certain the estimate is, and how much demand could be cannibalized from existing stores. All ML scoring flows through a clean adapter layer ready for FastAPI model services with graceful fallback, while narrative explanations trace every number back to structured evidence records.",
      highlights: [
        "Spatial site-scoring engine across Pune and PCMC grid with 30 retail category profiles and interactive Leaflet hex layers",
        "Decoupled ML adapter architecture linking Express gateway to FastAPI prediction models with timeout fallback",
        "Cannibalization and portfolio optimization modeling to measure net network revenue and profit impact",
        "Evidence-backed narrative generation with optional low-temperature LLM integration and strict numeric validator",
        "Comprehensive backend security with Helmet, rate limiting, CSV store uploads, Docker Compose, and 41 API smoke checks",
      ],
      achievement: null,
      featured: true,
      visible: true,
      customFields: [
        { label: "Architecture", value: "MERN Gateway + FastAPI ML Adapter" },
        { label: "Coverage", value: "Pune & PCMC Spatial Grid (30 Categories)" },
      ],
    },
    {
      id: "design-portal",
      name: "InteDesign",
      subtitle: "AI Interior Design Portal",
      category: "Generative AI & Web App",
      status: "Live",
      date: "2026",
      role: "Full Stack & AI Developer",
      teamSize: "",
      link: "https://intedesignbyanmol.vercel.app/",
      github: "https://github.com/1anmol1/InteDesign",
      demoVideo: "",
      image: "/InteDesign.png",
      images: [
        { url: "/InteDesign.png", caption: "InteDesign AI Interior Design Portal workspace" },
      ],
      color: "#7c3aed",
      tags: [
        "React.js",
        "Python",
        "FastAPI",
        "Generative AI",
        "Cloudinary",
        "REST APIs",
        "Tailwind CSS",
      ],
      shortDescription:
        "AI-powered interior design web app with generative AI concept suggestions, an interactive canvas board, and client asset delivery.",
      longDescription:
        "InteDesign is an AI-powered design portal built for modern interior design workflows. It leverages Python FastAPI to serve generative AI image suggestions over REST APIs and pairs them with an interactive drag-and-drop canvas board for visual exploration. Client reviews, communication, and high-resolution asset delivery run seamlessly through Cloudinary and structured REST endpoints.",
      highlights: [
        "Generative AI interior design suggestions powered by Python and FastAPI",
        "Interactive drag-and-drop canvas board for layout and moodboard exploration",
        "Cloudinary integration for optimized, high-quality asset management and delivery",
        "Structured REST API client communication portal for faster design sign-offs",
      ],
      achievement: null,
      featured: false,
      visible: true,
      customFields: [{ label: "AI Backend", value: "Python FastAPI REST Service" }],
    },
    {
      id: "mixport",
      name: "MixPort",
      subtitle: "Personal Spotify Library PWA",
      category: "Automation & PWA",
      status: "Live",
      date: "2026",
      role: "Creator & Full Stack Developer",
      teamSize: "Solo",
      link: "https://mixport-personal-enze.onrender.com/",
      github: "https://github.com/1anmol1/Spotify-Premium",
      demoVideo: "",
      image: "",
      images: [],
      color: "#15803d",
      tags: [
        "Python",
        "PWA",
        "Spotify Web API",
        "OAuth PKCE",
        "Background Worker",
        "JavaScript",
        "Render",
      ],
      shortDescription:
        "Private Progressive Web App powered by a Python background worker to transfer saved music and manage playlists across authorized Spotify accounts.",
      longDescription:
        "MixPort is a single-operator Progressive Web App that lets authorized listeners transfer saved music and synchronize playlists reliably between Spotify accounts without keeping their phone open. Built with Python backend workers, persistent storage, and secure OAuth 2.0 PKCE authentication, it handles long-running transfers, account allowlists, and mobile-first controls with zero external APKs or extensions required.",
      highlights: [
        "Secure OAuth 2.0 PKCE authentication flow across authorized Spotify Web API accounts",
        "Always-on Python background worker executes playlist and saved-track transfers reliably while mobile clients are closed",
        "Installable Progressive Web App (PWA) designed for phone-first control without APKs or browser extensions",
        "Automated test suite covering Python transfer logic and JavaScript worker behavior",
      ],
      achievement: null,
      featured: false,
      visible: true,
      customFields: [
        { label: "Auth Protocol", value: "OAuth 2.0 PKCE" },
        { label: "Deployment", value: "Render Blueprint with persistent storage" },
      ],
    },
    {
      id: "cleanconnect",
      name: "CleanConnect",
      subtitle: "Smart City AI & IoT Platform",
      category: "AI, IoT & Full Stack",
      status: "Live",
      date: "2025",
      role: "Full Stack, AI & IoT Developer",
      teamSize: "",
      link: "https://cleanconnectbyanmol.vercel.app/",
      github: "https://github.com/1anmol1/CleanConnect-Improved",
      demoVideo: "",
      image: "/CleanConnect.png",
      images: [
        { url: "/CleanConnect.png", caption: "CleanConnect Smart City dashboard and civic issue workflow" },
      ],
      color: "#059669",
      tags: [
        "React.js",
        "Node.js",
        "MongoDB Atlas",
        "AI APIs",
        "ESP32",
        "IoT",
        "Docker",
        "Google Maps API",
      ],
      shortDescription:
        "AI-powered civic platform for reporting municipal issues with automated classification, geolocation tracking, and ESP32 smart waste routing.",
      longDescription:
        "CleanConnect is a comprehensive smart city platform that bridges citizens, administrators, and municipal field workers in a complete 360-degree civic workflow. It uses AI APIs for automated issue categorization, real-time geolocation tracking via Google Maps, and an IoT smart waste management routing system driven by ESP32 microcontrollers.",
      highlights: [
        "AI-powered automated categorization and geolocation for civic issue reporting",
        "IoT smart waste management routing system using ESP32 microcontrollers",
        "Multi-role dashboards tailored for citizens, administrators, and municipal field workers",
        "Dockerized deployment setup built for scalable urban infrastructure",
      ],
      achievement: "2nd Rank, Prarambha 2025 Hackathon",
      featured: false,
      visible: true,
      customFields: [{ label: "Hardware", value: "ESP32 IoT Smart Bin Nodes" }],
    },
    {
      id: "dairy",
      name: "Dairy Management System",
      subtitle: "B2B Multi-Tenant SaaS Platform",
      category: "SaaS & Cloud",
      status: "Live",
      date: "2026",
      role: "Full Stack & Cloud Architect",
      teamSize: "",
      link: "https://dairymanagementanmol.vercel.app/",
      github: "https://github.com/1anmol1/Dairy-Management",
      demoVideo: "",
      image: "/DairyManagement.png",
      images: [
        { url: "/DairyManagement.png", caption: "Dairy Management System B2B SaaS interface" },
      ],
      color: "#2563eb",
      tags: [
        "React.js",
        "Node.js",
        "Express.js",
        "PostgreSQL",
        "AWS",
        "JWT",
        "WebSockets",
        "Docker",
        "CI/CD",
      ],
      shortDescription:
        "Production-grade B2B multi-tenant SaaS platform for dairy operational management, supply chain logistics, and real-time analytics.",
      longDescription:
        "A production-grade B2B SaaS platform architected for the dairy industry. It handles multi-tenant dairy operational management, supply chain logistics, and multi-tier financial tracking. Built on a secure PostgreSQL relational database with JWT role-based authentication, live WebSocket updates, and Docker-based CI/CD deployment on AWS.",
      highlights: [
        "Multi-tenant architecture supporting multiple independent dairy businesses",
        "Real-time WebSocket updates for live inventory, collections, and order tracking",
        "Multi-tier revenue tracking and operational financial analytics",
        "Secure JWT authentication with granular role-based access control",
        "AWS cloud deployment with Dockerized CI/CD pipelines",
      ],
      achievement: null,
      featured: false,
      visible: true,
      customFields: [{ label: "Architecture", value: "Multi-tenant PostgreSQL + WebSockets" }],
    },
  ],

  skillGroups: [
    {
      id: "sg-ai",
      label: "AI & Machine Learning",
      icon: "Brain",
      visible: true,
      items: [
        "Python",
        "Machine Learning",
        "Generative AI",
        "LLM Integration",
        "FastAPI ML Services",
        "Model Context Protocol (MCP)",
        "Predictive Scoring",
        "Prompt Engineering",
        "AI APIs",
      ],
    },
    {
      id: "sg-languages",
      label: "Languages",
      icon: "Code",
      visible: true,
      items: ["C", "C++", "Java", "Python", "JavaScript (ES6+)", "TypeScript", "SQL", "HTML5", "CSS3"],
    },
    {
      id: "sg-frameworks",
      label: "Frameworks & UI",
      icon: "Layers",
      visible: true,
      items: ["React.js", "Node.js", "Express.js", "FastAPI", "Tailwind CSS", "Leaflet", "Framer Motion", "Figma"],
    },
    {
      id: "sg-databases",
      label: "Databases & Cloud",
      icon: "Database",
      visible: true,
      items: ["MongoDB", "PostgreSQL", "MySQL", "DynamoDB", "AWS", "Google Cloud", "Docker", "Vercel", "Render", "Hostinger"],
    },
    {
      id: "sg-tools",
      label: "APIs, Auth & Tools",
      icon: "Wrench",
      visible: true,
      items: ["REST APIs", "GraphQL", "WebSockets", "JWT & OAuth PKCE", "Git/GitHub", "Postman", "Cloudinary", "CI/CD"],
    },
  ],

  achievements: [
    {
      id: "ach-triwizathon",
      title: "Best Business Pitch - Triwizathon 2026",
      subtitle: "National Level Hackathon | Sanjay Ghodawat University, Kolhapur",
      date: "2026",
      category: "Hackathon Award",
      iconName: "Sparkles",
      color: "#d97706",
      description:
        "Won Best Business Pitch at Triwizathon 2026, a National Level Hackathon hosted at Sanjay Ghodawat University, Kolhapur.",
      longDescription:
        "Recognized with the Best Business Pitch award at Triwizathon 2026, a national-level hybrid hackathon hosted at Sanjay Ghodawat University, Kolhapur. Presented a compelling product vision, viable revenue model, technical feasibility, and live solution walkthrough to the judging panel.",
      link: "",
      images: [],
      customFields: [
        { label: "Event Level", value: "National Level Hackathon" },
        { label: "Host", value: "Sanjay Ghodawat University, Kolhapur" },
        { label: "Award", value: "Best Business Pitch" },
      ],
      visible: true,
    },
    {
      id: "ach-swiggy",
      title: "Swiggy Builders Club",
      subtitle: "Developer Builder Program",
      date: "2026",
      category: "Builder Program",
      iconName: "Rocket",
      color: "#ea580c",
      description:
        "Selected participant in the Swiggy Builders Club, collaborating within the developer ecosystem to explore AI-native product engineering.",
      longDescription:
        "Selected participant in the Swiggy Builders Club, focused on exploring AI-native commerce and modern product engineering practices. Specific project details are withheld in accordance with the program service agreement.",
      link: "",
      images: [],
      customFields: [
        { label: "Program", value: "Swiggy Builders Club" },
      ],
      visible: true,
    },
    {
      id: "ach-iet",
      title: "IET India Scholarship Award 2026",
      subtitle: "West Region Shortlist | Top 150 Nationwide",
      date: "2026",
      category: "Competition",
      iconName: "Trophy",
      color: "#2563eb",
      description:
        "Shortlisted for the West Region among the Top 150 candidates nationwide out of 48,761 applicants.",
      longDescription:
        "Selected for the West Region stage of the prestigious IET India Scholarship Award 2026 national engineering competition, placing in the Top 150 engineering students nationwide out of 48,761 applicants based on academic excellence, engineering aptitude, and real-world technical problem solving.",
      link: "",
      images: [],
      customFields: [
        { label: "Pool Size", value: "48,761 Applicants" },
        { label: "Standing", value: "Top 150 Nationwide (West Region)" },
      ],
      visible: true,
    },
    {
      id: "ach-prarambha",
      title: "2nd Rank - Prarambha 2025 Hackathon",
      subtitle: "CleanConnect Smart City Platform",
      date: "2025",
      category: "Hackathon Award",
      iconName: "Medal",
      color: "#059669",
      description:
        "Secured second place for architecting and building the CleanConnect AI and IoT Smart City Platform.",
      longDescription:
        "Awarded 2nd Rank at the Prarambha 2025 Hackathon for developing CleanConnect, combining AI-driven civic issue classification, Google Maps geolocation, multi-role municipal workflows, and ESP32 IoT smart waste routing.",
      link: "https://cleanconnectbyanmol.vercel.app/",
      images: [],
      customFields: [
        { label: "Project", value: "CleanConnect" },
        { label: "Rank", value: "2nd Place" },
      ],
      visible: true,
    },
    {
      id: "ach-science-day",
      title: "1st Rank - National Science Day",
      subtitle: "Intercollegiate Competition | 100+ Participants",
      date: "2024",
      category: "Innovation",
      iconName: "Award",
      color: "#7c3aed",
      description:
        "Won first place among 100+ participants in an intercollegiate competition for a Smart Dustbin IoT prototype.",
      longDescription:
        "Secured 1st Rank among over 100 competing students in an intercollegiate National Science Day showcase for designing and demonstrating a Smart Dustbin automation prototype addressing real-world waste management.",
      link: "",
      images: [],
      customFields: [
        { label: "Participants", value: "100+" },
        { label: "Prototype", value: "Smart Dustbin" },
      ],
      visible: true,
    },
    {
      id: "ach-hsc",
      title: "1st Rank - Taluka Level (HSC)",
      subtitle: "Class 12 Board Examinations",
      date: "2023",
      category: "Academic Honour",
      iconName: "GraduationCap",
      color: "#0284c7",
      description:
        "Achieved top academic standing in the Class 12 Higher Secondary Certificate board examinations across the taluka.",
      longDescription:
        "Ranked 1st at the taluka level in the Class 12 HSC board examinations with 92.50% overall, reflecting sustained academic discipline and strong mastery of Science and Mathematics.",
      link: "",
      images: [],
      customFields: [{ label: "Score", value: "92.50%" }],
      visible: true,
    },
  ],

  skillLinks: {},

  customSections: [],

  contact: {
    email: "patilanmolkop@gmail.com",
    phone: "+91 9834628034",
    location: "Kolhapur, Maharashtra, India",
    linkedin: "https://www.linkedin.com/in/patil-anmol/",
    github: "https://github.com/1anmol1",
    resume: "/Anmol_Patil_Resume_Sept_26.pdf",
    extraLinks: [],
  },

  footer: {
    left: "",
    right: "Designed and engineered by Anmol Patil",
  },
};

const stripEmDash = (value) =>
  typeof value === "string" ? value.replace(/\u2014/g, " - ").replace(/\s{2,}/g, " ").trim() : value;

export const makeId = (prefix = "item") =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const normalizeImages = (images, fallbackUrl, fallbackTitle = "") => {
  const hasExplicitArray = Array.isArray(images);
  const list = hasExplicitArray
    ? images
        .map((img) => {
          if (typeof img === "string") {
            return { url: img.trim(), title: "", description: "", caption: "" };
          }
          if (img && typeof img === "object" && img.url) {
            const title = stripEmDash(img.title || img.caption || "");
            const description = stripEmDash(img.description || "");
            return {
              url: img.url.trim(),
              title,
              description,
              caption: title,
            };
          }
          return null;
        })
        .filter((img) => img && img.url)
    : [];

  // Only fall back to legacy single image URL when `images` was never provided (not when cleared to [])
  if (!hasExplicitArray && list.length === 0 && fallbackUrl && typeof fallbackUrl === "string" && fallbackUrl.trim()) {
    list.push({
      url: fallbackUrl.trim(),
      title: stripEmDash(fallbackTitle),
      description: "",
      caption: stripEmDash(fallbackTitle),
    });
  }
  return list;
};

export function normalizePortfolioData(raw) {
  if (!raw || typeof raw !== "object") {
    return structuredClone ? structuredClone(defaultPortfolioData) : JSON.parse(JSON.stringify(defaultPortfolioData));
  }

  const base = JSON.parse(JSON.stringify(defaultPortfolioData));
  const merged = { ...base, ...raw };

  merged.defaultTheme = raw.defaultTheme === "dark" ? "dark" : "light";
  merged.enableTitleUnderlines = raw.enableTitleUnderlines !== false;
  merged.enableUnderlines = raw.enableUnderlines !== false;
  merged.siteTitle = stripEmDash(merged.siteTitle || base.siteTitle);
  merged.brandText = stripEmDash(merged.brandText || merged.name || base.brandText);
  merged.name = stripEmDash(merged.name || base.name);
  merged.title = stripEmDash(merged.title || base.title);
  merged.role = stripEmDash(merged.role || base.role);
  merged.tagline = stripEmDash(merged.tagline || base.tagline);
  merged.summary = stripEmDash(merged.summary || base.summary);
  merged.about = stripEmDash(merged.about || base.about);

  // Merge section photos
  const normalizeGallery = (arr) =>
    Array.isArray(arr)
      ? arr
          .map((img) =>
            typeof img === "string"
              ? { url: img, title: "", description: "", caption: "" }
              : img && img.url
              ? {
                  url: img.url,
                  title: img.title || img.caption || "",
                  description: img.description || "",
                  caption: img.caption || img.title || "",
                }
              : null
          )
          .filter(Boolean)
      : [];

  const rawHero = raw.sectionPhotos?.hero && typeof raw.sectionPhotos.hero === "object" ? raw.sectionPhotos.hero : null;
  const heroHasExplicitImages = Array.isArray(rawHero?.images);
  const heroImages = normalizeGallery(rawHero?.images);
  const heroUrl = heroHasExplicitImages
    ? heroImages[0]?.url || ""
    : rawHero?.url !== undefined
    ? rawHero.url
    : base.sectionPhotos.hero.url;

  const rawAbout = raw.sectionPhotos?.about && typeof raw.sectionPhotos.about === "object" ? raw.sectionPhotos.about : null;
  const aboutHasExplicitImages = Array.isArray(rawAbout?.images);
  const aboutImages = normalizeGallery(rawAbout?.images);
  const aboutUrl = aboutHasExplicitImages
    ? aboutImages[0]?.url || ""
    : rawAbout?.url !== undefined
    ? rawAbout.url
    : base.sectionPhotos.about.url;

  merged.sectionPhotos = {
    ...base.sectionPhotos,
    ...(raw.sectionPhotos && typeof raw.sectionPhotos === "object" ? raw.sectionPhotos : {}),
    hero: {
      ...base.sectionPhotos.hero,
      ...(rawHero || {}),
      images: heroImages,
      url: heroUrl,
    },
    about: {
      ...base.sectionPhotos.about,
      ...(rawAbout || {}),
      images: aboutImages,
      url: aboutUrl,
      includePortfolioPhotos: rawAbout?.includePortfolioPhotos === true,
    },
  };

  // Normalize stats (legacy object -> array)
  if (Array.isArray(raw.stats) && raw.stats.length > 0) {
    merged.stats = raw.stats.map((s, i) => ({
      id: s.id || `stat-${i + 1}`,
      value: String(s.value ?? ""),
      label: stripEmDash(s.label || ""),
      visible: s.visible !== false,
    }));
  } else if (raw.stats && typeof raw.stats === "object" && !Array.isArray(raw.stats)) {
    merged.stats = [
      { id: "stat-1", value: raw.stats.yearsCoding || "3+", label: "Years Coding", visible: true },
      { id: "stat-2", value: raw.stats.projectsBuilt || "12+", label: "Projects Built", visible: true },
      { id: "stat-3", value: raw.stats.internshipExp || "1.5 yrs", label: "Industry Exp", visible: true },
      { id: "stat-4", value: "8.51", label: "Current CGPA", visible: true },
    ];
  } else {
    merged.stats = base.stats;
  }

  // Normalize sections
  merged.sections = Array.isArray(raw.sections) && raw.sections.length > 0
    ? raw.sections.map((sec, idx) => ({
        id: sec.id || `sec-${idx}`,
        type: sec.type || "custom",
        label: stripEmDash(sec.label || sec.headline || sec.id),
        eyebrow: stripEmDash(sec.eyebrow || ""),
        headline: stripEmDash(sec.headline || ""),
        description: stripEmDash(sec.description || ""),
        visible: sec.visible !== false,
        order: typeof sec.order === "number" ? sec.order : idx,
      }))
    : base.sections;

  // Ensure built-in sections aren't accidentally dropped from older DB docs
  if (Array.isArray(raw.sections) && raw.sections.length > 0) {
    const existingIds = new Set(merged.sections.map((s) => s.id));
    base.sections.forEach((b) => {
      if (!existingIds.has(b.id)) {
        merged.sections.push({ ...b, order: merged.sections.length });
      }
    });
  }

  // Normalize navbar
  merged.navbar = Array.isArray(raw.navbar) && raw.navbar.length > 0
    ? raw.navbar.map((item, idx) => ({
        id: item.id || `nav-${idx}`,
        label: stripEmDash(item.label || "Link"),
        href: item.href || "#",
        icon: item.icon || "Link",
        visible: item.visible !== false,
        showOnMobile: item.showOnMobile !== false,
        isExternal: Boolean(item.isExternal),
        order: typeof item.order === "number" ? item.order : idx,
      }))
    : base.navbar;

  // Ensure Downloads page appears in navbar unless admin explicitly added/removed it
  if (
    !merged.navbar.some(
      (item) => item.id === "nav-downloads" || item.href === "/downloads"
    )
  ) {
    merged.navbar.push({
      id: "nav-downloads",
      label: "Downloads",
      href: "/downloads",
      icon: "Download",
      visible: true,
      showOnMobile: true,
      isExternal: false,
      order: merged.navbar.length,
    });
  }

  // Normalize education
  merged.education = (Array.isArray(raw.education) ? raw.education : base.education).map((edu, i) => {
    const imgs = normalizeImages(edu.images, edu.image, edu.school);
    return {
      id: edu.id || `edu-${i}`,
      school: stripEmDash(edu.school || ""),
      degree: stripEmDash(edu.degree || ""),
      duration: stripEmDash(edu.duration || ""),
      location: stripEmDash(edu.location || ""),
      score: stripEmDash(edu.score || ""),
      website: edu.website || "",
      description: stripEmDash(edu.description || ""),
      highlights: Array.isArray(edu.highlights) ? edu.highlights.map(stripEmDash) : [],
      tags: Array.isArray(edu.tags) ? edu.tags : [],
      image: imgs[0]?.url || "",
      images: imgs,
      customFields: Array.isArray(edu.customFields) ? edu.customFields : [],
      visible: edu.visible !== false,
    };
  });

  // Normalize experience
  merged.experience = (Array.isArray(raw.experience) ? raw.experience : base.experience).map((exp, i) => {
    const imgs = normalizeImages(exp.images, exp.image, exp.company);
    return {
      id: exp.id || `exp-${i}`,
      role: stripEmDash(exp.role || ""),
      company: stripEmDash(exp.company || ""),
      location: stripEmDash(exp.location || ""),
      duration: stripEmDash(exp.duration || ""),
      website: exp.website || "",
      description: stripEmDash(exp.description || ""),
      points: Array.isArray(exp.points) ? exp.points.map(stripEmDash) : [],
      tags: Array.isArray(exp.tags) ? exp.tags : [],
      image: imgs[0]?.url || "",
      images: imgs,
      customFields: Array.isArray(exp.customFields) ? exp.customFields : [],
      visible: exp.visible !== false,
    };
  });

  // Normalize projects
  merged.projects = (Array.isArray(raw.projects) ? raw.projects : base.projects).map((p, i) => {
    const imgs = normalizeImages(p.images, p.image, p.name);
    return {
      id: p.id || `project-${i}`,
      name: stripEmDash(p.name || "Untitled Project"),
      subtitle: stripEmDash(p.subtitle || ""),
      category: stripEmDash(p.category || ""),
      status: stripEmDash(p.status || ""),
      date: stripEmDash(p.date || ""),
      role: stripEmDash(p.role || ""),
      teamSize: stripEmDash(p.teamSize || ""),
      link: p.link || "",
      github: p.github || "",
      demoVideo: p.demoVideo || "",
      image: imgs[0]?.url || "",
      images: imgs,
      color: p.color || "#2563eb",
      tags: Array.isArray(p.tags) ? p.tags : [],
      shortDescription: stripEmDash(p.shortDescription || ""),
      longDescription: stripEmDash(p.longDescription || p.shortDescription || ""),
      highlights: Array.isArray(p.highlights) ? p.highlights.map(stripEmDash) : [],
      achievement: p.achievement ? stripEmDash(p.achievement) : "",
      featured: Boolean(p.featured),
      visible: p.visible !== false,
      customFields: Array.isArray(p.customFields) ? p.customFields : [],
    };
  });

  // Normalize skillGroups (legacy skills object -> skillGroups array)
  if (Array.isArray(raw.skillGroups) && raw.skillGroups.length > 0) {
    merged.skillGroups = raw.skillGroups.map((g, i) => ({
      id: g.id || `sg-${i}`,
      label: stripEmDash(g.label || "Skills"),
      icon: g.icon || "Code",
      visible: g.visible !== false,
      items: Array.isArray(g.items) ? g.items : [],
    }));
  } else if (raw.skills && typeof raw.skills === "object") {
    const mapLabels = {
      aiMl: ["AI & Machine Learning", "Brain"],
      languages: ["Languages", "Code"],
      frameworks: ["Frameworks & UI", "Layers"],
      databases: ["Databases & Cloud", "Database"],
      tools: ["APIs, Auth & Tools", "Wrench"],
    };
    merged.skillGroups = Object.entries(raw.skills)
      .filter(([, arr]) => Array.isArray(arr) && arr.length > 0)
      .map(([key, items], idx) => ({
        id: `sg-${key}-${idx}`,
        label: mapLabels[key]?.[0] || key,
        icon: mapLabels[key]?.[1] || "Code",
        visible: true,
        items,
      }));
  } else {
    merged.skillGroups = base.skillGroups;
  }

  merged.skillLinks = raw.skillLinks && typeof raw.skillLinks === "object" ? raw.skillLinks : {};

  // Normalize achievements
  merged.achievements = (Array.isArray(raw.achievements) ? raw.achievements : base.achievements).map((a, i) => {
    const imgs = normalizeImages(a.images, a.image, a.title);
    return {
      id: a.id || `ach-${i}`,
      title: stripEmDash(a.title || ""),
      subtitle: stripEmDash(a.subtitle || ""),
      date: stripEmDash(a.date || ""),
      category: stripEmDash(a.category || ""),
      iconName: a.iconName || "Trophy",
      color: a.color || "#2563eb",
      description: stripEmDash(a.description || ""),
      longDescription: stripEmDash(a.longDescription || a.description || ""),
      link: a.link || "",
      image: imgs[0]?.url || "",
      images: imgs,
      customFields: Array.isArray(a.customFields) ? a.customFields : [],
      visible: a.visible !== false,
    };
  });

  // Normalize custom sections
  merged.customSections = (Array.isArray(raw.customSections) ? raw.customSections : []).map((sec, i) => ({
    id: sec.id || `custom-${i}`,
    label: stripEmDash(sec.label || "Custom Section"),
    eyebrow: stripEmDash(sec.eyebrow || sec.label || "Section"),
    headline: stripEmDash(sec.headline || sec.label || "Custom Section"),
    description: stripEmDash(sec.description || ""),
    layout: ["cards", "grid", "list", "gallery"].includes(sec.layout) ? sec.layout : "cards",
    visible: sec.visible !== false,
    items: (Array.isArray(sec.items) ? sec.items : []).map((item, j) => {
      const imgs = normalizeImages(item.images, item.image, item.title);
      return {
        id: item.id || `citem-${i}-${j}`,
        title: stripEmDash(item.title || ""),
        subtitle: stripEmDash(item.subtitle || ""),
        date: stripEmDash(item.date || ""),
        description: stripEmDash(item.description || ""),
        longDescription: stripEmDash(item.longDescription || item.description || ""),
        link: item.link || "",
        color: item.color || "#2563eb",
        tags: Array.isArray(item.tags) ? item.tags : [],
        highlights: Array.isArray(item.highlights) ? item.highlights.map(stripEmDash) : [],
        image: imgs[0]?.url || "",
        images: imgs,
        customFields: Array.isArray(item.customFields) ? item.customFields : [],
        visible: item.visible !== false,
      };
    }),
  }));

  // Normalize contact & footer
  const resolvedLocation =
    raw.contact && raw.contact.location !== undefined
      ? raw.contact.location
      : raw.location !== undefined
      ? raw.location
      : base.location;

  merged.location = resolvedLocation;
  merged.contact = {
    ...base.contact,
    ...(raw.contact && typeof raw.contact === "object" ? raw.contact : {}),
    location: resolvedLocation,
    phone: (raw.contact && raw.contact.phone !== undefined) ? raw.contact.phone : (raw.phone ?? base.contact.phone),
    extraLinks: Array.isArray(raw.contact?.extraLinks) ? raw.contact.extraLinks : [],
  };

  merged.footer = {
    ...base.footer,
    ...(raw.footer && typeof raw.footer === "object" ? raw.footer : {}),
  };

  return merged;
}

export default defaultPortfolioData;
