"use client";

import React, { useState, useEffect, useCallback } from "react";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";
import type { AdminUserRecord, SchoolConfig, SchoolId } from "@/lib/types/school";
import { SCHOOL_IDS } from "@/lib/types/school";
import {
  CollectionItemForm,
  type CollectionName,
} from "@/components/admin/CollectionItemForm";
import { AdminUploadButton } from "@/components/admin/AdminUploadButton";
import {
  LogOut,
  Save,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  AlertCircle,
  Shield,
  Palette,
  FileText,
  Mail,
  Users,
  ExternalLink,
  RefreshCw,
  Menu,
  X,
  Layers,
  Building2,
  Globe,
  ChevronRight,
  BookOpen,
  History,
  GraduationCap,
  Award,
  Sparkles,
  BookMarked,
  Trophy,
  Wrench,
  Bot,
  ClipboardList,
} from "lucide-react";

type TabId =
  | "branding"
  | "homepage"
  | "overview"
  | "beginning"
  | "academics"
  | "studentCouncil"
  | "chinmayaBlossoms"
  | "nep"
  | "examination"
  | "activities"
  | "facilities"
  | "innovation"
  | "collections"
  | "submissions"
  | "admins";

interface OverviewSectionDraft {
  id: string;
  title: string;
  iconName: string;
  content: string;
  image: string;
  color: string;
  iconColor: string;
}

interface OverviewGalleryDraft {
  src: string;
  colSpan: string;
  rowSpan: string;
}

interface OverviewPageDraft {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    sections: OverviewSectionDraft[];
    galleryImages: OverviewGalleryDraft[];
  };
}

const DEFAULT_OVERVIEW_PAGE: OverviewPageDraft = {
  id: "about-overview",
  title: "ABOUT US",
  subtitle: "",
  heroImage: "/image/about2.webp",
  status: "published",
  data: {
    sections: [],
    galleryImages: [],
  },
};

interface BeginningChapterDraft {
  year: string;
  label: string;
  date: string;
  headline: string;
  body: string;
  accent: string;
  milestone: boolean;
}

interface BeginningPageDraft {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    foundingDateLabel: string;
    quoteHeadline: string;
    quoteHighlight: string;
    quoteBody: string;
    chapters: BeginningChapterDraft[];
  };
}

const DEFAULT_BEGINNING_PAGE: BeginningPageDraft = {
  id: "about-beginning",
  title: "ORIGIN",
  subtitle: "",
  heroImage: "/image/about2.webp",
  status: "published",
  data: {
    foundingDateLabel: "",
    quoteHeadline: "",
    quoteHighlight: "",
    quoteBody: "",
    chapters: [],
  },
};

interface AcademicStageDraft {
  id: string;
  name: string;
  age: string;
  desc: string;
  iconName: string;
  color: string;
  bg: string;
  border: string;
}

interface AcademicsPageDraft {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    curriculumTitle: string;
    curriculumBody: string;
    affiliationRegNo: string;
    curriculumImage: string;
    stagesSubtitle: string;
    stages: AcademicStageDraft[];
    fillerImage: string;
    fillerText: string;
  };
}

const DEFAULT_ACADEMICS_PAGE: AcademicsPageDraft = {
  id: "academics-overview",
  title: "ACADEMICS",
  subtitle: "Central Board of Secondary Education",
  heroImage: "/image/academics.webp",
  status: "published",
  data: {
    curriculumTitle: "Central Board of Secondary Education",
    curriculumBody: "",
    affiliationRegNo: "",
    curriculumImage: "/image/academics2.jpg",
    stagesSubtitle: "",
    stages: [],
    fillerImage: "/image/academic.jfif",
    fillerText: "Excellence in every step of the journey.",
  },
};

interface StudentCouncilPageDraft {
  id: string;
  title: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    quote: string;
    paragraphs: string[];
    roles: string[];
    closingNote: string;
  };
}

const DEFAULT_STUDENT_COUNCIL_PAGE: StudentCouncilPageDraft = {
  id: "student-council",
  title: "Student Council",
  heroImage: "/image/students council.jpeg",
  status: "published",
  data: {
    quote: "",
    paragraphs: [],
    roles: [],
    closingNote: "",
  },
};

interface ChinmayaBlossomsPageDraft {
  id: string;
  title: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    heading: string;
    paragraphs: string[];
    image: string;
  };
}

const DEFAULT_CHINMAYA_BLOSSOMS_PAGE: ChinmayaBlossomsPageDraft = {
  id: "chinmaya-blossoms",
  title: "Chinmaya Blossoms",
  heroImage: "/image/chinmaya blossom.jpeg",
  status: "published",
  data: {
    heading: "Initiating Tiny Buds",
    paragraphs: [],
    image: "/image/chinmaya blossom1.jpeg",
  },
};

interface NepItemDraft {
  id: string;
  src: string;
  alt: string;
}

interface NepPageDraft {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    items: NepItemDraft[];
  };
}

const DEFAULT_NEP_PAGE: NepPageDraft = {
  id: "nep",
  title: "National Education Policy",
  subtitle: "Innovating the future of education with modern teaching practices.",
  heroImage: "/image/NEP1.jpeg",
  status: "published",
  data: {
    items: [],
  },
};

type ActivityPageId =
  | "activities-sports"
  | "activities-scouts"
  | "activities-co-curricular"
  | "activities-karate-chess"
  | "activities-arts";

interface ActivityPageDraft {
  id: ActivityPageId;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    heading: string;
    paragraphs: string[];
    images: string[];
  };
}

const ACTIVITY_PAGE_META: Record<
  ActivityPageId,
  { label: string; route: string; defaults: ActivityPageDraft }
