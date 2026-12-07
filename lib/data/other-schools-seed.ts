import type { SchoolConfig, SchoolId, SchoolTheme } from "@/lib/types/school";
import type { SchoolSeedBundle } from "./kollam-seed";

interface OtherSchoolMeta {
  id: SchoolId;
  name: string;
  shortName: string;
  location: string;
  hostname: string;
  theme: SchoolTheme;
}

const OTHER_SCHOOLS_META: OtherSchoolMeta[] = [
  {
    id: "attukal",
    name: "Chinmaya Vidyalaya Attukal",
    shortName: "CV Attukal",
    location: "Attukal, Thiruvananthapuram",
    hostname: "chinmaya-vidyalaya-attukal.vercel.app",
    theme: {
      primary: "#1B3B2B",
      secondary: "#E68A00",
      accent: "#D95D1E",
      accentAlt: "#2E7D5B",
      brandBlue: "#1B4D3E",
      brandBlueDeep: "#143A2F",
      darkSurface: "#0D1B14",
      navySurface: "#10281D",
      logoBadgeBg: "#D95D1E",
      primaryContrast: "#ffffff",
      secondaryContrast: "#121214",
      accentContrast: "#ffffff",
    },
  },
  {
    id: "naruvamodu",
    name: "Chinmaya Vidyalaya Naruvamodu",
    shortName: "CV Naruvamodu",
    location: "Naruvamodu, Thiruvananthapuram",
    hostname: "chinmaya-naruvamodu.vercel.app",
    theme: {
      primary: "#3B1F47",
      secondary: "#F59E0B",
      accent: "#C026D3",
      accentAlt: "#6D28D9",
      brandBlue: "#4C1D95",
      brandBlueDeep: "#3B0764",
      darkSurface: "#180B24",
      navySurface: "#261136",
      logoBadgeBg: "#A21CAF",
      primaryContrast: "#ffffff",
      secondaryContrast: "#121214",
      accentContrast: "#ffffff",
    },
  },
  {
    id: "kattakada",
    name: "Chinmaya Vidyalaya Kattakada",
    shortName: "CV Kattakada",
    location: "Kattakada, Thiruvananthapuram",
    hostname: "chinmaya-kattakada.vercel.app",
    theme: {
      primary: "#4A1D1F",
      secondary: "#F59E0B",
      accent: "#DC2626",
      accentAlt: "#B45309",
      brandBlue: "#7F1D1D",
      brandBlueDeep: "#5C1414",
      darkSurface: "#1A0B0C",
      navySurface: "#2D1113",
      logoBadgeBg: "#B91C1C",
      primaryContrast: "#ffffff",
      secondaryContrast: "#121214",
      accentContrast: "#ffffff",
    },
  },
  {
    id: "kunnumpuram",
    name: "Chinmaya Vidyalaya Kunnumpuram",
    shortName: "CV Kunnumpuram",
    location: "Kunnumpuram, Thiruvananthapuram",
    hostname: "chinmaya-kunnumpuram.vercel.app",
    theme: {
      primary: "#0F3D4C",
      secondary: "#F97316",
      accent: "#0D9488",
      accentAlt: "#0284C7",
      brandBlue: "#115E59",
      brandBlueDeep: "#134E4A",
      darkSurface: "#081C24",
      navySurface: "#0C2B36",
      logoBadgeBg: "#0F766E",
      primaryContrast: "#ffffff",
      secondaryContrast: "#121214",
      accentContrast: "#ffffff",
    },
  },
  {
    id: "vazhutacaud",
    name: "Chinmaya Vidyalaya Vazhutacaud",
    shortName: "CV Vazhutacaud",
    location: "Vazhutacaud, Thiruvananthapuram",
    hostname: "chinmaya-vazhutacaud.vercel.app",
    theme: {
      primary: "#1E293B",
      secondary: "#EAB308",
      accent: "#EA580C",
      accentAlt: "#2563EB",
      brandBlue: "#1D4ED8",
      brandBlueDeep: "#1E3A8A",
      darkSurface: "#0F172A",
      navySurface: "#172554",
      logoBadgeBg: "#C2410C",
      primaryContrast: "#ffffff",
      secondaryContrast: "#121214",
      accentContrast: "#ffffff",
    },
  },
];

export function buildUnpublishedSchoolBundle(meta: OtherSchoolMeta): SchoolSeedBundle {
  const config: SchoolConfig = {
    id: meta.id,
    name: meta.name,
    shortName: meta.shortName,
    campusName: meta.location,
    affiliationLabel: "Central Board of Secondary Education",
    affiliationRegNo: "",
    primaryDomain: meta.hostname,
    domains: [meta.hostname],
    status: "draft",
    isDemoData: true,
    theme: meta.theme,
    branding: {
      logoWhiteBadge: "/logos/CV Kollam white logo.png",
      logoTextWhite: "",
      logoDark: "",
      logoWhiteFull: "",
      tintLogoText: false,
    },
    contact: {
      addressLines: [meta.name, meta.location],
      shortLocation: meta.location,
      phone: "",
      email: "",
      workingHours: ["Monday - Saturday", "8:30 AM - 4:00 PM"],
      mapEmbedUrl: "",
    },
    social: {},
    navVisibility: {
      about: true,
      academics: true,
      activities: true,
      facilities: true,
      accolades: true,
      innovationHub: true,
      contact: true,
      hiddenSubRoutes: [],
    },
    hero: {
      mediaType: "image",
      mediaUrl: "/image/about2.webp",
      overlayOpacity: 0.25,
    },
    visionMission: {
      enabled: true,
      visionTitle: "Our Vision",
      visionText: `[Development Demo] ${meta.name} nurtures academic excellence, character, and holistic growth in alignment with the Chinmaya Vision Programme.`,
      missionTitle: "Our Mission",
      missionText: `[Development Demo] ${meta.name} is committed to empowering students intellectually, emotionally, socially, physically, and spiritually.`,
      quotesTitle: "Quotes from Gurudev",
      quotesBackgroundImage: "/image/gurudev2.jfif",
      quotes: [
        "What you have is all His Gift to you. What you do with what you have is your Gift to Him ...",
      ],
      floatingBadge: {
        enabled: false,
        line1: "AI &",
        line2: "Robotics",
        subtitle: "Innovation",
        ctaText: "Explore",
        href: "/innovation-hub/ai-robotics",
      },
    },
    historySummary: {
      enabled: true,
      image: "/image/about3.webp",
      imageAlt: `${meta.name} Campus`,
      paragraphs: [
        `[Development Demo] Welcome to ${meta.name}, ${meta.location}. Official campus history and milestones will be published by the school administrator.`,
      ],
      ctaText: "Read More",
      ctaHref: "/about/beginning",
    },
    leadershipMessages: [],
    categoriesSection: {
      enabled: true,
      eyebrow: "New List",
      items: [
        { id: "planner", iconName: "CalendarDays", title: "Academic Planner", href: "/academics/academic-planner" },
        { id: "results", iconName: "Award", title: "Academic Results", href: "/academics/academic-results" },
        { id: "mentors", iconName: "Users", title: "Mentors", href: "/academics/mentors" },
        { id: "cocurricular", iconName: "Activity", title: "Co Curricular Activities", href: "/activities/co-curricular" },
        { id: "council", iconName: "Megaphone", title: "Student Council", href: "/academics/student-council" },
        { id: "scouts", iconName: "Compass", title: "Scouts & Guides", href: "/activities/scouts" },
        { id: "sports", iconName: "Trophy", title: "Sports", href: "/activities/sports" },
        { id: "arts", iconName: "Music", title: "Arts & Culture", href: "/activities/arts" },
      ],
    },
    recentNewsSection: {
      enabled: false,
      eyebrow: "Highlights",
    },
    testimonialsSection: {
      enabled: false,
      badge: "Our Testimonial",
    },
    facilitiesSection: {
      enabled: true,
      badge: "Campus Infrastructure",
      subtitle: `We provide state-of-the-art facilities at ${meta.name} to ensure a comprehensive and holistic educational environment for all our students.`,
      items: [
        {
          id: "library",
          title: "Library",
          href: "/facilities/library",
          image: "/facilities/library.jpg",
          desc: "A vast collection of books, journals, and digital resources to inspire a love for reading.",
        },
        {
          id: "smart-class",
          title: "Smart Class",
          href: "/facilities/smart-class",
          image: "/facilities/smart class.jpg",
          desc: "Interactive digital boards and multimedia content for an engaging learning experience.",
        },
        {
          id: "labs",
          title: "Labs",
          href: "/facilities/labs",
          image: "/facilities/chem lab.jpeg",
          desc: "Well-equipped science and computer labs for practical, hands-on experiments.",
        },
        {
          id: "kindergarten",
          title: "KinderGarten",
          href: "/facilities/kindergarten",
          image: "/facilities/kindergarden.jpg",
          desc: "A nurturing and playful environment specifically designed for our youngest learners.",
        },
        {
          id: "sports-games",
          title: "Sports & Games",
          href: "/facilities/sports-games",
          image: "/facilities/sportsday.jpg",
          desc: "Extensive sports facilities encouraging physical fitness, teamwork, and healthy competition.",
        },
        {
          id: "chinmaya-blossoms",
          title: "Chinmaya Blossoms",
          href: "/facilities/chinmaya-blossoms",
          image: "/facilities/pre kg.jpg",
          desc: "A specialized Pre-KG program focusing on early childhood development and care.",
        },
      ],
    },
    footer: {
      description: `${meta.name} — fostering holistic development and academic excellence.`,
      copyrightName: meta.name,
      poweredByText: "techosa.it",
      poweredByUrl: "https://robolabs.techosa.in/",
    },
    seo: {
      titleTemplate: `%s | ${meta.name}`,
      defaultTitle: meta.name,
      defaultDescription: `Official website of ${meta.name}, ${meta.location}.`,
    },
  };

  return {
    config,
    announcements: [
      {
        id: "demo-ticker-1",
        kind: "ticker",
        title: `[Demo] Welcome to ${meta.name}`,
        colorClass: "text-emerald-400",
        order: 1,
        status: "draft",
        reviewNote: "Development-only placeholder; replace before publishing.",
      },
    ],
    news: [],
    people: [],
    documents: [],
    albums: [],
    videos: [],
    accolades: [],
    pages: [
      {
        id: "about-overview",
        title: "ABOUT US",
        subtitle: `Discover ${meta.name}, ${meta.location} — where Chinmaya Vision values meet modern education.`,
        heroImage: "/image/about2.webp",
        status: "published",
        data: {
          sections: [
            {
              id: "nature",
              title: "Serene Learning Environment",
              iconName: "Leaf",
              content: `${meta.name} offers a calm, green, and inspiring campus in ${meta.location}, fostering curiosity, discipline, and joyful learning.`,
              image: "/image/about1.avif",
              color: "from-emerald-500/20 to-teal-500/5",
              iconColor: "text-emerald-500",
            },
            {
              id: "vision",
              title: "Vision of Education",
              iconName: "BookOpen",
              content:
                "Guided by Pujya Gurudev Swami Chinmayananda's Chinmaya Vision Programme, the Vidyalaya nurtures academic excellence alongside moral, cultural, and spiritual values.",
              image: "/image/about4.jpg",
              color: "from-orange-500/20 to-amber-500/5",
              iconColor: "text-orange-500",
            },
            {
              id: "technology",
              title: "Modern & Values-Driven",
              iconName: "MonitorPlay",
              content:
                "Equipped with smart classrooms, science and computer laboratories, and rich co-curricular programmes, students grow into confident lifelong learners.",
              image: "/image/about3.webp",
              color: "from-blue-500/20 to-cyan-500/5",
              iconColor: "text-blue-500",
            },
            {
              id: "history",
              title: "Chinmaya Educational Legacy",
              iconName: "History",
              content: `${meta.name} carries forward the proud legacy of Chinmaya Vidyalayas, empowering young minds through holistic education and dedicated mentorship.`,
              image: "/image/about3.webp",
              color: "from-purple-500/20 to-fuchsia-500/5",
              iconColor: "text-purple-500",
            },
          ],
          galleryImages: [
            { src: "/image/about4.jpg", colSpan: "col-span-2", rowSpan: "row-span-2" },
            { src: "/image/about1.avif", colSpan: "col-span-2 md:col-span-1", rowSpan: "row-span-1" },
            { src: "/image/school.jpeg", colSpan: "col-span-2 md:col-span-1", rowSpan: "row-span-1" },
            { src: "/image/about3.webp", colSpan: "col-span-2", rowSpan: "row-span-1" },
          ],
        },
      },
      {
        id: "about-beginning",
        title: "ORIGIN",
        subtitle: `The founding journey and milestones of ${meta.name}, ${meta.location}.`,
        heroImage: "/image/about2.webp",
        status: "published",
        data: {
          foundingDateLabel: "Our Beginning",
          quoteHeadline: "Nurturing young minds with values and excellence in",
          quoteHighlight: `${meta.location}.`,
          quoteBody: `${meta.name} was established under the Chinmaya Educational Trust to bring Pujya Gurudev Swami Chinmayananda's Vision of Education to families in ${meta.location}.`,
          chapters: [
            {
              year: "Foundation",
              label: "The Beginning",
              date: "Inaugural Milestone",
              headline: "A Vision Takes Root",
              body: `${meta.name} began with a dedicated team of educators and Chinmaya Mission sevaks committed to value-based, holistic schooling.`,
              accent: "#FF6A00",
              milestone: true,
            },
            {
              year: "Growth",
              label: "Expansion",
              date: "Academic & Co-Curricular",
              headline: "Building a Vibrant Campus",
              body: "With growing community trust, the campus expanded with modern classrooms, laboratories, library, and sports facilities.",
              accent: "#3B82F6",
              milestone: false,
            },
          ],
          bento: {
            addressTitle: meta.location,
            stat1Value: "CVP",
            stat1Label: "Chinmaya Vision",
            stat2Value: "CBSE",
            stat2Label: "Holistic Curriculum",
            spiritualTitle: "Spiritual & Moral Values",
            spiritualText:
              "Daily prayers, value education, and cultural celebrations foster character and inner strength.",
            natureTitle: "Conducive Campus",
            natureText:
              "A serene and welcoming learning environment designed for academic focus and joyful growth.",
            achievementTitle: "Holistic Excellence",
            achievementSubtitle: "Academics, Arts & Sports",
          },
          galleryImages: [
            { src: "/image/about4.jpg", cls: "col-span-2 row-span-2" },
            { src: "/image/about1.avif", cls: "col-span-1 row-span-1" },
            { src: "/image/school.jpeg", cls: "col-span-1 row-span-1" },
            { src: "/image/about3.webp", cls: "col-span-2 row-span-1" },
          ],
        },
      },
      {
        id: "academics-overview",
        title: "ACADEMICS",
        subtitle: "Central Board of Secondary Education",
        heroImage: "/image/academics.webp",
        status: "published",
        data: {
          curriculumTitle: "Central Board of Secondary Education",
          curriculumBody: `${meta.name} follows the CBSE curriculum, emphasizing academic rigor, conceptual clarity, and holistic student development.`,
          affiliationRegNo: "",
          curriculumImage: "/image/academics2.jpg",
          stagesSubtitle:
            "Students progress through structured academic stages designed to guide them from early childhood to senior secondary readiness.",
          stages: [
            {
              id: "pre-primary",
              name: "Pre-Primary",
              age: "Early Years",
              desc: "A nurturing environment focused on play-based learning and foundational skill development.",
              iconName: "Shapes",
              color: "from-amber-400 to-orange-500",
              bg: "bg-orange-50",
              border: "border-orange-100",
            },
            {
              id: "lp",
              name: "Lower Primary (LP)",
              age: "Foundational",
              desc: "Building a strong base in literacy, numeracy, and environmental awareness through activity-oriented methods.",
              iconName: "Library",
              color: "from-emerald-400 to-teal-500",
              bg: "bg-emerald-50",
              border: "border-emerald-100",
            },
            {
              id: "up",
              name: "Upper Primary (UP)",
              age: "Preparatory",
              desc: "Encouraging critical thinking, independent learning, and deeper exploration of core subjects.",
              iconName: "Layers",
              color: "from-blue-400 to-indigo-500",
              bg: "bg-blue-50",
              border: "border-blue-100",
            },
            {
              id: "hs",
              name: "High School (HS)",
              age: "Secondary",
              desc: "Rigorous CBSE curriculum preparing students for board exams with a focus on holistic intellectual growth.",
              iconName: "BookMarked",
              color: "from-purple-400 to-violet-500",
              bg: "bg-purple-50",
              border: "border-purple-100",
            },
            {
              id: "plus-two",
              name: "Plus Two",
              age: "Senior Secondary",
              desc: "Specialized streams designed to propel students toward their chosen higher education and career paths.",
              iconName: "GraduationCap",
              color: "from-rose-400 to-red-500",
              bg: "bg-rose-50",
              border: "border-rose-100",
            },
          ],
          fillerImage: "/image/academic.jfif",
          fillerText: "Excellence in every step of the journey.",
        },
      },
      {
        id: "student-council",
        title: "Student Council",
        heroImage: "/image/students council.jpeg",
        status: "published",
        data: {
          quote:
            "“Student council speaks a lot more about itself rather than just being a group of people, it showcases its unity, cooperation, coordination, and strengths to the world.”",
          paragraphs: [
            `The Student Council at ${meta.name} empowers elected student leaders to represent their peers, foster responsibility, and organize campus initiatives with integrity and enthusiasm.`,
          ],
          roles: [
            "Head Boy & Head Girl",
            "Assistant Head Boy & Girl",
            "Sports Secretary",
            "Arts Secretary",
            "House Captains",
            "Executive Posts",
          ],
          closingNote:
            "Student Council members also serve as ambassadors of the Chinmaya Vision Programme (CVP) and campus cleanliness initiatives throughout the academic year.",
        },
      },
      {
        id: "chinmaya-blossoms",
        title: "Chinmaya Blossoms",
        heroImage: "/image/chinmaya blossom.jpeg",
        status: "published",
        data: {
          heading: "Initiating Tiny Buds",
          paragraphs: [
            `Chinmaya Blossoms, the play school of ${meta.name}, initiates tiny buds into an atmosphere of joyful, fun-filled learning.`,
            "Our Kindergarten provides a nurturing foundation for young children to explore, play, and develop their innate talents and social skills.",
          ],
          image: "/image/chinmaya blossom1.jpeg",
        },
      },
      {
        id: "nep",
        title: "National Education Policy",
        subtitle: "Innovating the future of education with modern teaching practices.",
        heroImage: "/image/NEP1.jpeg",
        status: "published",
        data: {
          items: [
            { id: "nep-1", src: "/image/NEP1.jpeg", alt: "NEP Activity 1" },
            { id: "nep-2", src: "/image/NEP2.jpeg", alt: "NEP Activity 2" },
            { id: "nep-3", src: "/image/NEP3.jpeg", alt: "NEP Activity 3" },
          ],
        },
      },
      {
        id: "facilities-labs",
        title: "Laboratories",
        subtitle: "Hands-on learning with scientifically advanced infrastructure.",
        heroImage: "/facilities/chem lab.jpeg",
        status: "published",
        data: {
          labs: [
            {
              title: "Physics Lab",
              image: "/facilities/phy lab.jpg",
              description: `${meta.name} features a well-equipped Physics Lab with instruments required for practical experiments and demonstrations.`,
            },
            {
              title: "Chemistry Lab",
              image: "/facilities/chem lab.jpeg",
              description:
                "A modern Chemistry laboratory with safety infrastructure and apparatus for hands-on experimentation.",
            },
            {
              title: "Biology Lab",
              image: "/facilities/bio lab.jpg",
              description:
                "Equipped with models, charts, and specimens to support interactive life-science learning.",
            },
            {
              title: "Computer Lab",
              image: "/facilities/computer lab.jpeg",
              description:
                "A modern Computer Lab with networked systems and internet access for coding and digital literacy.",
            },
            {
              title: "Mathematics Lab",
              image:
                "https://images.unsplash.com/photo-1509228468518-180dd4864904?q=80&w=1000&auto=format&fit=crop",
              description:
                "An activity-oriented Mathematics Lab that makes learning math engaging through models and puzzles.",
            },
          ],
        },
      },
      {
        id: "innovation-csrs",
        title: "CSRS",
        subtitle: "Chinmaya Social Responsibility Scheme",
        heroImage: "/image/about3.webp",
        status: "published",
        data: {
          body: `${meta.name} participates in the Chinmaya Social Responsibility Scheme (CSRS), encouraging students to engage in community service, environmental stewardship, and compassionate outreach.`,
        },
      },
      {
        id: "innovation-ai-robotics",
        title: "AI & Robotics",
        subtitle:
          "Empowering students with cutting-edge skills in Artificial Intelligence and Robotics to build the future.",
        heroImage: "/image/AI and robotics.jpeg",
        badge: "Innovation Hub",
        status: "published",
        data: {
          heading: "Preparing for Tomorrow",
          description: `Our AI and Robotics programme at ${meta.name} is designed to foster logical reasoning, problem-solving, and creative thinking through hands-on robotics kits and machine learning modules.`,
          images: [
            { id: "rob-1", src: "/image/AI and robotics.jpeg", title: "AI & Robotics Workshop" },
            { id: "rob-2", src: "/image/ai ad robotics.jpeg", title: "Robotics Practical" },
          ],
        },
      },
      {
        id: "innovation-ai-teachers",
        title: "AI Trained Teachers",
        subtitle:
          "Educators equipped with modern AI tools for a transformative learning experience.",
        heroImage: "/image/ai trained teachers.jpeg",
        badge: "Innovation Hub",
        status: "published",
        data: {
          heading: "Empowering Educators",
          description: `Faculty members at ${meta.name} undergo continuous training in AI-assisted pedagogy and modern educational technology to personalize learning and inspire students.`,
          images: [
            { id: "ait-1", src: "/image/ai trained teachers.jpeg", title: "AI Teacher Training" },
          ],
        },
      },
    ],
  };
}

export const OTHER_SCHOOLS_BUNDLES: Record<Exclude<SchoolId, "kollam">, SchoolSeedBundle> = {
  attukal: buildUnpublishedSchoolBundle(OTHER_SCHOOLS_META[0]),
  naruvamodu: buildUnpublishedSchoolBundle(OTHER_SCHOOLS_META[1]),
  kattakada: buildUnpublishedSchoolBundle(OTHER_SCHOOLS_META[2]),
  kunnumpuram: buildUnpublishedSchoolBundle(OTHER_SCHOOLS_META[3]),
  vazhutacaud: buildUnpublishedSchoolBundle(OTHER_SCHOOLS_META[4]),
};

export function getSeedBundleForSchool(schoolId: SchoolId): SchoolSeedBundle | null {
  if (schoolId === "kollam") return null; // Imported from kollam-seed.ts to keep separation explicit
  return OTHER_SCHOOLS_BUNDLES[schoolId] ?? null;
}