> = {
  "activities-sports": {
    label: "Sports Team",
    route: "/activities/sports",
    defaults: {
      id: "activities-sports",
      title: "Sports Team",
      subtitle: "Moulding excellent sportspersons through dedication and teamwork.",
      heroImage:
        "https://images.stockcake.com/public/b/2/b/b2b36ee9-429a-485b-bd61-7f6531cc6fee_large/sunset-soccer-team-stockcake.jpg",
      status: "published",
      data: {
        heading: "Athletic Excellence",
        paragraphs: [
          "Our Vidyalaya moulds excellent sportspersons with strong teams marking their presence in inter-school matches.",
          "We believe that physical education is a vital part of holistic development, teaching our students the value of discipline, resilience, and teamwork.",
        ],
        images: [
          "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1000&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    },
  },
  "activities-scouts": {
    label: "Scouts & Guides",
    route: "/activities/scouts",
    defaults: {
      id: "activities-scouts",
      title: "Scouts & Guides",
      subtitle: "Building character, leadership, and a sense of service to the nation.",
      heroImage: "https://twss.edu.in/wp-content/uploads/2024/11/Scout-Guides-1.webp",
      status: "published",
      data: {
        heading: "Be Prepared",
        paragraphs: [
          "The Scout and Guide unit functions with energy, discipline, and community spirit.",
          "Students participate in camps, leadership activities, and national service initiatives.",
        ],
        images: [
          "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?q=80&w=1000&auto=format&fit=crop",
          "https://jsspshsr.com/wp-content/uploads/2022/03/DSCN0059-scaled.jpg",
        ],
      },
    },
  },
  "activities-co-curricular": {
    label: "Co-curricular",
    route: "/activities/co-curricular",
    defaults: {
      id: "activities-co-curricular",
      title: "Co-curricular Activities",
      subtitle: "Fostering creativity, critical thinking, and holistic development.",
      heroImage:
        "https://www.theasianschool.net/blog/wp-content/uploads/2019/06/Importance-of-Co-Curricular-Activities-in-School.jpg",
      status: "published",
      data: {
        heading: "Beyond the Classroom",
        paragraphs: [
          "We strongly believe that education extends beyond the four walls of a classroom. Our wide array of co-curricular activities ensures that every child discovers their unique talents.",
          "From literary clubs and debates to science exhibitions and environmental clubs, we provide platforms for students to explore their interests, build confidence, and develop essential life skills.",
        ],
        images: [
          "https://images.unsplash.com/photo-1544531586-fde5298cdd40?q=80&w=1000&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1564069114553-7215e1ff1890?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    },
  },
  "activities-karate-chess": {
    label: "Karate & Chess",
    route: "/activities/karate-chess",
    defaults: {
      id: "activities-karate-chess",
      title: "Karate & Chess",
      subtitle: "Mastering the mind and the body through focus and discipline.",
      heroImage:
        "https://images.unsplash.com/photo-1580541832626-2a7131ee809f?q=80&w=2000&auto=format&fit=crop",
      status: "published",
      data: {
        heading: "Mental & Physical Agility",
        paragraphs: [
          "Our specialized Karate and Chess programs are designed to sharpen both physical reflexes and mental acuity. These activities teach students patience, strategy, and self-defense.",
          "Through regular practice, students learn to focus under pressure, anticipate challenges, and develop inner confidence and discipline.",
        ],
        images: [
          "https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=1000&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    },
  },
  "activities-arts": {
    label: "Arts & Culture",
    route: "/activities/arts",
    defaults: {
      id: "activities-arts",
      title: "Arts & Culture",
      subtitle: "Celebrating creativity, expression, and our rich cultural heritage.",
      heroImage:
        "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=2000&auto=format&fit=crop",
      status: "published",
      data: {
        heading: "A Canvas of Expression",
        paragraphs: [
          "Our Arts & Culture programs provide a vibrant platform for students to express their creativity through painting, classical dance, music, and theatre.",
          "By engaging with various art forms, students preserve traditional heritage while developing aesthetics, emotional intelligence, and cultural awareness.",
        ],
        images: [
          "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1000&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    },
  },
};

type FacilityPageId =
  | "facilities-library"
  | "facilities-smart-class"
  | "facilities-labs"
  | "facilities-kindergarten"
  | "facilities-sports-games"
  | "facilities-chinmaya-blossoms";

interface FacilityLabDraft {
  title: string;
  image: string;
  description: string;
}

interface FacilityPageDraft {
  id: FacilityPageId;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    heading: string;
    paragraphs: string[];
    images: string[];
    labs: FacilityLabDraft[];
  };
}

const FACILITY_PAGE_META: Record<
  FacilityPageId,
  { label: string; route: string; defaults: FacilityPageDraft }
> = {
  "facilities-library": {
    label: "Library",
    route: "/facilities/library",
    defaults: {
      id: "facilities-library",
      title: "Library",
      subtitle: "“Reading Maketh a Man full.”",
      heroImage: "/facilities/library.jpg",
      status: "published",
      data: {
        heading: "A World of Knowledge",
        paragraphs: [
          "The Vidyalaya library serves as a hub of curiosity and learning.",
          "The library is updated every academic year and leads all the children to the path of reading.",
        ],
        images: ["/facilities/library.jpg"],
        labs: [],
      },
    },
  },
  "facilities-smart-class": {
    label: "Smart Class",
    route: "/facilities/smart-class",
    defaults: {
      id: "facilities-smart-class",
      title: "Smart Class",
      subtitle: "Pioneering digital education for visually appealing and effective learning.",
      heroImage: "/facilities/smart class.jpg",
      status: "published",
      data: {
        heading: "Interactive Learning",
        paragraphs: [
          "Smart class — a digital initiative that makes learning visually appealing and enhances academic performance.",
          "Smart classroom facilities enable the use of digital resources alongside traditional teaching.",
        ],
        images: ["/facilities/smart class.jpg"],
        labs: [],
      },
    },
  },
  "facilities-labs": {
    label: "Labs",
    route: "/facilities/labs",
    defaults: {
      id: "facilities-labs",
      title: "Laboratories",
      subtitle: "Hands-on learning with scientifically advanced infrastructure.",
      heroImage: "/facilities/chem lab.jpeg",
      status: "published",
      data: {
        heading: "",
        paragraphs: [],
        images: [],
        labs: [],
      },
    },
  },
  "facilities-kindergarten": {
    label: "Kindergarten",
    route: "/facilities/kindergarten",
    defaults: {
      id: "facilities-kindergarten",
      title: "Kindergarten",
      subtitle: "Providing a strong foundation for kids to develop their innate talents.",
      heroImage: "/facilities/kindergarden.jpg",
      status: "published",
      data: {
        heading: "A Strong Foundation",
        paragraphs: [
          "The play school of the Vidyalaya initiates tiny buds to an atmosphere of fun filled learning.",
          "The Kindergarten provides a strong foundation for kids to move further and develop their innate talents and skills.",
        ],
        images: ["/facilities/kindergarden.jpg"],
        labs: [],
      },
    },
  },
  "facilities-sports-games": {
    label: "Sports & Games",
    route: "/facilities/sports-games",
    defaults: {
      id: "facilities-sports-games",
      title: "Sports & Games",
      subtitle: "Cultivating physical fitness, teamwork, and competitive spirit.",
      heroImage: "/facilities/sportsday.jpg",
      status: "published",
      data: {
        heading: "Excellence on the Field",
        paragraphs: [
          "Dedicated to moulding excellent sports persons through discipline, resilience, and teamwork.",
          "Expansive grounds and dedicated coaches ensure every student has the opportunity to shine.",
        ],
        images: ["/facilities/sports.jfif", "/facilities/sports.jpeg"],
        labs: [],
      },
    },
  },
  "facilities-chinmaya-blossoms": {
    label: "Chinmaya Blossoms (Pre-KG)",
    route: "/facilities/chinmaya-blossoms",
    defaults: {
      id: "facilities-chinmaya-blossoms",
      title: "Chinmaya Blossoms (Pre-KG)",
      subtitle: "Initiating tiny buds to an atmosphere of fun filled learning.",
      heroImage: "/facilities/pre kg.jpg",
      status: "published",
      data: {
        heading: "Joyful Beginnings",
        paragraphs: [
          "Chinmaya Blossom… The play school of the Vidyalaya initiates tiny buds to an atmosphere of fun filled learning.",
          "Features specialized play areas and interactive teaching methodologies tailored to early childhood development.",
        ],
        images: ["/facilities/pre kg.jpg"],
        labs: [],
      },
    },
  },
};

type InnovationPageId =
  | "innovation-csrs"
  | "innovation-ai-robotics"
  | "innovation-ai-teachers";

interface InnovationImageDraft {
  id: string;
  src: string;
  title: string;
}

interface CsrsVisitDraft {
  id: string;
  title: string;
  description: string;
  images: InnovationImageDraft[];
}

interface InnovationPageDraft {
  id: InnovationPageId;
  title: string;
  subtitle: string;
  heroImage: string;
  badge: string;
  status: "draft" | "published";
  data: {
    body: string;
    heading: string;
    description: string;
    images: InnovationImageDraft[];
    visits: CsrsVisitDraft[];
  };
}

const INNOVATION_PAGE_META: Record<
  InnovationPageId,
  { label: string; route: string; defaults: InnovationPageDraft }
> = {
  "innovation-csrs": {
    label: "CSRS",
    route: "/innovation-hub/csrs",
    defaults: {
      id: "innovation-csrs",
      title: "CSRS",
      subtitle: "Chinmaya Social Responsibility Scheme",
      heroImage: "/image/about3.webp",
      badge: "Innovation Hub",
      status: "published",
      data: {
        body: "",
        heading: "",
        description: "",
        images: [],
        visits: [],
      },
    },
  },
  "innovation-ai-robotics": {
    label: "AI & Robotics",
    route: "/innovation-hub/ai-robotics",
    defaults: {
      id: "innovation-ai-robotics",
      title: "AI & Robotics",
      subtitle:
        "Empowering students with cutting-edge skills in Artificial Intelligence and Robotics to build the future.",
      heroImage: "/image/AI and robotics.jpeg",
      badge: "Innovation Hub",
      status: "published",
      data: {
        body: "",
        heading: "Preparing for Tomorrow",
        description: "",
        images: [],
        visits: [],
      },
    },
  },
  "innovation-ai-teachers": {
    label: "AI Trained Teachers",
    route: "/innovation-hub/ai-teachers",
    defaults: {
      id: "innovation-ai-teachers",
      title: "AI Trained Teachers",
      subtitle:
        "Educators equipped with modern AI tools for a transformative learning experience.",
      heroImage: "/image/ai trained teachers.jpeg",
      badge: "Innovation Hub",
      status: "published",
      data: {
        body: "",
        heading: "Empowering Educators",
        description: "",
        images: [],
        visits: [],
      },
    },
  },
};

interface ExaminationItemDraft {
  id: string;
  title: string;
  dateLabel: string;
  classes: string;
  description: string;
  attachmentUrl: string;
}

interface ExaminationPageDraft {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  status: "draft" | "published";
  data: {
    body: string;
    exams: ExaminationItemDraft[];
  };
}

const DEFAULT_EXAMINATION_PAGE: ExaminationPageDraft = {
  id: "examination",
  title: "Examination",
  subtitle: "Schedules, guidelines, and results information.",
  heroImage: "/image/academics.webp",
  status: "published",
  data: {
    body: "",
    exams: [],
  },
};

interface SessionResponse {
  admin: AdminUserRecord;
  currentHostSchoolId?: SchoolId | null;
  schools: Array<{ id: SchoolId; canonicalHost: string }>;
}

const TAB_META: Record<TabId, { title: string; subtitle: string }> = {
  branding: {
    title: "Identity, Theme & Contact",
    subtitle: "Configure school branding, theme palette, publish status, and contact details.",
  },
  homepage: {
    title: "Homepage Sections",
    subtitle: "Toggle homepage blocks, update hero media, vision/mission, and facility cards.",
  },
  overview: {
    title: "Overview Page (/about/overview)",
    subtitle: "Edit the About Overview hero, narrative sections, and campus gallery images.",
  },
  beginning: {
    title: "Beginning Page (/about/beginning)",
    subtitle: "Edit the Origin & Beginning hero, founding quote, and timeline chapters.",
  },
  academics: {
    title: "Academic Page (/about/academic & /academics)",
    subtitle: "Edit curriculum overview, affiliation number, academic stages, and images.",
  },
  studentCouncil: {
    title: "Student Council (/academics/student-council)",
    subtitle: "Edit the Student Council hero, quote, paragraphs, council roles, and closing note.",
  },
  chinmayaBlossoms: {
    title: "Chinmaya Blossoms (/academics/chinmaya-blossoms)",
    subtitle: "Edit the Chinmaya Blossoms play school hero, heading, image, and paragraphs.",
  },
  nep: {
    title: "NEP Page (/academics/nep)",
    subtitle: "Edit the National Education Policy hero and gallery images.",
  },
  examination: {
    title: "Examination Page (/academics/examination)",
    subtitle: "Edit examination schedules, guidelines, and details.",
  },
  activities: {
    title: "Activities Pages",
    subtitle: "Edit Sports Team, Scouts & Guides, Co-curricular, Karate & Chess, and Arts & Culture.",
  },
  facilities: {
    title: "Facilities Pages",
    subtitle: "Edit Library, Smart Class, Labs, Kindergarten, Sports & Games, and Chinmaya Blossoms.",
  },
  innovation: {
    title: "Innovation Hub Pages",
    subtitle: "Edit CSRS, AI & Robotics, and AI Trained Teachers.",
  },
  collections: {
    title: "Content Collections",
    subtitle: "Create, edit, publish, or remove announcements, news, people, documents, and media.",
  },
  submissions: {
    title: "Contact Inquiries",
    subtitle: "Review private contact form submissions sent from this school's website.",
  },
  admins: {
    title: "Admin Users",
    subtitle: "Assign school administrator roles and campus access permissions.",
  },
};

export function AdminDashboardClient() {
  const clientConfigured = isFirebaseClientConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!clientConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [adminProfile, setAdminProfile] = useState<AdminUserRecord | null>(null);
  const [accessibleSchools, setAccessibleSchools] = useState<
    Array<{ id: SchoolId; canonicalHost: string }>
  >([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<SchoolId | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("branding");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [schoolConfig, setSchoolConfig] = useState<SchoolConfig | null>(null);
  const [overviewPage, setOverviewPage] = useState<OverviewPageDraft>(DEFAULT_OVERVIEW_PAGE);
  const [beginningPage, setBeginningPage] = useState<BeginningPageDraft>(DEFAULT_BEGINNING_PAGE);
  const [academicsPage, setAcademicsPage] = useState<AcademicsPageDraft>(DEFAULT_ACADEMICS_PAGE);
  const [studentCouncilPage, setStudentCouncilPage] = useState<StudentCouncilPageDraft>(
    DEFAULT_STUDENT_COUNCIL_PAGE
  );
  const [chinmayaBlossomsPage, setChinmayaBlossomsPage] = useState<ChinmayaBlossomsPageDraft>(
    DEFAULT_CHINMAYA_BLOSSOMS_PAGE
  );
  const [nepPage, setNepPage] = useState<NepPageDraft>(DEFAULT_NEP_PAGE);
  const [examinationPage, setExaminationPage] = useState<ExaminationPageDraft>(
    DEFAULT_EXAMINATION_PAGE
  );
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [activeActivityId, setActiveActivityId] = useState<ActivityPageId>("activities-sports");
  const [activityPage, setActivityPage] = useState<ActivityPageDraft>(
    ACTIVITY_PAGE_META["activities-sports"].defaults
  );
  const [activeFacilityId, setActiveFacilityId] = useState<FacilityPageId>("facilities-library");
  const [facilityPage, setFacilityPage] = useState<FacilityPageDraft>(
    FACILITY_PAGE_META["facilities-library"].defaults
  );
  const [activeInnovationId, setActiveInnovationId] =
    useState<InnovationPageId>("innovation-csrs");
  const [editingCsrsVisitId, setEditingCsrsVisitId] = useState<string | null>(null);
  const [innovationPage, setInnovationPage] = useState<InnovationPageDraft>(
    INNOVATION_PAGE_META["innovation-csrs"].defaults
  );
  const [activeCollection, setActiveCollection] = useState<CollectionName>("announcements");
  const [peopleKindFilter, setPeopleKindFilter] = useState<string>("all");
  const [peopleSearch, setPeopleSearch] = useState<string>("");
  const [documentKindFilter, setDocumentKindFilter] = useState<string>("all");
  const [documentSearch, setDocumentSearch] = useState<string>("");
  const [collectionItems, setCollectionItems] = useState<Array<Record<string, unknown>>>([]);
  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const [submissions, setSubmissions] = useState<Array<Record<string, unknown>>>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);

  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"school_admin" | "super_admin">("school_admin");
  const [newAdminSchools, setNewAdminSchools] = useState<SchoolId[]>(["kollam"]);

  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!clientConfigured) return;
    const auth = getFirebaseClientAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setAdminProfile(null);
        setAccessibleSchools([]);
        setSchoolConfig(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [clientConfigured]);

  const authedFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      if (!user) throw new Error("Not signed in");
      const token = await user.getIdToken();
      const res = await fetch(url, {
        ...init,
        headers: {
          ...(init?.headers ?? {}),
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
      }
      return data;
    },
    [user]
  );

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    authedFetch("/api/admin/session")
      .then((raw) => {
        if (cancelled) return;
        const data = raw as SessionResponse;
        setAdminProfile(data.admin);
        setAccessibleSchools(data.schools);
        if (data.schools.length > 0) {
          const preferred =
            data.currentHostSchoolId &&
              data.schools.some((s) => s.id === data.currentHostSchoolId)
              ? data.currentHostSchoolId
              : data.schools[0]!.id;
          setSelectedSchoolId((prev) => prev ?? preferred);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setFeedback({
          type: "err",
          text: err instanceof Error ? err.message : "Failed to load admin session",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [user, authedFetch]);

  const adminRole = adminProfile?.role;

  const loadSchoolData = useCallback(async () => {
    if (!user || !selectedSchoolId) return;
    setBusy(true);
    try {
      const cfgRes = (await authedFetch(`/api/admin/schools/${selectedSchoolId}`)) as {
        config: SchoolConfig;
      };
      setSchoolConfig(cfgRes.config);

      if (activeTab === "overview") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "about-overview");
        if (found) {
          const rawData = (found.data ?? {}) as {
            sections?: OverviewSectionDraft[];
            galleryImages?: OverviewGalleryDraft[];
          };
          setOverviewPage({
            id: "about-overview",
            title: String(found.title || "ABOUT US"),
            subtitle: String(found.subtitle || ""),
            heroImage: String(found.heroImage || "/image/about2.webp"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              sections: Array.isArray(rawData.sections) ? rawData.sections : [],
              galleryImages: Array.isArray(rawData.galleryImages) ? rawData.galleryImages : [],
            },
          });
        } else {
          setOverviewPage(DEFAULT_OVERVIEW_PAGE);
        }
      } else if (activeTab === "beginning") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "about-beginning");
        if (found) {
          const rawData = (found.data ?? {}) as {
            foundingDateLabel?: string;
            quoteHeadline?: string;
            quoteHighlight?: string;
            quoteBody?: string;
            chapters?: BeginningChapterDraft[];
          };
          setBeginningPage({
            id: "about-beginning",
            title: String(found.title || "ORIGIN"),
            subtitle: String(found.subtitle || ""),
            heroImage: String(found.heroImage || "/image/about2.webp"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              foundingDateLabel: String(rawData.foundingDateLabel || ""),
              quoteHeadline: String(rawData.quoteHeadline || ""),
              quoteHighlight: String(rawData.quoteHighlight || ""),
              quoteBody: String(rawData.quoteBody || ""),
              chapters: Array.isArray(rawData.chapters) ? rawData.chapters : [],
            },
          });
        } else {
          setBeginningPage(DEFAULT_BEGINNING_PAGE);
        }
      } else if (activeTab === "academics") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "academics-overview");
        if (found) {
          const rawData = (found.data ?? {}) as {
            curriculumTitle?: string;
            curriculumBody?: string;
            affiliationRegNo?: string;
            curriculumImage?: string;
            stagesSubtitle?: string;
            stages?: AcademicStageDraft[];
            fillerImage?: string;
            fillerText?: string;
          };
          setAcademicsPage({
            id: "academics-overview",
            title: String(found.title || "ACADEMICS"),
            subtitle: String(found.subtitle || ""),
            heroImage: String(found.heroImage || "/image/academics.webp"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              curriculumTitle: String(rawData.curriculumTitle || ""),
              curriculumBody: String(rawData.curriculumBody || ""),
              affiliationRegNo: String(rawData.affiliationRegNo || ""),
              curriculumImage: String(rawData.curriculumImage || "/image/academics2.jpg"),
              stagesSubtitle: String(rawData.stagesSubtitle || ""),
              stages: Array.isArray(rawData.stages) ? rawData.stages : [],
              fillerImage: String(rawData.fillerImage || "/image/academic.jfif"),
              fillerText: String(rawData.fillerText || ""),
            },
          });
        } else {
          setAcademicsPage(DEFAULT_ACADEMICS_PAGE);
        }
      } else if (activeTab === "studentCouncil") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "student-council");
        if (found) {
          const rawData = (found.data ?? {}) as {
            quote?: string;
            paragraphs?: string[];
            roles?: string[];
            closingNote?: string;
          };
          setStudentCouncilPage({
            id: "student-council",
            title: String(found.title || "Student Council"),
            heroImage: String(found.heroImage || "/image/students council.jpeg"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              quote: String(rawData.quote || ""),
              paragraphs: Array.isArray(rawData.paragraphs) ? rawData.paragraphs : [],
              roles: Array.isArray(rawData.roles) ? rawData.roles : [],
              closingNote: String(rawData.closingNote || ""),
            },
          });
        } else {
          setStudentCouncilPage(DEFAULT_STUDENT_COUNCIL_PAGE);
        }
      } else if (activeTab === "chinmayaBlossoms") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "chinmaya-blossoms");
        if (found) {
          const rawData = (found.data ?? {}) as {
            heading?: string;
            paragraphs?: string[];
            image?: string;
          };
          setChinmayaBlossomsPage({
            id: "chinmaya-blossoms",
            title: String(found.title || "Chinmaya Blossoms"),
            heroImage: String(found.heroImage || "/image/chinmaya blossom.jpeg"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              heading: String(rawData.heading || "Initiating Tiny Buds"),
              paragraphs: Array.isArray(rawData.paragraphs) ? rawData.paragraphs : [],
              image: String(rawData.image || "/image/chinmaya blossom1.jpeg"),
            },
          });
        } else {
          setChinmayaBlossomsPage(DEFAULT_CHINMAYA_BLOSSOMS_PAGE);
        }
      } else if (activeTab === "nep") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "nep");
        if (found) {
          const rawData = (found.data ?? {}) as {
            items?: NepItemDraft[];
          };
          setNepPage({
            id: "nep",
            title: String(found.title || "National Education Policy"),
            subtitle: String(
              found.subtitle ||
              "Innovating the future of education with modern teaching practices."
            ),
            heroImage: String(found.heroImage || "/image/NEP1.jpeg"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              items: Array.isArray(rawData.items) ? rawData.items : [],
            },
          });
        } else {
          setNepPage(DEFAULT_NEP_PAGE);
        }
      } else if (activeTab === "examination") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === "examination");
        if (found) {
          const rawData = (found.data ?? {}) as {
            body?: string;
            exams?: Array<Partial<ExaminationItemDraft>>;
          };
          setExaminationPage({
            id: "examination",
            title: String(found.title || "Examination"),
            subtitle: String(found.subtitle || "Schedules, guidelines, and results information."),
            heroImage: String(found.heroImage || "/image/academics.webp"),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              body: String(rawData.body || ""),
              exams: Array.isArray(rawData.exams)
                ? rawData.exams.map((ex, idx) => ({
                    id: String(ex.id || `exam-${idx + 1}`),
                    title: String(ex.title || ""),
                    dateLabel: String(ex.dateLabel || ""),
                    classes: String(ex.classes || ""),
                    description: String(ex.description || ""),
                    attachmentUrl: String(ex.attachmentUrl || ""),
                  }))
                : [],
            },
          });
        } else {
          setExaminationPage(DEFAULT_EXAMINATION_PAGE);
        }
        setEditingExamId(null);
      } else if (activeTab === "activities") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === activeActivityId);
        const def = ACTIVITY_PAGE_META[activeActivityId].defaults;
        if (found) {
          const rawData = (found.data ?? {}) as {
            heading?: string;
            paragraphs?: string[];
            images?: string[];
          };
          setActivityPage({
            id: activeActivityId,
            title: String(found.title || def.title),
            subtitle: String(found.subtitle || def.subtitle),
            heroImage: String(found.heroImage || def.heroImage),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              heading: String(rawData.heading || def.data.heading),
              paragraphs: Array.isArray(rawData.paragraphs)
                ? rawData.paragraphs
                : def.data.paragraphs,
              images: Array.isArray(rawData.images) ? rawData.images : def.data.images,
            },
          });
        } else {
          setActivityPage(def);
        }
      } else if (activeTab === "facilities") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === activeFacilityId);
        const def = FACILITY_PAGE_META[activeFacilityId].defaults;
        if (found) {
          const rawData = (found.data ?? {}) as {
            heading?: string;
            paragraphs?: string[];
            images?: string[];
            labs?: FacilityLabDraft[];
          };
          setFacilityPage({
            id: activeFacilityId,
            title: String(found.title || def.title),
            subtitle: String(found.subtitle || def.subtitle),
            heroImage: String(found.heroImage || def.heroImage),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              heading: String(rawData.heading || def.data.heading),
              paragraphs: Array.isArray(rawData.paragraphs)
                ? rawData.paragraphs
                : def.data.paragraphs,
              images: Array.isArray(rawData.images) ? rawData.images : def.data.images,
              labs: Array.isArray(rawData.labs) ? rawData.labs : def.data.labs,
            },
          });
        } else {
          setFacilityPage(def);
        }
      } else if (activeTab === "innovation") {
        const pagesRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=pages`
        )) as { items: Array<Record<string, unknown>> };
        const found = pagesRes.items.find((p) => p.id === activeInnovationId);
        const def = INNOVATION_PAGE_META[activeInnovationId].defaults;
        if (found) {
          const rawData = (found.data ?? {}) as {
            body?: string;
            heading?: string;
            description?: string;
            images?: InnovationImageDraft[];
            visits?: CsrsVisitDraft[];
          };
          setInnovationPage({
            id: activeInnovationId,
            title: String(found.title || def.title),
            subtitle: String(found.subtitle || def.subtitle),
            heroImage: String(found.heroImage || def.heroImage),
            badge: String(found.badge || def.badge),
            status: found.status === "draft" ? "draft" : "published",
            data: {
              body: String(rawData.body || ""),
              heading: String(rawData.heading || def.data.heading),
              description: String(rawData.description || ""),
              images: Array.isArray(rawData.images) ? rawData.images : [],
              visits: Array.isArray(rawData.visits) ? rawData.visits : [],
            },
          });
        } else {
          setInnovationPage(def);
        }
      } else if (activeTab === "collections") {
        const itemsRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=${activeCollection}`
        )) as { items: Array<Record<string, unknown>> };
        setCollectionItems(itemsRes.items);
      } else if (activeTab === "submissions") {
        const subRes = (await authedFetch(
          `/api/admin/schools/${selectedSchoolId}/items?collection=submissions`
        )) as { items: Array<Record<string, unknown>> };
        setSubmissions(subRes.items);
      } else if (activeTab === "admins" && adminRole === "super_admin") {
        const usersRes = (await authedFetch("/api/admin/users")) as {
          users: AdminUserRecord[];
        };
        setAdminUsers(usersRes.users);
      }
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to load school data",
      });
    } finally {
      setBusy(false);
    }
  }, [user, selectedSchoolId, activeTab, activeCollection, activeActivityId, activeFacilityId, activeInnovationId, adminRole, authedFetch]);

  useEffect(() => {
    if (!user || !selectedSchoolId) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) {
        await loadSchoolData();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, selectedSchoolId, loadSchoolData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const auth = getFirebaseClientAuth();
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in failed");
    }
  };

  const handleSaveConfig = async () => {
    if (!selectedSchoolId || !schoolConfig) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = (await authedFetch(`/api/admin/schools/${selectedSchoolId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(schoolConfig),
      })) as { config: SchoolConfig };
      setSchoolConfig(res.config);
      setFeedback({
        type: "ok",
        text: `Saved & revalidated cache for ${res.config.name}.`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveOverviewPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: overviewPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved Overview Page (/about/overview) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Overview Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBeginningPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: beginningPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved Beginning Page (/about/beginning) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Beginning Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAcademicsPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: academicsPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved Academic Page (/about/academic) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Academic Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveStudentCouncilPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: studentCouncilPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved Student Council (/academics/student-council) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Student Council Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveChinmayaBlossomsPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: chinmayaBlossomsPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved Chinmaya Blossoms (/academics/chinmaya-blossoms) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Chinmaya Blossoms Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNepPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: nepPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved NEP Page (/academics/nep) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save NEP Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveExaminationPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: examinationPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: "Saved Examination Page (/academics/examination) & revalidated cache.",
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Examination Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveActivityPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: activityPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: `Saved ${ACTIVITY_PAGE_META[activeActivityId].label} (${ACTIVITY_PAGE_META[activeActivityId].route}) & revalidated cache.`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Activity Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveFacilityPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: facilityPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: `Saved ${FACILITY_PAGE_META[activeFacilityId].label} (${FACILITY_PAGE_META[activeFacilityId].route}) & revalidated cache.`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Facility Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveInnovationPage = async () => {
    if (!selectedSchoolId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "pages",
          item: innovationPage,
        }),
      });
      await loadSchoolData();
      setFeedback({
        type: "ok",
        text: `Saved ${INNOVATION_PAGE_META[activeInnovationId].label} (${INNOVATION_PAGE_META[activeInnovationId].route}) & revalidated cache.`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Innovation Hub Page",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleItemStatus = async (item: Record<string, unknown>) => {
    if (!selectedSchoolId) return;
    const nextStatus = item.status === "published" ? "draft" : "published";
    try {
      await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: activeCollection,
          item: { ...item, status: nextStatus },
        }),
      });
      await loadSchoolData();
      setFeedback({ type: "ok", text: `Updated status to ${nextStatus}.` });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Update failed",
      });
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!selectedSchoolId) return;
    try {
      await authedFetch(
        `/api/admin/schools/${selectedSchoolId}/items?collection=${activeCollection}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      await loadSchoolData();
      setFeedback({ type: "ok", text: `Deleted ${id}.` });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    }
  };

  const handleSaveCollectionItem = async (item: Record<string, unknown>) => {
    if (!selectedSchoolId) return;
    await authedFetch(`/api/admin/schools/${selectedSchoolId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collection: activeCollection, item }),
    });
    setEditingItem(null);
    setShowNewForm(false);
    await loadSchoolData();
    setFeedback({ type: "ok", text: `Saved item in ${activeCollection}.` });
  };

  const handleAssignAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authedFetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newAdminEmail,
          role: newAdminRole,
          assignedSchoolIds: newAdminSchools,
          active: true,
        }),
      });
      setNewAdminEmail("");
      await loadSchoolData();
      setFeedback({ type: "ok", text: "Administrator assignment updated." });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to assign admin",
      });
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-slate-500 text-sm font-medium">
        Loading admin portal...
      </div>
    );
  }

  if (!clientConfigured) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-xl shadow-md border border-slate-200 p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-3">Firebase Not Configured</h1>
          <p className="text-slate-600 text-sm leading-relaxed">
            Set <code>NEXT_PUBLIC_FIREBASE_API_KEY</code>,{" "}
            <code>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</code>, and{" "}
            <code>NEXT_PUBLIC_FIREBASE_PROJECT_ID</code> (plus server Admin SDK credentials) in your
            environment to enable the multi-tenant admin dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200/60 p-8">
          <div className="flex items-center gap-3.5 mb-7">
            <div className="w-11 h-11 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Chinmaya Schools Admin</h1>
              <p className="text-xs text-slate-500">Multi-Tenant Content &amp; Theme Portal</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
                placeholder="admin@chinmaya.edu.in"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
              />
            </div>
            {authError && (
              <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 bg-slate-900 text-white font-bold text-sm rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  const sidebarGroups = [
    {
      label: "Site & Settings",
      items: [
        { id: "branding" as const, label: "Identity, Theme & Contact", icon: Palette },
        { id: "homepage" as const, label: "Homepage Sections", icon: FileText },
      ],
    },
    {
      label: "Website Pages",
      items: [
        { id: "overview" as const, label: "Overview Page", icon: BookOpen },
        { id: "beginning" as const, label: "Beginning Page", icon: History },
        { id: "academics" as const, label: "Academic Page", icon: GraduationCap },
        { id: "studentCouncil" as const, label: "Student Council", icon: Award },
        { id: "chinmayaBlossoms" as const, label: "Chinmaya Blossoms", icon: Sparkles },
        { id: "nep" as const, label: "NEP Page", icon: BookMarked },
        { id: "examination" as const, label: "Examination Page", icon: ClipboardList },
        { id: "activities" as const, label: "Activities Pages", icon: Trophy },
        { id: "facilities" as const, label: "Facilities Pages", icon: Wrench },
        { id: "innovation" as const, label: "Innovation Hub", icon: Bot },
      ],
    },
    {
      label: "Content & Inbox",
      items: [
        { id: "collections" as const, label: "Content Collections", icon: Layers },
        { id: "submissions" as const, label: "Contact Inquiries", icon: Mail },
      ],
    },
  ];

  const adminTabs =
    adminProfile?.role === "super_admin"
      ? [{ id: "admins" as const, label: "Admin Users", icon: Users }]
      : [];

  const handleSelectTab = (tabId: TabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="admin-shell min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-200 border-r border-slate-800/80 flex flex-col transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0 shadow-xl lg:shadow-none ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Brand Header */}
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/25 to-amber-600/10 border border-amber-400/30 text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight leading-tight">
                Chinmaya Admin Panel
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* School Switcher */}
        <div className="px-4 py-3.5 border-b border-slate-800/80 space-y-2.5 bg-slate-900/35">
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              Active Campus
            </span>
            {schoolConfig && (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${schoolConfig.status === "published" ? "bg-emerald-400" : "bg-amber-400"
                    }`}
                />
                {schoolConfig.status}
              </span>
            )}
          </div>
          {accessibleSchools.length > 0 && (
            <select
              value={selectedSchoolId ?? ""}
              onChange={(e) => {
                setSelectedSchoolId(e.target.value as SchoolId);
                setEditingItem(null);
                setShowNewForm(false);
              }}
              aria-label="Select school"
              className="w-full bg-slate-900 text-white text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-amber-400/40 cursor-pointer"
            >
              {accessibleSchools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id.toUpperCase()} ({s.canonicalHost})
                </option>
              ))}
            </select>
          )}
          {schoolConfig && (
            <a
              href={`https://${schoolConfig.primaryDomain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{schoolConfig.primaryDomain}</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </a>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="admin-sidebar-scroll flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {sidebarGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${active
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/25 shadow-xs"
                          : "text-slate-300 hover:bg-slate-900/90 hover:text-white border border-transparent"
                        }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? "text-amber-400" : "text-slate-400"
                            }`}
                        />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {active && <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {adminTabs.length > 0 && (
            <div>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Administration
              </p>
              <div className="space-y-0.5">
                {adminTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${active
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/25 shadow-xs"
                          : "text-slate-300 hover:bg-slate-900/90 hover:text-white border border-transparent"
                        }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? "text-amber-400" : "text-slate-400"
                            }`}
                        />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {active && <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-amber-300 flex items-center justify-center text-xs font-bold uppercase shrink-0">
              {(adminProfile?.email?.[0] ?? "A").toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-200 truncate">
                {adminProfile?.email || user.email}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                {adminProfile?.role || "verifying"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut(getFirebaseClientAuth())}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-red-600/90 border border-slate-800 hover:border-red-500 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {selectedSchoolId && (
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {selectedSchoolId}
                  </span>
                )}
                {schoolConfig && (
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${schoolConfig.status === "published"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                  >
                    {schoolConfig.status}
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate mt-0.5">
                {TAB_META[activeTab].title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadSchoolData()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} />
              Refresh
            </button>

            {(activeTab === "branding" || activeTab === "homepage") && schoolConfig && (
              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : activeTab === "branding" ? "Save & Publish" : "Save Homepage"}
              </button>
            )}

            {activeTab === "overview" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveOverviewPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save Overview Page"}
              </button>
            )}

            {activeTab === "beginning" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveBeginningPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save Beginning Page"}
              </button>
            )}

            {activeTab === "academics" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveAcademicsPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save Academic Page"}
              </button>
            )}

            {activeTab === "studentCouncil" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveStudentCouncilPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save Student Council"}
              </button>
            )}

            {activeTab === "chinmayaBlossoms" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveChinmayaBlossomsPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save Chinmaya Blossoms"}
              </button>
            )}

            {activeTab === "nep" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveNepPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save NEP Page"}
              </button>
            )}

            {activeTab === "examination" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveExaminationPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : "Save Examination"}
              </button>
            )}

            {activeTab === "activities" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveActivityPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : `Save ${ACTIVITY_PAGE_META[activeActivityId].label}`}
              </button>
            )}

            {activeTab === "facilities" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveFacilityPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : `Save ${FACILITY_PAGE_META[activeFacilityId].label}`}
              </button>
            )}

            {activeTab === "innovation" && selectedSchoolId && (
              <button
                type="button"
                onClick={handleSaveInnovationPage}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                {busy ? "Saving..." : `Save ${INNOVATION_PAGE_META[activeInnovationId].label}`}
              </button>
            )}
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          <p className="text-sm text-slate-500 -mt-2">{TAB_META[activeTab].subtitle}</p>

          {feedback && (
            <div
              className={`flex items-center justify-between gap-3 p-3.5 rounded-xl text-sm border shadow-xs ${feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-red-50 text-red-800 border-red-200"
                }`}
            >
              <div className="flex items-center gap-2.5">
                {feedback.type === "ok" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Dismiss notification"
                className="p-1 rounded hover:bg-black/5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeTab === "branding" && schoolConfig && (
            <div className="space-y-6">
              {/* General Info Card */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Campus Identity &amp; Status</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Display names and live visibility for this campus website.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      School Name
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.name}
                      onChange={(e) => setSchoolConfig({ ...schoolConfig, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Short Name
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.shortName}
                      onChange={(e) =>
                        setSchoolConfig({ ...schoolConfig, shortName: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Publish Status
                    </label>
                    <select
                      value={schoolConfig.status}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    >
                      <option value="draft">Draft (Unpublished)</option>
                      <option value="published">Published (Live)</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Website Logos Card */}
              {selectedSchoolId && user && (
                <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                  <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Website Logos (Images)</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Upload or paste logo image URLs for the navbar badge, wordmark, mobile menu, and footer.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={schoolConfig.branding.tintLogoText}
                        onChange={(e) =>
                          setSchoolConfig({
                            ...schoolConfig,
                            branding: {
                              ...schoolConfig.branding,
                              tintLogoText: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-slate-300"
                      />
                      Tint Navbar Wordmark Orange
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(
                      [
                        {
                          key: "logoWhiteBadge",
                          label: "Navbar Badge Logo (White/Icon)",
                          placeholder: "/logos/CV Kollam white logo.png",
                          darkPreview: true,
                        },
                        {
                          key: "logoTextWhite",
                          label: "Navbar Wordmark Logo (Horizontal)",
                          placeholder: "/logos/CV Kollam text white.png",
                          darkPreview: false,
                        },
                        {
                          key: "logoDark",
                          label: "Mobile Menu Logo (Dark)",
                          placeholder: "/logos/CV Kollam BLACK.png",
                          darkPreview: false,
                        },
                        {
                          key: "logoWhiteFull",
                          label: "Footer Logo (White Full)",
                          placeholder: "/logos/CV Kollam WHITE.png",
                          darkPreview: true,
                        },
                      ] as const
                    ).map((logoField) => {
                      const val = schoolConfig.branding[logoField.key];
                      return (
                        <div
                          key={logoField.key}
                          className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                              {logoField.label}
                            </label>
                            {val && (
                              <div
                                className={`h-8 px-2 rounded border border-slate-200 flex items-center justify-center ${
                                  logoField.darkPreview ? "bg-slate-900" : "bg-white"
                                }`}
                              >
                                <img
                                  src={val}
                                  alt={logoField.label}
                                  className="max-h-6 w-auto object-contain"
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={val}
                              placeholder={logoField.placeholder}
                              onChange={(e) =>
                                setSchoolConfig({
                                  ...schoolConfig,
                                  branding: {
                                    ...schoolConfig.branding,
                                    [logoField.key]: e.target.value,
                                  },
                                })
                              }
                              className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                            <AdminUploadButton
                              schoolId={selectedSchoolId}
                              folder="logos"
                              label="Upload"
                              getToken={() => user.getIdToken()}
                              onUploaded={(url) =>
                                setSchoolConfig({
                                  ...schoolConfig,
                                  branding: {
                                    ...schoolConfig.branding,
                                    [logoField.key]: url,
                                  },
                                })
                              }
                              onError={(msg) => setFeedback({ type: "err", text: msg })}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Theme Colors Card */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Theme Palette</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      CSS theme tokens applied across headers, buttons, and accents.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-full border border-slate-200">
                    {(
                      ["primary", "secondary", "accent", "accentAlt", "brandBlue", "logoBadgeBg"] as const
                    ).map((key) => (
                      <span
                        key={key}
                        title={`${key}: ${schoolConfig.theme[key]}`}
                        className="w-4 h-4 rounded-full border border-black/10 shadow-2xs"
                        style={{ backgroundColor: schoolConfig.theme[key] }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(
                    [
                      "primary",
                      "secondary",
                      "accent",
                      "accentAlt",
                      "brandBlue",
                      "logoBadgeBg",
                    ] as const
                  ).map((key) => (
                    <div
                      key={key}
                      className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/60 space-y-2"
                    >
                      <label className="block text-xs font-bold text-slate-700 capitalize">
                        {key === "logoBadgeBg" ? "Logo Badge BG" : key}
                      </label>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={schoolConfig.theme[key]}
                          onChange={(e) =>
                            setSchoolConfig({
                              ...schoolConfig,
                              theme: { ...schoolConfig.theme, [key]: e.target.value },
                            })
                          }
                          className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer shrink-0 bg-white p-0.5"
                        />
                        <input
                          type="text"
                          value={schoolConfig.theme[key]}
                          onChange={(e) =>
                            setSchoolConfig({
                              ...schoolConfig,
                              theme: { ...schoolConfig.theme, [key]: e.target.value },
                            })
                          }
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Contact Info Card */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Contact Details</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Shown in the website header, footer, and contact page.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.contact.phone}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          contact: { ...schoolConfig.contact, phone: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={schoolConfig.contact.email}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          contact: { ...schoolConfig.contact, email: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Short Location
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.contact.shortLocation}
                      placeholder="Attukal, Thiruvananthapuram"
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          contact: { ...schoolConfig.contact, shortLocation: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Google Maps Embed URL (or paste iframe)
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.contact.mapEmbedUrl ?? ""}
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        const srcMatch = raw.match(/src=["']([^"']+)["']/i);
                        const cleaned = srcMatch?.[1] ?? raw;
                        setSchoolConfig({
                          ...schoolConfig,
                          contact: { ...schoolConfig.contact, mapEmbedUrl: cleaned },
                        });
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Address Lines (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={schoolConfig.contact.addressLines.join("\n")}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          contact: {
                            ...schoolConfig.contact,
                            addressLines: e.target.value.split(/\r?\n/),
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </section>

              {/* Navbar Visibility Card */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Navbar Menu Visibility</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Show or hide top-level navigation items on this school&apos;s website.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {(
                    [
                      { key: "about", label: "About" },
                      { key: "academics", label: "Academics" },
                      { key: "activities", label: "Activities" },
                      { key: "facilities", label: "Facilities" },
                      { key: "accolades", label: "Accolades" },
                      { key: "innovationHub", label: "Innovation Hub" },
                      { key: "contact", label: "Contact" },
                    ] as const
                  ).map((navItem) => (
                    <label
                      key={navItem.key}
                      className="flex items-center gap-2 text-sm font-medium p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={schoolConfig.navVisibility[navItem.key]}
                        onChange={(e) =>
                          setSchoolConfig({
                            ...schoolConfig,
                            navVisibility: {
                              ...schoolConfig.navVisibility,
                              [navItem.key]: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-slate-300"
                      />
                      <span className="truncate">{navItem.label}</span>
                    </label>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "homepage" && schoolConfig && (
            <div className="space-y-6">
              {/* Section Toggles */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Visible Homepage Sections</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enable or hide sections on the main landing page.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <label className="flex items-center gap-2.5 text-sm font-medium p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={schoolConfig.visionMission.enabled}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          visionMission: {
                            ...schoolConfig.visionMission,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Vision &amp; Mission
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-medium p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={schoolConfig.historySummary.enabled}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          historySummary: {
                            ...schoolConfig.historySummary,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Origin &amp; History
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-medium p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={schoolConfig.recentNewsSection.enabled}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          recentNewsSection: {
                            ...schoolConfig.recentNewsSection,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Recent News
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-medium p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={schoolConfig.testimonialsSection.enabled}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          testimonialsSection: {
                            ...schoolConfig.testimonialsSection,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Testimonials
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-medium p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={schoolConfig.facilitiesSection.enabled}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          facilitiesSection: {
                            ...schoolConfig.facilitiesSection,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Our Facilities
                  </label>
                </div>
              </section>

              {/* Hero & Vision/Mission */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Hero Media &amp; Vision / Mission</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Media URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={schoolConfig.hero.mediaUrl}
                        onChange={(e) =>
                          setSchoolConfig({
                            ...schoolConfig,
                            hero: { ...schoolConfig.hero, mediaUrl: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                      />
                      {selectedSchoolId && user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder={schoolConfig.hero.mediaType === "video" ? "videos" : "images"}
                          accept={
                            schoolConfig.hero.mediaType === "video"
                              ? "video/mp4,video/webm,video/quicktime"
                              : "image/jpeg,image/png,image/webp,image/avif"
                          }
                          label={schoolConfig.hero.mediaType === "video" ? "Upload Video" : "Upload Image"}
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setSchoolConfig({
                              ...schoolConfig,
                              hero: { ...schoolConfig.hero, mediaUrl: url },
                            })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Media Type
                    </label>
                    <select
                      value={schoolConfig.hero.mediaType}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          hero: {
                            ...schoolConfig.hero,
                            mediaType: e.target.value as "video" | "image",
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    >
                      <option value="video">Video</option>
                      <option value="image">Image</option>
                    </select>
                  </div>
                </div>

                {schoolConfig.hero.mediaType === "video" && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Poster Image URL (shown instantly while video loads)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={schoolConfig.hero.posterUrl ?? ""}
                        placeholder="/image/about2.webp"
                        onChange={(e) =>
                          setSchoolConfig({
                            ...schoolConfig,
                            hero: { ...schoolConfig.hero, posterUrl: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                      />
                      {selectedSchoolId && user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload Poster"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setSchoolConfig({
                              ...schoolConfig,
                              hero: { ...schoolConfig.hero, posterUrl: url },
                            })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Vision Text
                    </label>
                    <textarea
                      rows={4}
                      value={schoolConfig.visionMission.visionText}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          visionMission: {
                            ...schoolConfig.visionMission,
                            visionText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Mission Text
                    </label>
                    <textarea
                      rows={4}
                      value={schoolConfig.visionMission.missionText}
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          visionMission: {
                            ...schoolConfig.visionMission,
                            missionText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                </div>
              </section>

              {/* Origin & History Editor */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Origin &amp; History</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Image, paragraphs, and Read More button shown in the Origin &amp; History section.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSchoolConfig({
                        ...schoolConfig,
                        historySummary: {
                          ...schoolConfig.historySummary,
                          paragraphs: [...schoolConfig.historySummary.paragraphs, ""],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Paragraph
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      History Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={schoolConfig.historySummary.image}
                        placeholder="/image/about2.webp"
                        onChange={(e) =>
                          setSchoolConfig({
                            ...schoolConfig,
                            historySummary: {
                              ...schoolConfig.historySummary,
                              image: e.target.value,
                            },
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                      />
                      {selectedSchoolId && user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setSchoolConfig({
                              ...schoolConfig,
                              historySummary: { ...schoolConfig.historySummary, image: url },
                            })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Image Alt Text
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.historySummary.imageAlt}
                      placeholder="School campus history"
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          historySummary: {
                            ...schoolConfig.historySummary,
                            imageAlt: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.historySummary.ctaText}
                      placeholder="Read More"
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          historySummary: {
                            ...schoolConfig.historySummary,
                            ctaText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Button Link
                    </label>
                    <input
                      type="text"
                      value={schoolConfig.historySummary.ctaHref}
                      placeholder="/about/beginning"
                      onChange={(e) =>
                        setSchoolConfig({
                          ...schoolConfig,
                          historySummary: {
                            ...schoolConfig.historySummary,
                            ctaHref: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Paragraphs ({schoolConfig.historySummary.paragraphs.length})
                  </label>
                  {schoolConfig.historySummary.paragraphs.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      No paragraphs yet. Click &ldquo;Add Paragraph&rdquo; to add history text.
                    </p>
                  ) : (
                    schoolConfig.historySummary.paragraphs.map((para, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <textarea
                          rows={3}
                          value={para}
                          placeholder={`Paragraph ${idx + 1}`}
                          onChange={(e) => {
                            const next = [...schoolConfig.historySummary.paragraphs];
                            next[idx] = e.target.value;
                            setSchoolConfig({
                              ...schoolConfig,
                              historySummary: {
                                ...schoolConfig.historySummary,
                                paragraphs: next,
                              },
                            });
                          }}
                          className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                        />
                        <button
                          type="button"
                          aria-label={`Remove paragraph ${idx + 1}`}
                          onClick={() => {
                            const next = schoolConfig.historySummary.paragraphs.filter(
                              (_, i) => i !== idx
                            );
                            setSchoolConfig({
                              ...schoolConfig,
                              historySummary: {
                                ...schoolConfig.historySummary,
                                paragraphs: next,
                              },
                            });
                          }}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0 mt-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Leadership Messages Editor (Principal / Chief Sevak) */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Leadership Messages ({schoolConfig.leadershipMessages.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Message from the Principal, Chief Sevak, or Management shown on the homepage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSchoolConfig({
                        ...schoolConfig,
                        leadershipMessages: [
                          ...schoolConfig.leadershipMessages,
                          {
                            id:
                              schoolConfig.leadershipMessages.some((m) => m.id === "principal")
                                ? `leadership-${Date.now()}`
                                : "principal",
                            title: "",
                            name: "",
                            role: "",
                            image: "",
                            greeting: "Hari Om!",
                            paragraphs: [""],
                            highlightQuote: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Leadership Message
                  </button>
                </div>

                {schoolConfig.leadershipMessages.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No leadership messages yet. Click &ldquo;Add Leadership Message&rdquo; to add one.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {schoolConfig.leadershipMessages.map((msg, idx) => {
                      const updateMsg = (patch: Partial<typeof msg>) => {
                        const next = [...schoolConfig.leadershipMessages];
                        next[idx] = { ...msg, ...patch };
                        setSchoolConfig({ ...schoolConfig, leadershipMessages: next });
                      };
                      return (
                        <div
                          key={msg.id}
                          className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                              {msg.title || `Message #${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${msg.title || "message"}`}
                              onClick={() =>
                                setSchoolConfig({
                                  ...schoolConfig,
                                  leadershipMessages: schoolConfig.leadershipMessages.filter(
                                    (_, i) => i !== idx
                                  ),
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Card Title
                              </label>
                              <input
                                type="text"
                                value={msg.title}
                                placeholder="MESSAGE FROM THE PRINCIPAL"
                                onChange={(e) => updateMsg({ title: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Name
                              </label>
                              <input
                                type="text"
                                value={msg.name}
                                placeholder="Full name"
                                onChange={(e) => updateMsg({ name: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Role
                              </label>
                              <input
                                type="text"
                                value={msg.role}
                                placeholder="Principal"
                                onChange={(e) => updateMsg({ role: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Photo Image URL
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={msg.image}
                                  placeholder="/image/principal.jpg"
                                  onChange={(e) => updateMsg({ image: e.target.value })}
                                  className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                />
                                {selectedSchoolId && user && (
                                  <AdminUploadButton
                                    schoolId={selectedSchoolId}
                                    folder="images"
                                    label="Upload"
                                    getToken={() => user.getIdToken()}
                                    onUploaded={(url) => updateMsg({ image: url })}
                                    onError={(errMsg) => setFeedback({ type: "err", text: errMsg })}
                                  />
                                )}
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Greeting
                              </label>
                              <input
                                type="text"
                                value={msg.greeting}
                                placeholder="Hari Om!"
                                onChange={(e) => updateMsg({ greeting: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Highlight Quote (Optional)
                              </label>
                              <input
                                type="text"
                                value={msg.highlightQuote ?? ""}
                                placeholder="Optional featured quote"
                                onChange={(e) => updateMsg({ highlightQuote: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="block text-[11px] font-bold uppercase text-slate-500">
                                Message Paragraphs ({msg.paragraphs.length})
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  updateMsg({ paragraphs: [...msg.paragraphs, ""] })
                                }
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-slate-900 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                Add Paragraph
                              </button>
                            </div>
                            {msg.paragraphs.map((p, pIdx) => (
                              <div key={pIdx} className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={p}
                                  placeholder={`Paragraph ${pIdx + 1}`}
                                  onChange={(e) => {
                                    const nextParas = [...msg.paragraphs];
                                    nextParas[pIdx] = e.target.value;
                                    updateMsg({ paragraphs: nextParas });
                                  }}
                                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                />
                                <button
                                  type="button"
                                  aria-label={`Remove message paragraph ${pIdx + 1}`}
                                  onClick={() =>
                                    updateMsg({
                                      paragraphs: msg.paragraphs.filter((_, i) => i !== pIdx),
                                    })
                                  }
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Facilities Editor */}
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Our Facilities Cards ({schoolConfig.facilitiesSection.items.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Cards displayed in the Our Facilities carousel/grid on the homepage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSchoolConfig({
                        ...schoolConfig,
                        facilitiesSection: {
                          ...schoolConfig.facilitiesSection,
                          enabled: true,
                          items: [
                            ...schoolConfig.facilitiesSection.items,
                            {
                              id: `facility-${Date.now()}`,
                              title: "",
                              href: "",
                              image: "",
                              desc: "",
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Facility Card
                  </button>
                </div>

                {schoolConfig.facilitiesSection.items.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No facility cards added yet. Click &ldquo;Add Facility Card&rdquo; to create one.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {schoolConfig.facilitiesSection.items.map((fac, idx) => (
                      <div
                        key={fac.id}
                        className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-xl border border-slate-200"
                      >
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={fac.title}
                            placeholder="Title (e.g. Library)"
                            onChange={(e) => {
                              const next = [...schoolConfig.facilitiesSection.items];
                              next[idx] = { ...fac, title: e.target.value };
                              setSchoolConfig({
                                ...schoolConfig,
                                facilitiesSection: { ...schoolConfig.facilitiesSection, items: next },
                              });
                            }}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Page Link
                          </label>
                          <input
                            type="text"
                            value={fac.href}
                            placeholder="Link (e.g. /facilities/library)"
                            onChange={(e) => {
                              const next = [...schoolConfig.facilitiesSection.items];
                              next[idx] = { ...fac, href: e.target.value };
                              setSchoolConfig({
                                ...schoolConfig,
                                facilitiesSection: { ...schoolConfig.facilitiesSection, items: next },
                              });
                            }}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Image URL
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={fac.image}
                              placeholder="Image URL (e.g. /facilities/library.jpg)"
                              onChange={(e) => {
                                const next = [...schoolConfig.facilitiesSection.items];
                                next[idx] = { ...fac, image: e.target.value };
                                setSchoolConfig({
                                  ...schoolConfig,
                                  facilitiesSection: {
                                    ...schoolConfig.facilitiesSection,
                                    items: next,
                                  },
                                });
                              }}
                              className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                            {selectedSchoolId && user && (
                              <AdminUploadButton
                                schoolId={selectedSchoolId}
                                folder="images"
                                label="Upload"
                                getToken={() => user.getIdToken()}
                                onUploaded={(url) => {
                                  const next = [...schoolConfig.facilitiesSection.items];
                                  next[idx] = { ...fac, image: url };
                                  setSchoolConfig({
                                    ...schoolConfig,
                                    facilitiesSection: {
                                      ...schoolConfig.facilitiesSection,
                                      items: next,
                                    },
                                  });
                                }}
                                onError={(msg) => setFeedback({ type: "err", text: msg })}
                              />
                            )}
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Short Description
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={fac.desc}
                              placeholder="Short description"
                              onChange={(e) => {
                                const next = [...schoolConfig.facilitiesSection.items];
                                next[idx] = { ...fac, desc: e.target.value };
                                setSchoolConfig({
                                  ...schoolConfig,
                                  facilitiesSection: {
                                    ...schoolConfig.facilitiesSection,
                                    items: next,
                                  },
                                });
                              }}
                              className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                            <button
                              type="button"
                              aria-label={`Remove ${fac.title || "facility"}`}
                              onClick={() => {
                                const next = schoolConfig.facilitiesSection.items.filter(
                                  (_, i) => i !== idx
                                );
                                setSchoolConfig({
                                  ...schoolConfig,
                                  facilitiesSection: {
                                    ...schoolConfig.facilitiesSection,
                                    items: next,
                                  },
                                });
                              }}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "overview" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Overview Hero &amp; Status</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Title
                    </label>
                    <input
                      type="text"
                      value={overviewPage.title}
                      onChange={(e) => setOverviewPage({ ...overviewPage, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={overviewPage.heroImage}
                        onChange={(e) =>
                          setOverviewPage({ ...overviewPage, heroImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setOverviewPage({ ...overviewPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={overviewPage.status}
                      onChange={(e) =>
                        setOverviewPage({
                          ...overviewPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={overviewPage.subtitle}
                    onChange={(e) =>
                      setOverviewPage({ ...overviewPage, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Overview Sections ({overviewPage.data.sections.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Alternating story blocks displayed on `/about/overview`.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOverviewPage({
                        ...overviewPage,
                        data: {
                          ...overviewPage.data,
                          sections: [
                            ...overviewPage.data.sections,
                            {
                              id: `section-${Date.now()}`,
                              title: "",
                              iconName: "Leaf",
                              content: "",
                              image: "/image/about1.avif",
                              color: "from-emerald-500/20 to-teal-500/5",
                              iconColor: "text-emerald-500",
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Section
                  </button>
                </div>

                {overviewPage.data.sections.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No overview sections yet. Click &ldquo;Add Section&rdquo; to add one.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {overviewPage.data.sections.map((sec, idx) => {
                      const updateSec = (patch: Partial<OverviewSectionDraft>) => {
                        const next = [...overviewPage.data.sections];
                        next[idx] = { ...sec, ...patch };
                        setOverviewPage({
                          ...overviewPage,
                          data: { ...overviewPage.data, sections: next },
                        });
                      };
                      return (
                        <div
                          key={sec.id}
                          className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                              {sec.title || `Section #${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${sec.title || "section"}`}
                              onClick={() =>
                                setOverviewPage({
                                  ...overviewPage,
                                  data: {
                                    ...overviewPage.data,
                                    sections: overviewPage.data.sections.filter(
                                      (_, i) => i !== idx
                                    ),
                                  },
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Section Title
                              </label>
                              <input
                                type="text"
                                value={sec.title}
                                placeholder="e.g. In the Lap of Nature"
                                onChange={(e) => updateSec({ title: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Icon
                              </label>
                              <select
                                value={sec.iconName}
                                onChange={(e) => updateSec({ iconName: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              >
                                <option value="Leaf">Leaf</option>
                                <option value="BookOpen">BookOpen</option>
                                <option value="MonitorPlay">MonitorPlay</option>
                                <option value="History">History</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Image URL
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={sec.image}
                                  placeholder="/image/about1.avif"
                                  onChange={(e) => updateSec({ image: e.target.value })}
                                  className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                />
                                {user && (
                                  <AdminUploadButton
                                    schoolId={selectedSchoolId}
                                    folder="images"
                                    label="Upload"
                                    getToken={() => user.getIdToken()}
                                    onUploaded={(url) => updateSec({ image: url })}
                                    onError={(msg) => setFeedback({ type: "err", text: msg })}
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Content
                            </label>
                            <textarea
                              rows={3}
                              value={sec.content}
                              placeholder="Section description..."
                              onChange={(e) => updateSec({ content: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Overview Gallery Images ({overviewPage.data.galleryImages.length})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOverviewPage({
                        ...overviewPage,
                        data: {
                          ...overviewPage.data,
                          galleryImages: [
                            ...overviewPage.data.galleryImages,
                            {
                              src: "",
                              colSpan: "col-span-2 md:col-span-1",
                              rowSpan: "row-span-1",
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Gallery Image
                  </button>
                </div>
                <div className="space-y-2.5">
                  {overviewPage.data.galleryImages.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={img.src}
                        placeholder="Image URL (e.g. /image/about4.jpg)"
                        onChange={(e) => {
                          const next = [...overviewPage.data.galleryImages];
                          next[idx] = { ...img, src: e.target.value };
                          setOverviewPage({
                            ...overviewPage,
                            data: { ...overviewPage.data, galleryImages: next },
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) => {
                            const next = [...overviewPage.data.galleryImages];
                            next[idx] = { ...img, src: url };
                            setOverviewPage({
                              ...overviewPage,
                              data: { ...overviewPage.data, galleryImages: next },
                            });
                          }}
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                      <button
                        type="button"
                        aria-label={`Remove gallery image ${idx + 1}`}
                        onClick={() =>
                          setOverviewPage({
                            ...overviewPage,
                            data: {
                              ...overviewPage.data,
                              galleryImages: overviewPage.data.galleryImages.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          })
                        }
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "beginning" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Beginning Hero &amp; Quote</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Title
                    </label>
                    <input
                      type="text"
                      value={beginningPage.title}
                      onChange={(e) =>
                        setBeginningPage({ ...beginningPage, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={beginningPage.heroImage}
                        onChange={(e) =>
                          setBeginningPage({ ...beginningPage, heroImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setBeginningPage({ ...beginningPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={beginningPage.status}
                      onChange={(e) =>
                        setBeginningPage({
                          ...beginningPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={beginningPage.subtitle}
                    onChange={(e) =>
                      setBeginningPage({ ...beginningPage, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Founding Date Label
                    </label>
                    <input
                      type="text"
                      value={beginningPage.data.foundingDateLabel}
                      placeholder="e.g. 23 Oct 1985"
                      onChange={(e) =>
                        setBeginningPage({
                          ...beginningPage,
                          data: { ...beginningPage.data, foundingDateLabel: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Quote Headline
                    </label>
                    <input
                      type="text"
                      value={beginningPage.data.quoteHeadline}
                      onChange={(e) =>
                        setBeginningPage({
                          ...beginningPage,
                          data: { ...beginningPage.data, quoteHeadline: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Quote Highlight
                    </label>
                    <input
                      type="text"
                      value={beginningPage.data.quoteHighlight}
                      onChange={(e) =>
                        setBeginningPage({
                          ...beginningPage,
                          data: { ...beginningPage.data, quoteHighlight: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Quote Body
                  </label>
                  <textarea
                    rows={3}
                    value={beginningPage.data.quoteBody}
                    onChange={(e) =>
                      setBeginningPage({
                        ...beginningPage,
                        data: { ...beginningPage.data, quoteBody: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Timeline Chapters ({beginningPage.data.chapters.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Historical milestones shown on `/about/beginning`.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBeginningPage({
                        ...beginningPage,
                        data: {
                          ...beginningPage.data,
                          chapters: [
                            ...beginningPage.data.chapters,
                            {
                              year: "",
                              label: "",
                              date: "",
                              headline: "",
                              body: "",
                              accent: "#FF6A00",
                              milestone: false,
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Chapter
                  </button>
                </div>

                {beginningPage.data.chapters.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No timeline chapters yet. Click &ldquo;Add Chapter&rdquo; to add one.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {beginningPage.data.chapters.map((ch, idx) => {
                      const updateChapter = (patch: Partial<BeginningChapterDraft>) => {
                        const next = [...beginningPage.data.chapters];
                        next[idx] = { ...ch, ...patch };
                        setBeginningPage({
                          ...beginningPage,
                          data: { ...beginningPage.data, chapters: next },
                        });
                      };
                      return (
                        <div
                          key={idx}
                          className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                              {ch.year || `Chapter #${idx + 1}`} {ch.headline ? `— ${ch.headline}` : ""}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove chapter ${idx + 1}`}
                              onClick={() =>
                                setBeginningPage({
                                  ...beginningPage,
                                  data: {
                                    ...beginningPage.data,
                                    chapters: beginningPage.data.chapters.filter(
                                      (_, i) => i !== idx
                                    ),
                                  },
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Year
                              </label>
                              <input
                                type="text"
                                value={ch.year}
                                placeholder="e.g. 1985"
                                onChange={(e) => updateChapter({ year: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Label
                              </label>
                              <input
                                type="text"
                                value={ch.label}
                                placeholder="e.g. The Founding"
                                onChange={(e) => updateChapter({ label: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Date / Subtitle
                              </label>
                              <input
                                type="text"
                                value={ch.date}
                                placeholder="e.g. 23 October"
                                onChange={(e) => updateChapter({ date: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Headline
                              </label>
                              <input
                                type="text"
                                value={ch.headline}
                                placeholder="e.g. A Dream Takes Root"
                                onChange={(e) => updateChapter({ headline: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Body
                            </label>
                            <textarea
                              rows={2}
                              value={ch.body}
                              placeholder="Chapter story..."
                              onChange={(e) => updateChapter({ body: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "academics" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Academic Hero &amp; Curriculum
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={academicsPage.heroImage}
                        onChange={(e) =>
                          setAcademicsPage({ ...academicsPage, heroImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setAcademicsPage({ ...academicsPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Affiliation / Reg No.
                    </label>
                    <input
                      type="text"
                      value={academicsPage.data.affiliationRegNo}
                      placeholder="e.g. Reg No. 930434"
                      onChange={(e) =>
                        setAcademicsPage({
                          ...academicsPage,
                          data: { ...academicsPage.data, affiliationRegNo: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={academicsPage.status}
                      onChange={(e) =>
                        setAcademicsPage({
                          ...academicsPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Curriculum Title
                    </label>
                    <input
                      type="text"
                      value={academicsPage.data.curriculumTitle}
                      onChange={(e) =>
                        setAcademicsPage({
                          ...academicsPage,
                          data: { ...academicsPage.data, curriculumTitle: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Curriculum Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={academicsPage.data.curriculumImage}
                        onChange={(e) =>
                          setAcademicsPage({
                            ...academicsPage,
                            data: { ...academicsPage.data, curriculumImage: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setAcademicsPage({
                              ...academicsPage,
                              data: { ...academicsPage.data, curriculumImage: url },
                            })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Curriculum Description
                  </label>
                  <textarea
                    rows={3}
                    value={academicsPage.data.curriculumBody}
                    onChange={(e) =>
                      setAcademicsPage({
                        ...academicsPage,
                        data: { ...academicsPage.data, curriculumBody: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Banner Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={academicsPage.data.fillerImage}
                        onChange={(e) =>
                          setAcademicsPage({
                            ...academicsPage,
                            data: { ...academicsPage.data, fillerImage: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setAcademicsPage({
                              ...academicsPage,
                              data: { ...academicsPage.data, fillerImage: url },
                            })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Banner Quote Text
                    </label>
                    <input
                      type="text"
                      value={academicsPage.data.fillerText}
                      onChange={(e) =>
                        setAcademicsPage({
                          ...academicsPage,
                          data: { ...academicsPage.data, fillerText: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Academic Stages ({academicsPage.data.stages.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Stages displayed on `/about/academic` and `/academics`.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAcademicsPage({
                        ...academicsPage,
                        data: {
                          ...academicsPage.data,
                          stages: [
                            ...academicsPage.data.stages,
                            {
                              id: `stage-${Date.now()}`,
                              name: "",
                              age: "",
                              desc: "",
                              iconName: "Shapes",
                              color: "from-amber-400 to-orange-500",
                              bg: "bg-orange-50",
                              border: "border-orange-100",
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Stage
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Stages Intro Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={academicsPage.data.stagesSubtitle}
                    onChange={(e) =>
                      setAcademicsPage({
                        ...academicsPage,
                        data: { ...academicsPage.data, stagesSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                {academicsPage.data.stages.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No academic stages yet. Click &ldquo;Add Stage&rdquo; to create one.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {academicsPage.data.stages.map((st, idx) => {
                      const updateStage = (patch: Partial<AcademicStageDraft>) => {
                        const next = [...academicsPage.data.stages];
                        next[idx] = { ...st, ...patch };
                        setAcademicsPage({
                          ...academicsPage,
                          data: { ...academicsPage.data, stages: next },
                        });
                      };
                      return (
                        <div
                          key={st.id}
                          className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                              {st.name || `Stage #${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${st.name || "stage"}`}
                              onClick={() =>
                                setAcademicsPage({
                                  ...academicsPage,
                                  data: {
                                    ...academicsPage.data,
                                    stages: academicsPage.data.stages.filter((_, i) => i !== idx),
                                  },
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Stage Name
                              </label>
                              <input
                                type="text"
                                value={st.name}
                                placeholder="e.g. Pre-Primary"
                                onChange={(e) => updateStage({ name: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Age / Level Label
                              </label>
                              <input
                                type="text"
                                value={st.age}
                                placeholder="e.g. Early Years"
                                onChange={(e) => updateStage({ age: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Icon
                              </label>
                              <select
                                value={st.iconName}
                                onChange={(e) => updateStage({ iconName: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              >
                                <option value="Shapes">Shapes</option>
                                <option value="Library">Library</option>
                                <option value="Layers">Layers</option>
                                <option value="BookMarked">BookMarked</option>
                                <option value="GraduationCap">GraduationCap</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Description
                            </label>
                            <textarea
                              rows={2}
                              value={st.desc}
                              placeholder="Stage description..."
                              onChange={(e) => updateStage({ desc: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "studentCouncil" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Student Council Hero &amp; Quote
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={studentCouncilPage.title}
                      onChange={(e) =>
                        setStudentCouncilPage({ ...studentCouncilPage, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={studentCouncilPage.heroImage}
                        onChange={(e) =>
                          setStudentCouncilPage({
                            ...studentCouncilPage,
                            heroImage: e.target.value,
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setStudentCouncilPage({ ...studentCouncilPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={studentCouncilPage.status}
                      onChange={(e) =>
                        setStudentCouncilPage({
                          ...studentCouncilPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Featured Quote
                  </label>
                  <textarea
                    rows={2}
                    value={studentCouncilPage.data.quote}
                    onChange={(e) =>
                      setStudentCouncilPage({
                        ...studentCouncilPage,
                        data: { ...studentCouncilPage.data, quote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Closing Note
                  </label>
                  <textarea
                    rows={2}
                    value={studentCouncilPage.data.closingNote}
                    onChange={(e) =>
                      setStudentCouncilPage({
                        ...studentCouncilPage,
                        data: { ...studentCouncilPage.data, closingNote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Description Paragraphs ({studentCouncilPage.data.paragraphs.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setStudentCouncilPage({
                        ...studentCouncilPage,
                        data: {
                          ...studentCouncilPage.data,
                          paragraphs: [...studentCouncilPage.data.paragraphs, ""],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Paragraph
                  </button>
                </div>
                {studentCouncilPage.data.paragraphs.map((p, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <textarea
                      rows={3}
                      value={p}
                      placeholder={`Paragraph ${idx + 1}`}
                      onChange={(e) => {
                        const next = [...studentCouncilPage.data.paragraphs];
                        next[idx] = e.target.value;
                        setStudentCouncilPage({
                          ...studentCouncilPage,
                          data: { ...studentCouncilPage.data, paragraphs: next },
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                    <button
                      type="button"
                      aria-label={`Remove paragraph ${idx + 1}`}
                      onClick={() =>
                        setStudentCouncilPage({
                          ...studentCouncilPage,
                          data: {
                            ...studentCouncilPage.data,
                            paragraphs: studentCouncilPage.data.paragraphs.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Council Roles ({studentCouncilPage.data.roles.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setStudentCouncilPage({
                        ...studentCouncilPage,
                        data: {
                          ...studentCouncilPage.data,
                          roles: [...studentCouncilPage.data.roles, ""],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Role
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {studentCouncilPage.data.roles.map((r, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={r}
                        placeholder="e.g. Head Boy & Head Girl"
                        onChange={(e) => {
                          const next = [...studentCouncilPage.data.roles];
                          next[idx] = e.target.value;
                          setStudentCouncilPage({
                            ...studentCouncilPage,
                            data: { ...studentCouncilPage.data, roles: next },
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      <button
                        type="button"
                        aria-label={`Remove role ${idx + 1}`}
                        onClick={() =>
                          setStudentCouncilPage({
                            ...studentCouncilPage,
                            data: {
                              ...studentCouncilPage.data,
                              roles: studentCouncilPage.data.roles.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "chinmayaBlossoms" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Chinmaya Blossoms Details
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={chinmayaBlossomsPage.title}
                      onChange={(e) =>
                        setChinmayaBlossomsPage({
                          ...chinmayaBlossomsPage,
                          title: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={chinmayaBlossomsPage.heroImage}
                        onChange={(e) =>
                          setChinmayaBlossomsPage({
                            ...chinmayaBlossomsPage,
                            heroImage: e.target.value,
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setChinmayaBlossomsPage({ ...chinmayaBlossomsPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={chinmayaBlossomsPage.status}
                      onChange={(e) =>
                        setChinmayaBlossomsPage({
                          ...chinmayaBlossomsPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={chinmayaBlossomsPage.data.heading}
                      onChange={(e) =>
                        setChinmayaBlossomsPage({
                          ...chinmayaBlossomsPage,
                          data: { ...chinmayaBlossomsPage.data, heading: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Feature Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={chinmayaBlossomsPage.data.image}
                        onChange={(e) =>
                          setChinmayaBlossomsPage({
                            ...chinmayaBlossomsPage,
                            data: { ...chinmayaBlossomsPage.data, image: e.target.value },
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setChinmayaBlossomsPage({
                              ...chinmayaBlossomsPage,
                              data: { ...chinmayaBlossomsPage.data, image: url },
                            })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Paragraphs ({chinmayaBlossomsPage.data.paragraphs.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setChinmayaBlossomsPage({
                        ...chinmayaBlossomsPage,
                        data: {
                          ...chinmayaBlossomsPage.data,
                          paragraphs: [...chinmayaBlossomsPage.data.paragraphs, ""],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Paragraph
                  </button>
                </div>
                {chinmayaBlossomsPage.data.paragraphs.map((p, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <textarea
                      rows={3}
                      value={p}
                      placeholder={`Paragraph ${idx + 1}`}
                      onChange={(e) => {
                        const next = [...chinmayaBlossomsPage.data.paragraphs];
                        next[idx] = e.target.value;
                        setChinmayaBlossomsPage({
                          ...chinmayaBlossomsPage,
                          data: { ...chinmayaBlossomsPage.data, paragraphs: next },
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                    <button
                      type="button"
                      aria-label={`Remove paragraph ${idx + 1}`}
                      onClick={() =>
                        setChinmayaBlossomsPage({
                          ...chinmayaBlossomsPage,
                          data: {
                            ...chinmayaBlossomsPage.data,
                            paragraphs: chinmayaBlossomsPage.data.paragraphs.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </section>
            </div>
          )}

          {activeTab === "nep" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">NEP Hero &amp; Status</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={nepPage.title}
                      onChange={(e) => setNepPage({ ...nepPage, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={nepPage.heroImage}
                        onChange={(e) => setNepPage({ ...nepPage, heroImage: e.target.value })}
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) => setNepPage({ ...nepPage, heroImage: url })}
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={nepPage.status}
                      onChange={(e) =>
                        setNepPage({
                          ...nepPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={nepPage.subtitle}
                    onChange={(e) => setNepPage({ ...nepPage, subtitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      NEP Gallery Items ({nepPage.data.items.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Images and captions shown in `/academics/nep`.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNepPage({
                        ...nepPage,
                        data: {
                          items: [
                            ...nepPage.data.items,
                            { id: `nep-${Date.now()}`, src: "", alt: "" },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add NEP Image
                  </button>
                </div>

                {nepPage.data.items.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No NEP images yet. Click &ldquo;Add NEP Image&rdquo; to add one.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {nepPage.data.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200 items-end"
                      >
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Image URL
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={item.src}
                              placeholder="/image/NEP1.jpeg"
                              onChange={(e) => {
                                const next = [...nepPage.data.items];
                                next[idx] = { ...item, src: e.target.value };
                                setNepPage({ ...nepPage, data: { items: next } });
                              }}
                              className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                            {user && (
                              <AdminUploadButton
                                schoolId={selectedSchoolId}
                                folder="images"
                                label="Upload"
                                getToken={() => user.getIdToken()}
                                onUploaded={(url) => {
                                  const next = [...nepPage.data.items];
                                  next[idx] = { ...item, src: url };
                                  setNepPage({ ...nepPage, data: { items: next } });
                                }}
                                onError={(msg) => setFeedback({ type: "err", text: msg })}
                              />
                            )}
                          </div>
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Title / Caption
                            </label>
                            <input
                              type="text"
                              value={item.alt}
                              placeholder="e.g. NEP Activity 1"
                              onChange={(e) => {
                                const next = [...nepPage.data.items];
                                next[idx] = { ...item, alt: e.target.value };
                                setNepPage({ ...nepPage, data: { items: next } });
                              }}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${item.alt || "NEP image"}`}
                            onClick={() =>
                              setNepPage({
                                ...nepPage,
                                data: {
                                  items: nepPage.data.items.filter((_, i) => i !== idx),
                                },
                              })
                            }
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "examination" && selectedSchoolId && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Examination Details
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={examinationPage.title}
                      onChange={(e) =>
                        setExaminationPage({ ...examinationPage, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={examinationPage.heroImage}
                        onChange={(e) =>
                          setExaminationPage({
                            ...examinationPage,
                            heroImage: e.target.value,
                          })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setExaminationPage({ ...examinationPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={examinationPage.status}
                      onChange={(e) =>
                        setExaminationPage({
                          ...examinationPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={examinationPage.subtitle}
                    onChange={(e) =>
                      setExaminationPage({ ...examinationPage, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Examination Guidelines / Schedule Body
                  </label>
                  <textarea
                    rows={5}
                    value={examinationPage.data.body}
                    placeholder="Enter general examination assessment pattern and guidelines..."
                    onChange={(e) =>
                      setExaminationPage({
                        ...examinationPage,
                        data: { ...examinationPage.data, body: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Examinations &amp; Schedules ({examinationPage.data.exams.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Add individual exams with dates, classes, notes, and timetable PDFs or images.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newId = `exam-${Date.now()}`;
                      setExaminationPage({
                        ...examinationPage,
                        data: {
                          ...examinationPage.data,
                          exams: [
                            ...examinationPage.data.exams,
                            {
                              id: newId,
                              title: "",
                              dateLabel: "",
                              classes: "",
                              description: "",
                              attachmentUrl: "",
                            },
                          ],
                        },
                      });
                      setEditingExamId(newId);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Examination
                  </button>
                </div>

                {examinationPage.data.exams.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-4 text-center border border-dashed border-slate-200 rounded-lg">
                    No examinations added yet. Click &ldquo;Add Examination&rdquo; to add one.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {examinationPage.data.exams.map((exam, idx) => {
                      const isExpanded = editingExamId === exam.id;
                      const updateExam = (patch: Partial<ExaminationItemDraft>) => {
                        const next = examinationPage.data.exams.map((item, i) =>
                          i === idx ? { ...item, ...patch } : item
                        );
                        setExaminationPage({
                          ...examinationPage,
                          data: { ...examinationPage.data, exams: next },
                        });
                      };

                      return (
                        <div
                          key={exam.id}
                          className="border border-slate-200 rounded-xl bg-slate-50/70 overflow-hidden"
                        >
                          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white">
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-slate-900 truncate">
                                {exam.title || `Untitled Examination #${idx + 1}`}
                              </div>
                              <div className="text-xs text-slate-500 truncate mt-0.5">
                                {[exam.dateLabel, exam.classes, exam.attachmentUrl ? "Timetable attached" : ""]
                                  .filter(Boolean)
                                  .join(" • ") || "No date or classes set yet"}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingExamId(isExpanded ? null : exam.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                {isExpanded ? "Close" : "Edit"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = examinationPage.data.exams.filter((_, i) => i !== idx);
                                  setExaminationPage({
                                    ...examinationPage,
                                    data: { ...examinationPage.data, exams: next },
                                  });
                                  if (isExpanded) setEditingExamId(null);
                                }}
                                aria-label="Delete examination"
                                className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="p-4 border-t border-slate-200 space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Exam Title
                                  </label>
                                  <input
                                    type="text"
                                    value={exam.title}
                                    placeholder="e.g. First Terminal Examination"
                                    onChange={(e) => updateExam({ title: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Date / Schedule
                                  </label>
                                  <input
                                    type="text"
                                    value={exam.dateLabel}
                                    placeholder="e.g. Oct 12 – Oct 22, 2026"
                                    onChange={(e) => updateExam({ dateLabel: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Classes / Grades
                                  </label>
                                  <input
                                    type="text"
                                    value={exam.classes}
                                    placeholder="e.g. Classes I – XII"
                                    onChange={(e) => updateExam({ classes: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                  Timetable / Circular (PDF or Image URL)
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={exam.attachmentUrl}
                                    placeholder="Optional PDF or timetable image URL"
                                    onChange={(e) => updateExam({ attachmentUrl: e.target.value })}
                                    className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                  />
                                  {user && (
                                    <AdminUploadButton
                                      schoolId={selectedSchoolId}
                                      folder="documents"
                                      accept=".pdf,image/*"
                                      label="Upload File"
                                      getToken={() => user.getIdToken()}
                                      onUploaded={(url) => updateExam({ attachmentUrl: url })}
                                      onError={(msg) => setFeedback({ type: "err", text: msg })}
                                    />
                                  )}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                  Notes / Guidelines (Optional)
                                </label>
                                <textarea
                                  rows={2}
                                  value={exam.description}
                                  placeholder="Optional syllabus notes, reporting time, or instructions..."
                                  onChange={(e) => updateExam({ description: e.target.value })}
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "activities" && selectedSchoolId && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4 flex flex-wrap gap-2">
                {(Object.keys(ACTIVITY_PAGE_META) as ActivityPageId[]).map((actId) => (
                  <button
                    key={actId}
                    type="button"
                    onClick={() => setActiveActivityId(actId)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors ${activeActivityId === actId
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                  >
                    {ACTIVITY_PAGE_META[actId].label}
                  </button>
                ))}
              </div>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {ACTIVITY_PAGE_META[activeActivityId].label} (
                    {ACTIVITY_PAGE_META[activeActivityId].route})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={activityPage.title}
                      onChange={(e) => setActivityPage({ ...activityPage, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={activityPage.heroImage}
                        onChange={(e) =>
                          setActivityPage({ ...activityPage, heroImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setActivityPage({ ...activityPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={activityPage.status}
                      onChange={(e) =>
                        setActivityPage({
                          ...activityPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={activityPage.subtitle}
                      onChange={(e) =>
                        setActivityPage({ ...activityPage, subtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={activityPage.data.heading}
                      onChange={(e) =>
                        setActivityPage({
                          ...activityPage,
                          data: { ...activityPage.data, heading: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Gallery Images ({activityPage.data.images.length})
                      </label>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        First 2 images appear in the top showcase; any extra images appear in the More Highlights gallery below.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          multiple
                          label="Upload Photos"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setActivityPage((prev) => ({
                              ...prev,
                              data: {
                                ...prev.data,
                                images: [...prev.data.images.filter(Boolean), url],
                              },
                            }))
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setActivityPage({
                            ...activityPage,
                            data: {
                              ...activityPage.data,
                              images: [...activityPage.data.images, ""],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Image
                      </button>
                    </div>
                  </div>

                  {activityPage.data.images.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-3 text-center border border-dashed border-slate-200 rounded-lg">
                      No gallery images yet. Click &ldquo;Upload Photos&rdquo; or &ldquo;Add Image&rdquo;.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {activityPage.data.images.map((imgUrl, idx) => (
                        <div key={`act-img-${idx}`} className="flex items-center gap-2">
                          <div className="w-12 h-9 rounded border border-slate-200 bg-slate-100 overflow-hidden shrink-0">
                            {imgUrl ? (
                              <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                            ) : null}
                          </div>
                          <input
                            type="text"
                            value={imgUrl}
                            placeholder={`Image ${idx + 1} URL`}
                            onChange={(e) => {
                              const next = [...activityPage.data.images];
                              next[idx] = e.target.value;
                              setActivityPage({
                                ...activityPage,
                                data: { ...activityPage.data, images: next },
                              });
                            }}
                            className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                          />
                          {user && (
                            <AdminUploadButton
                              schoolId={selectedSchoolId}
                              folder="images"
                              label="Upload"
                              getToken={() => user.getIdToken()}
                              onUploaded={(url) => {
                                const next = [...activityPage.data.images];
                                next[idx] = url;
                                setActivityPage({
                                  ...activityPage,
                                  data: { ...activityPage.data, images: next },
                                });
                              }}
                              onError={(msg) => setFeedback({ type: "err", text: msg })}
                            />
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setActivityPage({
                                ...activityPage,
                                data: {
                                  ...activityPage.data,
                                  images: activityPage.data.images.filter((_, i) => i !== idx),
                                },
                              })
                            }
                            aria-label="Remove image"
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Paragraphs ({activityPage.data.paragraphs.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setActivityPage({
                        ...activityPage,
                        data: {
                          ...activityPage.data,
                          paragraphs: [...activityPage.data.paragraphs, ""],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Paragraph
                  </button>
                </div>
                {activityPage.data.paragraphs.map((p, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <textarea
                      rows={3}
                      value={p}
                      placeholder={`Paragraph ${idx + 1}`}
                      onChange={(e) => {
                        const next = [...activityPage.data.paragraphs];
                        next[idx] = e.target.value;
                        setActivityPage({
                          ...activityPage,
                          data: { ...activityPage.data, paragraphs: next },
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                    <button
                      type="button"
                      aria-label={`Remove paragraph ${idx + 1}`}
                      onClick={() =>
                        setActivityPage({
                          ...activityPage,
                          data: {
                            ...activityPage.data,
                            paragraphs: activityPage.data.paragraphs.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </section>
            </div>
          )}

          {activeTab === "facilities" && selectedSchoolId && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4 flex flex-wrap gap-2">
                {(Object.keys(FACILITY_PAGE_META) as FacilityPageId[]).map((facId) => (
                  <button
                    key={facId}
                    type="button"
                    onClick={() => setActiveFacilityId(facId)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors ${activeFacilityId === facId
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                  >
                    {FACILITY_PAGE_META[facId].label}
                  </button>
                ))}
              </div>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {FACILITY_PAGE_META[activeFacilityId].label} (
                    {FACILITY_PAGE_META[activeFacilityId].route})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={facilityPage.title}
                      onChange={(e) => setFacilityPage({ ...facilityPage, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={facilityPage.heroImage}
                        onChange={(e) =>
                          setFacilityPage({ ...facilityPage, heroImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setFacilityPage({ ...facilityPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={facilityPage.status}
                      onChange={(e) =>
                        setFacilityPage({
                          ...facilityPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={facilityPage.subtitle}
                    onChange={(e) =>
                      setFacilityPage({ ...facilityPage, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                {activeFacilityId !== "facilities-labs" && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={facilityPage.data.heading}
                          onChange={(e) =>
                            setFacilityPage({
                              ...facilityPage,
                              data: { ...facilityPage.data, heading: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-3 pt-2 border-t border-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                              Facility Images ({facilityPage.data.images.length})
                            </label>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Primary image(s) appear in the top showcase; any extra images appear in the More Highlights gallery below.
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {user && (
                              <AdminUploadButton
                                schoolId={selectedSchoolId}
                                folder="images"
                                multiple
                                label="Upload Photos"
                                getToken={() => user.getIdToken()}
                                onUploaded={(url) =>
                                  setFacilityPage((prev) => ({
                                    ...prev,
                                    data: {
                                      ...prev.data,
                                      images: [...prev.data.images.filter(Boolean), url],
                                    },
                                  }))
                                }
                                onError={(msg) => setFeedback({ type: "err", text: msg })}
                              />
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setFacilityPage({
                                  ...facilityPage,
                                  data: {
                                    ...facilityPage.data,
                                    images: [...facilityPage.data.images, ""],
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add Image
                            </button>
                          </div>
                        </div>

                        {facilityPage.data.images.length === 0 ? (
                          <p className="text-xs text-slate-500 italic py-3 text-center border border-dashed border-slate-200 rounded-lg">
                            No facility images yet. Click &ldquo;Upload Photos&rdquo; or &ldquo;Add Image&rdquo;.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {facilityPage.data.images.map((imgUrl, idx) => (
                              <div key={`fac-img-${idx}`} className="flex items-center gap-2">
                                <div className="w-12 h-9 rounded border border-slate-200 bg-slate-100 overflow-hidden shrink-0">
                                  {imgUrl ? (
                                    <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                                  ) : null}
                                </div>
                                <input
                                  type="text"
                                  value={imgUrl}
                                  placeholder={`Image ${idx + 1} URL`}
                                  onChange={(e) => {
                                    const next = [...facilityPage.data.images];
                                    next[idx] = e.target.value;
                                    setFacilityPage({
                                      ...facilityPage,
                                      data: { ...facilityPage.data, images: next },
                                    });
                                  }}
                                  className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                />
                                {user && (
                                  <AdminUploadButton
                                    schoolId={selectedSchoolId}
                                    folder="images"
                                    label="Upload"
                                    getToken={() => user.getIdToken()}
                                    onUploaded={(url) => {
                                      const next = [...facilityPage.data.images];
                                      next[idx] = url;
                                      setFacilityPage({
                                        ...facilityPage,
                                        data: { ...facilityPage.data, images: next },
                                      });
                                    }}
                                    onError={(msg) => setFeedback({ type: "err", text: msg })}
                                  />
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFacilityPage({
                                      ...facilityPage,
                                      data: {
                                        ...facilityPage.data,
                                        images: facilityPage.data.images.filter((_, i) => i !== idx),
                                      },
                                    })
                                  }
                                  aria-label="Remove image"
                                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </section>

              {activeFacilityId === "facilities-labs" ? (
                <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Laboratories ({facilityPage.data.labs.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setFacilityPage({
                          ...facilityPage,
                          data: {
                            ...facilityPage.data,
                            labs: [
                              ...facilityPage.data.labs,
                              { title: "", image: "", description: "" },
                            ],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Lab
                    </button>
                  </div>
                  <div className="space-y-4">
                    {facilityPage.data.labs.map((lab, idx) => {
                      const updateLab = (patch: Partial<FacilityLabDraft>) => {
                        const next = [...facilityPage.data.labs];
                        next[idx] = { ...lab, ...patch };
                        setFacilityPage({
                          ...facilityPage,
                          data: { ...facilityPage.data, labs: next },
                        });
                      };
                      return (
                        <div
                          key={idx}
                          className="bg-slate-50/80 p-4 rounded-xl border border-slate-200 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                              {lab.title || `Lab #${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${lab.title || "lab"}`}
                              onClick={() =>
                                setFacilityPage({
                                  ...facilityPage,
                                  data: {
                                    ...facilityPage.data,
                                    labs: facilityPage.data.labs.filter((_, i) => i !== idx),
                                  },
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Lab Name
                              </label>
                              <input
                                type="text"
                                value={lab.title}
                                placeholder="e.g. Physics Lab"
                                onChange={(e) => updateLab({ title: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                Image URL
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={lab.image}
                                  placeholder="/facilities/phy lab.jpg"
                                  onChange={(e) => updateLab({ image: e.target.value })}
                                  className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                />
                                {user && (
                                  <AdminUploadButton
                                    schoolId={selectedSchoolId}
                                    folder="images"
                                    label="Upload"
                                    getToken={() => user.getIdToken()}
                                    onUploaded={(url) => updateLab({ image: url })}
                                    onError={(msg) => setFeedback({ type: "err", text: msg })}
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Description
                            </label>
                            <textarea
                              rows={2}
                              value={lab.description}
                              onChange={(e) => updateLab({ description: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : (
                <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Paragraphs ({facilityPage.data.paragraphs.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setFacilityPage({
                          ...facilityPage,
                          data: {
                            ...facilityPage.data,
                            paragraphs: [...facilityPage.data.paragraphs, ""],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Paragraph
                    </button>
                  </div>
                  {facilityPage.data.paragraphs.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <textarea
                        rows={3}
                        value={p}
                        placeholder={`Paragraph ${idx + 1}`}
                        onChange={(e) => {
                          const next = [...facilityPage.data.paragraphs];
                          next[idx] = e.target.value;
                          setFacilityPage({
                            ...facilityPage,
                            data: { ...facilityPage.data, paragraphs: next },
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      <button
                        type="button"
                        aria-label={`Remove paragraph ${idx + 1}`}
                        onClick={() =>
                          setFacilityPage({
                            ...facilityPage,
                            data: {
                              ...facilityPage.data,
                              paragraphs: facilityPage.data.paragraphs.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          })
                        }
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer mt-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </section>
              )}
            </div>
          )}

          {activeTab === "innovation" && selectedSchoolId && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4 flex flex-wrap gap-2">
                {(Object.keys(INNOVATION_PAGE_META) as InnovationPageId[]).map((invId) => (
                  <button
                    key={invId}
                    type="button"
                    onClick={() => setActiveInnovationId(invId)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors ${activeInnovationId === invId
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                  >
                    {INNOVATION_PAGE_META[invId].label}
                  </button>
                ))}
              </div>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {INNOVATION_PAGE_META[activeInnovationId].label} (
                    {INNOVATION_PAGE_META[activeInnovationId].route})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={innovationPage.title}
                      onChange={(e) =>
                        setInnovationPage({ ...innovationPage, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Hero Image URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={innovationPage.heroImage}
                        onChange={(e) =>
                          setInnovationPage({ ...innovationPage, heroImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                      {user && (
                        <AdminUploadButton
                          schoolId={selectedSchoolId}
                          folder="images"
                          label="Upload"
                          getToken={() => user.getIdToken()}
                          onUploaded={(url) =>
                            setInnovationPage({ ...innovationPage, heroImage: url })
                          }
                          onError={(msg) => setFeedback({ type: "err", text: msg })}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Status
                    </label>
                    <select
                      value={innovationPage.status}
                      onChange={(e) =>
                        setInnovationPage({
                          ...innovationPage,
                          status: e.target.value as "draft" | "published",
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={innovationPage.subtitle}
                    onChange={(e) =>
                      setInnovationPage({ ...innovationPage, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                {activeInnovationId === "innovation-csrs" ? (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      CSRS Content Body
                    </label>
                    <textarea
                      rows={5}
                      value={innovationPage.data.body}
                      placeholder="Describe the Chinmaya Social Responsibility Scheme initiatives..."
                      onChange={(e) =>
                        setInnovationPage({
                          ...innovationPage,
                          data: { ...innovationPage.data, body: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={innovationPage.data.heading}
                        onChange={(e) =>
                          setInnovationPage({
                            ...innovationPage,
                            data: { ...innovationPage.data, heading: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Description
                      </label>
                      <textarea
                        rows={4}
                        value={innovationPage.data.description}
                        onChange={(e) =>
                          setInnovationPage({
                            ...innovationPage,
                            data: { ...innovationPage.data, description: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      />
                    </div>
                  </>
                )}
              </section>

              {activeInnovationId === "innovation-csrs" ? (
                <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Visits &amp; Photo Galleries ({innovationPage.data.visits.length})
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Add titled visit sections (e.g. VISIT TO CLIF AT KARYAVATTOM) and upload multiple photos.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newId = `visit-${Date.now()}`;
                        setInnovationPage({
                          ...innovationPage,
                          data: {
                            ...innovationPage.data,
                            visits: [
                              ...innovationPage.data.visits,
                              {
                                id: newId,
                                title: "",
                                description: "",
                                images: [],
                              },
                            ],
                          },
                        });
                        setEditingCsrsVisitId(newId);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Visit / Event
                    </button>
                  </div>

                  {innovationPage.data.visits.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      No visits added yet. Click &ldquo;Add Visit / Event&rdquo; to add a title and photos.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {innovationPage.data.visits.map((visit, vIdx) => {
                        const isExpanded = editingCsrsVisitId === visit.id;
                        const updateVisit = (patch: Partial<CsrsVisitDraft>) => {
                          const next = [...innovationPage.data.visits];
                          next[vIdx] = { ...visit, ...patch };
                          setInnovationPage({
                            ...innovationPage,
                            data: { ...innovationPage.data, visits: next },
                          });
                        };
                        return (
                          <div key={visit.id} className="bg-white">
                            <div className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors">
                              <div className="min-w-0">
                                <p className="font-semibold text-sm text-slate-900 truncate">
                                  {visit.title || `Untitled Visit #${vIdx + 1}`}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5 truncate">
                                  {visit.images.length}{" "}
                                  {visit.images.length === 1 ? "photo" : "photos"}
                                  {visit.description ? ` · ${visit.description}` : ""}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingCsrsVisitId(isExpanded ? null : visit.id)
                                  }
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                    isExpanded
                                      ? "bg-slate-900 text-white"
                                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                  }`}
                                >
                                  <Pencil className="w-3 h-3" />
                                  {isExpanded ? "Done" : "Edit"}
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remove ${visit.title || "visit"}`}
                                  onClick={() => {
                                    if (isExpanded) setEditingCsrsVisitId(null);
                                    setInnovationPage({
                                      ...innovationPage,
                                      data: {
                                        ...innovationPage.data,
                                        visits: innovationPage.data.visits.filter(
                                          (_, i) => i !== vIdx
                                        ),
                                      },
                                    });
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="bg-slate-50/80 p-4 border-t border-slate-200 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                      Visit / Event Title
                                    </label>
                                    <input
                                      type="text"
                                      value={visit.title}
                                      placeholder="e.g. VISIT TO CLIF AT KARYAVATTOM"
                                      onChange={(e) => updateVisit({ title: e.target.value })}
                                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                      Short Description (Optional)
                                    </label>
                                    <input
                                      type="text"
                                      value={visit.description}
                                      placeholder="Optional description"
                                      onChange={(e) => updateVisit({ description: e.target.value })}
                                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-2.5 pt-2 border-t border-slate-200/80">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold uppercase text-slate-500">
                                      Photos ({visit.images.length})
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateVisit({
                                          images: [
                                            ...visit.images,
                                            { id: `visit-img-${Date.now()}`, src: "", title: "" },
                                          ],
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                      Add Photo
                                    </button>
                                  </div>

                                  {visit.images.map((img, iIdx) => (
                                    <div
                                      key={img.id}
                                      className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-end bg-white p-3 rounded-lg border border-slate-200"
                                    >
                                      <div>
                                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                          Photo URL
                                        </label>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="text"
                                            value={img.src}
                                            placeholder="Image URL"
                                            onChange={(e) => {
                                              const nextImgs = [...visit.images];
                                              nextImgs[iIdx] = { ...img, src: e.target.value };
                                              updateVisit({ images: nextImgs });
                                            }}
                                            className="flex-1 min-w-0 px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                                          />
                                          {user && (
                                            <AdminUploadButton
                                              schoolId={selectedSchoolId}
                                              folder="images"
                                              label="Upload"
                                              getToken={() => user.getIdToken()}
                                              onUploaded={(url) => {
                                                const nextImgs = [...visit.images];
                                                nextImgs[iIdx] = { ...img, src: url };
                                                updateVisit({ images: nextImgs });
                                              }}
                                              onError={(msg) => setFeedback({ type: "err", text: msg })}
                                            />
                                          )}
                                        </div>
                                      </div>
                                      <div className="flex items-end gap-2">
                                        <div className="flex-1">
                                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                            Caption (Optional)
                                          </label>
                                          <input
                                            type="text"
                                            value={img.title}
                                            placeholder="Photo caption"
                                            onChange={(e) => {
                                              const nextImgs = [...visit.images];
                                              nextImgs[iIdx] = { ...img, title: e.target.value };
                                              updateVisit({ images: nextImgs });
                                            }}
                                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                                          />
                                        </div>
                                        <button
                                          type="button"
                                          aria-label={`Remove photo ${iIdx + 1}`}
                                          onClick={() =>
                                            updateVisit({
                                              images: visit.images.filter((_, i) => i !== iIdx),
                                            })
                                          }
                                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              ) : (
                <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Gallery Images ({innovationPage.data.images.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setInnovationPage({
                          ...innovationPage,
                          data: {
                            ...innovationPage.data,
                            images: [
                              ...innovationPage.data.images,
                              { id: `inv-${Date.now()}`, src: "", title: "" },
                            ],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Image
                    </button>
                  </div>
                  <div className="space-y-3">
                    {innovationPage.data.images.map((img, idx) => (
                      <div
                        key={img.id}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200 items-end"
                      >
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Image URL
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={img.src}
                              placeholder="/image/AI and robotics.jpeg"
                              onChange={(e) => {
                                const next = [...innovationPage.data.images];
                                next[idx] = { ...img, src: e.target.value };
                                setInnovationPage({
                                  ...innovationPage,
                                  data: { ...innovationPage.data, images: next },
                                });
                              }}
                              className="flex-1 min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                            {user && (
                              <AdminUploadButton
                                schoolId={selectedSchoolId}
                                folder="images"
                                label="Upload"
                                getToken={() => user.getIdToken()}
                                onUploaded={(url) => {
                                  const next = [...innovationPage.data.images];
                                  next[idx] = { ...img, src: url };
                                  setInnovationPage({
                                    ...innovationPage,
                                    data: { ...innovationPage.data, images: next },
                                  });
                                }}
                                onError={(msg) => setFeedback({ type: "err", text: msg })}
                              />
                            )}
                          </div>
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Title
                            </label>
                            <input
                              type="text"
                              value={img.title}
                              placeholder="Image caption"
                              onChange={(e) => {
                                const next = [...innovationPage.data.images];
                                next[idx] = { ...img, title: e.target.value };
                                setInnovationPage({
                                  ...innovationPage,
                                  data: { ...innovationPage.data, images: next },
                                });
                              }}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                            />
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${img.title || "image"}`}
                            onClick={() =>
                              setInnovationPage({
                                ...innovationPage,
                                data: {
                                  ...innovationPage.data,
                                  images: innovationPage.data.images.filter((_, i) => i !== idx),
                                },
                              })
                            }
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === "collections" && selectedSchoolId && user && (
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "announcements",
                      "news",
                      "people",
                      "documents",
                      "albums",
                      "videos",
                      "accolades",
                    ] as const
                  ).map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => {
                        setActiveCollection(col);
                        setEditingItem(null);
                        setShowNewForm(false);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors ${activeCollection === col
                          ? "bg-slate-900 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setShowNewForm((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add New
                </button>
              </div>

              {(showNewForm || editingItem) && (
                <CollectionItemForm
                  key={String(editingItem?.id ?? `new-${activeCollection}-${peopleKindFilter}-${documentKindFilter}`)}
                  collection={activeCollection}
                  initialItem={
                    editingItem ??
                    (activeCollection === "people" && peopleKindFilter !== "all"
                      ? { kind: peopleKindFilter }
                      : activeCollection === "documents" && documentKindFilter !== "all"
                        ? { kind: documentKindFilter }
                        : null)
                  }
                  schoolId={selectedSchoolId}
                  getToken={() => user.getIdToken()}
                  onSave={handleSaveCollectionItem}
                  onCancel={() => {
                    setShowNewForm(false);
                    setEditingItem(null);
                  }}
                />
              )}

              {activeCollection === "people" && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: "all", label: "All People" },
                          { id: "management-featured", label: "Management Featured" },
                          { id: "management-member", label: "Management Member" },
                          { id: "principal-desk", label: "Principal Desk" },
                          { id: "frontrunner", label: "Frontrunners" },
                          { id: "mentor-faculty", label: "Mentor Faculty" },
                          { id: "mentor-office", label: "Mentor Office" },
                          { id: "testimonial", label: "Testimonials" },
                        ] as const
                      ).map((opt) => {
                        const count =
                          opt.id === "all"
                            ? collectionItems.length
                            : collectionItems.filter((it) => String(it.kind || "") === opt.id)
                              .length;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPeopleKindFilter(opt.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${peopleKindFilter === opt.id
                                ? "bg-slate-900 text-white"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                              }`}
                          >
                            {opt.label} ({count})
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={peopleSearch}
                      onChange={(e) => setPeopleSearch(e.target.value)}
                      placeholder="Search name, role, or ID..."
                      className="w-full sm:w-64 px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                    />
                  </div>
                </div>
              )}

              {activeCollection === "documents" && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: "all", label: "All Documents" },
                          { id: "newsletter", label: "Newsletter" },
                          { id: "download", label: "Downloads Page Item" },
                          { id: "academic-planner", label: "Academic Planner PDF" },
                          { id: "general-info", label: "General Information PDF" },
                          { id: "safety-policy", label: "School Safety Policy PDF" },
                          { id: "child-protection-policy", label: "Child Protection Policy PDF" },
                        ] as const
                      ).map((opt) => {
                        const count =
                          opt.id === "all"
                            ? collectionItems.length
                            : collectionItems.filter((it) => String(it.kind || "") === opt.id)
                              .length;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDocumentKindFilter(opt.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${documentKindFilter === opt.id
                                ? "bg-slate-900 text-white"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                              }`}
                          >
                            {opt.label} ({count})
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={documentSearch}
                      onChange={(e) => setDocumentSearch(e.target.value)}
                      placeholder="Search title, date, or ID..."
                      className="w-full sm:w-64 px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                    />
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {(() => {
                  const KIND_ORDER: Record<string, number> = {
                    "management-featured": 1,
                    "management-member": 2,
                    "principal-desk": 3,
                    frontrunner: 4,
                    "mentor-faculty": 5,
                    "mentor-office": 6,
                    testimonial: 7,
                  };
                  const KIND_LABELS: Record<string, string> = {
                    "management-featured": "Management Featured",
                    "management-member": "Management Member",
                    "principal-desk": "Principal Desk",
                    frontrunner: "Frontrunner",
                    "mentor-faculty": "Mentor Faculty",
                    "mentor-office": "Mentor Office",
                    testimonial: "Testimonial",
                  };
                  const DOCUMENT_KIND_META: Record<string, { label: string; badgeClass: string }> = {
                    newsletter: {
                      label: "Newsletter",
                      badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
                    },
                    download: {
                      label: "Downloads Page Item",
                      badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
                    },
                    "academic-planner": {
                      label: "Academic Planner PDF",
                      badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
                    },
                    "general-info": {
                      label: "General Information PDF",
                      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
                    },
                    "safety-policy": {
                      label: "School Safety Policy PDF",
                      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
                    },
                    "child-protection-policy": {
                      label: "Child Protection Policy PDF",
                      badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
                    },
                  };
                  const filteredItems =
                    activeCollection === "people"
                      ? [...collectionItems]
                        .filter((item) => {
                          if (
                            peopleKindFilter !== "all" &&
                            String(item.kind || "") !== peopleKindFilter
                          ) {
                            return false;
                          }
                          if (peopleSearch.trim()) {
                            const q = peopleSearch.trim().toLowerCase();
                            const hay = `${String(item.name || "")} ${String(item.role || "")} ${String(item.id || "")} ${String(item.kind || "")}`.toLowerCase();
                            return hay.includes(q);
                          }
                          return true;
                        })
                        .sort((a, b) => {
                          const ka = KIND_ORDER[String(a.kind || "")] ?? 99;
                          const kb = KIND_ORDER[String(b.kind || "")] ?? 99;
                          if (ka !== kb) return ka - kb;
                          const oa = Number(a.order ?? 0);
                          const ob = Number(b.order ?? 0);
                          if (oa !== ob) return oa - ob;
                          return String(a.name || "").localeCompare(String(b.name || ""));
                        })
                      : activeCollection === "documents"
                        ? [...collectionItems].filter((item) => {
                            if (
                              documentKindFilter !== "all" &&
                              String(item.kind || "") !== documentKindFilter
                            ) {
                              return false;
                            }
                            if (documentSearch.trim()) {
                              const q = documentSearch.trim().toLowerCase();
                              const docLabel = DOCUMENT_KIND_META[String(item.kind || "")]?.label || "";
                              const hay = `${String(item.title || "")} ${String(item.dateLabel || "")} ${String(item.id || "")} ${String(item.kind || "")} ${docLabel}`.toLowerCase();
                              return hay.includes(q);
                            }
                            return true;
                          })
                        : collectionItems;

                  if (filteredItems.length === 0) {
                    return (
                      <p className="p-8 text-sm text-slate-500 text-center">
                        {collectionItems.length === 0
                          ? `No records in ${activeCollection} yet. Click "Add New" above to create one.`
                          : "No matching records for the selected filter."}
                      </p>
                    );
                  }

                  return filteredItems.map((item) => {
                    const id = String(item.id);
                    const title = String(item.title || item.name || id);
                    const kindStr = String(item.kind || "");
                    const docMeta = activeCollection === "documents" ? DOCUMENT_KIND_META[kindStr] : undefined;
                    const albumPhotoCount =
                      activeCollection === "albums"
                        ? Array.isArray(item.images) && item.images.length > 0
                          ? item.images.length
                          : item.imageUrl
                            ? 1
                            : 0
                        : 0;
                    const kindLabel =
                      activeCollection === "people" && kindStr
                        ? (KIND_LABELS[kindStr] ?? kindStr)
                        : activeCollection === "documents" && kindStr
                          ? (docMeta?.label ?? kindStr)
                          : activeCollection === "albums" && albumPhotoCount > 0
                            ? `${albumPhotoCount} ${albumPhotoCount === 1 ? "Photo" : "Photos"}`
                            : "";
                    const kindBadgeClass =
                      docMeta?.badgeClass ??
                      (activeCollection === "albums"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-slate-100 text-slate-700 border-slate-200");
                    const subtitle =
                      activeCollection === "people"
                        ? String(item.role || "")
                        : activeCollection === "documents"
                          ? String(item.dateLabel || "")
                          : activeCollection === "albums"
                            ? String(item.year || "")
                            : String(item.kind || item.category || item.role || "");
                    const status = String(item.status || "published");
                    return (
                      <div
                        key={id}
                        className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-sm text-slate-900 truncate">{title}</p>
                            {kindLabel && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${kindBadgeClass}`}
                              >
                                {kindLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {subtitle ? `${subtitle} · ` : ""}
                            <span className="font-mono">{id}</span>
                          </p>
                          {typeof item.reviewNote === "string" && item.reviewNote && (
                            <p className="text-xs text-amber-700 mt-1">{item.reviewNote}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setShowNewForm(false);
                              setEditingItem(item);
                            }}
                            aria-label={`Edit ${title}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleItemStatus(item)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${status === "published"
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200/70"
                                : "bg-amber-100 text-amber-800 hover:bg-amber-200/70"
                              }`}
                          >
                            {status}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(id)}
                            aria-label={`Delete ${title}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {activeTab === "submissions" && (
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Contact Form Submissions ({submissions.length})
                </h3>
              </div>
              {submissions.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No inquiries submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((s) => (
                    <div
                      key={String(s.id)}
                      className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-1.5"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-sm font-bold text-slate-900">
                        <span>
                          {String(s.name)} ({String(s.email)})
                        </span>
                        <span className="text-xs font-normal text-slate-500">
                          {String(s.createdAt ?? "")}
                        </span>
                      </div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {String(s.subject)} · {String(s.phone ?? "")}
                      </p>
                      <p className="text-sm text-slate-700 pt-1">{String(s.message)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "admins" && adminProfile?.role === "super_admin" && (
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Assign or Update Administrator
                  </h3>
                </div>

                <form onSubmit={handleAssignAdmin} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      User Email (must exist in Firebase Auth)
                    </label>
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Role
                    </label>
                    <select
                      value={newAdminRole}
                      onChange={(e) =>
                        setNewAdminRole(e.target.value as "school_admin" | "super_admin")
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="school_admin">School Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Assigned Schools
                    </label>
                    <div className="flex flex-wrap gap-2.5 py-1.5">
                      {SCHOOL_IDS.map((sid) => (
                        <label key={sid} className="inline-flex items-center gap-1.5 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={newAdminSchools.includes(sid)}
                            onChange={(e) => {
                              setNewAdminSchools((prev) =>
                                e.target.checked ? [...prev, sid] : prev.filter((x) => x !== sid)
                              );
                            }}
                          />
                          {sid}
                        </label>
                      ))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 cursor-pointer md:col-span-3 w-fit"
                  >
                    Assign / Update Admin
                  </button>
                </form>
              </section>

              <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Current Administrators ({adminUsers.length})
                  </h3>
                </div>
                {activeCollection === "documents" && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: "all", label: "All Documents" },
                          { id: "newsletter", label: "Newsletter" },
                          { id: "download", label: "Downloads Page Item" },
                          { id: "academic-planner", label: "Academic Planner PDF" },
                          { id: "general-info", label: "General Information PDF" },
                          { id: "safety-policy", label: "School Safety Policy PDF" },
                          { id: "child-protection-policy", label: "Child Protection Policy PDF" },
                        ] as const
                      ).map((opt) => {
                        const count =
                          opt.id === "all"
                            ? collectionItems.length
                            : collectionItems.filter((it) => String(it.kind || "") === opt.id)
                              .length;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDocumentKindFilter(opt.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${documentKindFilter === opt.id
                                ? "bg-slate-900 text-white"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                              }`}
                          >
                            {opt.label} ({count})
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={documentSearch}
                      onChange={(e) => setDocumentSearch(e.target.value)}
                      placeholder="Search title, date, or ID..."
                      className="w-full sm:w-64 px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                    />
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {adminUsers.map((u) => (
                    <div key={u.uid} className="p-4 flex flex-wrap justify-between items-center gap-2 text-sm">
                      <div>
                        <p className="font-bold text-slate-900">{u.email}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {u.role} · Schools: {u.assignedSchoolIds.join(", ") || "none"}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{u.uid}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
