"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Locale = "ko" | "en";

type Member = {
  name: string;
  role: string;
  photo: string;
  credentials: string[];
};

type Dict = {
  nav: { cta: string };
  hero: {
    eyebrow: string;
    sub1: string;
    sub2: string; // rendered after the inline wordmark SVG
    ctaPrimary: string;
    ctaSecondary: string;
  };
  about: {
    headline: string[];
    body: string;
    precedents: { field: string; name: string; meta: string; logo?: string; open?: boolean }[];
    pillars: { num: string; title: string; description: string }[];
  };
  vision: {
    pre: string;
    words: string[];
    post: string;
    sub: string;
  };
  products: {
    headline: string[];
    sub: string;
    badge: string;
    tagline: string;
    description: string;
    feats: { title: string; desc: string }[];
    cta: string;
  };
  team: {
    headline: string;
    intro: string;
    members: Member[];
    trackRecord: { year: string; items: string[] }[];
  };
  contact: { headline: string[]; body: string; address: string };
  footer: {
    company: string;
    ceo: string;
    bizNumber: string;
    address: string;
  };
  meta: { title: string };
};

export const CONTENT: Record<Locale, Dict> = {
  ko: {
    nav: { cta: "문의하기" },
    hero: {
      eyebrow: "음원 제작 협업 플랫폼",
      sub1: "음악을 함께 만드는 방식을 바꿉니다.",
      sub2: "은 인간의 창작과 협업을 지원하는 오디오 소프트웨어를 개발합니다.",
      ctaPrimary: "제품 둘러보기",
      ctaSecondary: "더 알아보기",
    },
    about: {
      headline: ["모든 창작에는 협업의 표준이 생겼습니다.", "음악만 빼고."],
      body: "디자인에는 Figma, 영상에는 Frame.io, 코드에는 GitHub. 창작 분야마다 함께 일하는 방식을 다시 설계한 도구가 나왔고, 그 도구들은 산업의 표준이 됐습니다. 음원 제작에는 아직 그 자리가 비어 있습니다. Transient Lab은 창작자들이 함께 만드는 방식을 바꾸고, 음악 협업의 표준을 만듭니다.",
      precedents: [
        { field: "디자인", name: "Figma", meta: "EST. 2012", logo: "/brands/figma-full.png" },
        { field: "영상", name: "Frame.io", meta: "EST. 2014", logo: "/brands/frameio-full.png" },
        { field: "코드", name: "GitHub", meta: "EST. 2008", logo: "/brands/github-lockup.svg" },
        { field: "음악", name: "", meta: "NOW BUILDING", logo: "/brands/mixlab.svg", open: true },
      ],
      pillars: [
        {
          num: "01",
          title: "접근성",
          description: "전문가 도구 없이 누구나 창작 협업에 참여할 수 있습니다.",
        },
        {
          num: "02",
          title: "자동화",
          description: "협업 데이터를 바탕으로 워크플로우를 자동화합니다.",
        },
        {
          num: "03",
          title: "인프라",
          description: "제작의 협업·기록·메타데이터가 한곳에 모이는, 음원 제작의 표준으로.",
        },
      ],
    },
    vision: {
      pre: "사람과 ",
      words: ["사람이", "AI가"],
      post: " 함께 만드는 음악.",
      sub: "우리는 협업의 도구를 만들고, 창작의 가치를 지킵니다.\n누구와 함께 만들든 — 창작의 기록과 몫이 온전히 남도록.",
    },
    products: {
      headline: ["음원 제작의 검수와 결정을 한 곳에서."],
      sub: "DAW는 그대로. 메신저와 드라이브에 흩어져 있던 피드백과 버전, 승인 기록이\n한 워크스페이스에 모입니다.",
      badge: "베타 준비 중",
      tagline: "멀티트랙 협업 워크스페이스",
      description:
        "구간별 타임코드 피드백 · 트랙/믹스 버전 A/B 비교 · 프로 미터링 · 역할별 권한과 승인 기록",
      feats: [
        {
          title: "프로듀서 · 엔지니어",
          desc: "피드백이 버전과 구간에 함께 기록되어, 무엇을 어디서 고칠지 다시 묻지 않습니다.",
        },
        {
          title: "아티스트 · 클라이언트",
          desc: "별도 DAW 없이 브라우저에서 듣고, 원하는 구간에 의견을 남길 수 있습니다.",
        },
        {
          title: "A&R · 디렉터",
          desc: "누가 어떤 버전을 승인했는지 — 결정이 프로젝트에 기록으로 남습니다.",
        },
      ],
      cta: "MixLab 자세히 보기",
    },
    team: {
      headline: "함께 만드는 사람들",
      intro:
        "음악 · 음향부터 AI · 풀스택 개발까지, KAIST 밴드 동아리에서 만난 세 사람이 함께합니다.",
      members: [
        {
          name: "이서진",
          role: "CEO",
          photo: "/team/lee.png",
          credentials: [
            "산업및시스템공학 · 전산 복수전공",
            "KAIST 경영전략학회 MSK 활동",
            "풀스택 · AI 개발",
          ],
        },
        {
          name: "홍우진",
          role: "Product Lead",
          photo: "/team/hong.png",
          credentials: [
            "전기및전자공학 학부 재학",
            "前 KAIST KE 창업학회 활동",
            "레코드팩토리 뮤직 프로덕션 과정 수료",
          ],
        },
        {
          name: "정홍주",
          role: "Tech Lead",
          photo: "/team/jeong.png",
          credentials: [
            "전기및전자공학 박사 과정 · SmartSoundLab",
            "공간음향 · AI 오디오 전공",
            "前 현대차 AI 연구 인턴",
          ],
        },
      ],
      trackRecord: [
        { year: "2026", items: ["(주)트랜지언트랩 법인 설립", "창업중심대학 지역기반 사업 수행"] },
        {
          year: "2025",
          items: ["KAIST 선도 연구 프로그램 Work Station 장려상", "KAIST E*5 참가"],
        },
        {
          year: "2024",
          items: ["KAIST 문화기술대학원 창업챌린지 우수상", "학생창업유망팀 300+ 성장트랙"],
        },
      ],
    },
    contact: {
      headline: ["함께하고 싶다면", "언제든 연락주세요."],
      body: "투자, 협업, 채용 — 어떤 이야기든 환영합니다.",
      address: "대전광역시 유성구 계룡로105번길 15, 2층 203-S192호 (봉명동, 한진오피스텔)",
    },
    footer: {
      company: "(주)트랜지언트랩",
      ceo: "대표 이서진",
      bizNumber: "사업자등록번호 743-88-03612",
      address: "대전광역시 유성구 계룡로105번길 15, 2층 203-S192호 (봉명동, 한진오피스텔)",
    },
    meta: { title: "Transient Lab | Make Change in Music Industry" },
  },

  en: {
    nav: { cta: "Get in Touch" },
    hero: {
      eyebrow: "Music Collaboration Platform",
      sub1: "Changing how music gets made together.",
      sub2: " builds audio software for human creativity and collaboration.",
      ctaPrimary: "Explore Products",
      ctaSecondary: "Learn More",
    },
    about: {
      headline: ["Every creative field has a way to collaborate.", "Except music."],
      body: "Design has Figma. Video has Frame.io. Code has GitHub. Each craft got a tool that redesigned how people work together, and those tools became the industry standard. Music production still has an empty seat. Transient Lab is rebuilding how creators make things together — and building the standard for music collaboration.",
      precedents: [
        { field: "Design", name: "Figma", meta: "EST. 2012", logo: "/brands/figma-full.png" },
        { field: "Video", name: "Frame.io", meta: "EST. 2014", logo: "/brands/frameio-full.png" },
        { field: "Code", name: "GitHub", meta: "EST. 2008", logo: "/brands/github-lockup.svg" },
        { field: "Music", name: "", meta: "NOW BUILDING", logo: "/brands/mixlab.svg", open: true },
      ],
      pillars: [
        {
          num: "01",
          title: "Access",
          description:
            "Anyone can join the creative collaboration — no professional tools required.",
        },
        {
          num: "02",
          title: "Automation",
          description: "Automate the workflow, powered by your collaboration data.",
        },
        {
          num: "03",
          title: "Infrastructure",
          description:
            "Where a project’s collaboration, history, and metadata all live — the standard for music production.",
        },
      ],
    },
    vision: {
      pre: "Music made together — with ",
      words: ["people", "AI"],
      post: ".",
      sub: "We build the tools for collaboration, and protect the value of creation.\nWhoever you create with — the record and the credit stay intact.",
    },
    products: {
      headline: ["Where music comes together."],
      sub: "Your DAW stays. Feedback, versions, and approval records scattered across messengers and drives\ncome together in one workspace.",
      badge: "Beta coming soon",
      tagline: "A multitrack collaboration workspace",
      description:
        "Timecoded section feedback · Track/Mix version A/B · Pro metering · Role-based permissions & approval records",
      feats: [
        {
          title: "Producers · Engineers",
          desc: "Feedback is pinned to the exact version and section — no more asking what to fix, and where.",
        },
        {
          title: "Artists · Clients",
          desc: "Listen in the browser and leave comments on any section — no DAW required.",
        },
        {
          title: "A&R · Directors",
          desc: "Who approved which version — every decision stays on the project record.",
        },
      ],
      cta: "Explore MixLab",
    },
    team: {
      headline: "The people behind it",
      intro:
        "From music and audio to AI and full-stack engineering — three people who met in a KAIST band club.",
      members: [
        {
          name: "Lee Seojin",
          role: "CEO",
          photo: "/team/lee.png",
          credentials: [
            "Industrial & Systems Engineering · CS double major",
            "KAIST Management Strategy Society (MSK)",
            "Full-stack · AI development",
          ],
        },
        {
          name: "Hong Woojin",
          role: "Product Lead",
          photo: "/team/hong.png",
          credentials: [
            "Electrical Engineering, undergraduate",
            "Former member, KAIST KE Entrepreneurship Society",
            "Record Factory music production program",
          ],
        },
        {
          name: "Jeong Hongju",
          role: "Tech Lead",
          photo: "/team/jeong.png",
          credentials: [
            "Ph.D. candidate, Electrical Engineering · SmartSoundLab",
            "Spatial audio · AI audio",
            "Former AI research intern, Hyundai Motor",
          ],
        },
      ],
      trackRecord: [
        {
          year: "2026",
          items: [
            "Incorporated Transient Lab Inc.",
            "Selected for the regional startup-hub university program",
          ],
        },
        {
          year: "2025",
          items: [
            "KAIST Work Station research program — Merit Award",
            "KAIST E*5 program",
          ],
        },
        {
          year: "2024",
          items: [
            "KAIST GSCT Startup Challenge — Excellence Award",
            "Student Startup Promising Team 300+ growth track",
          ],
        },
      ],
    },
    contact: {
      headline: ["Want to work with us?", "Reach out anytime."],
      body: "Investment, partnership, hiring — any conversation is welcome.",
      address:
        "203-S192, 2F, 15 Gyeryong-ro 105beon-gil, Yuseong-gu, Daejeon, Republic of Korea",
    },
    footer: {
      company: "Transient Lab Inc.",
      ceo: "CEO Lee Seojin",
      bizNumber: "Business Registration No. 743-88-03612",
      address:
        "203-S192, 2F, 15 Gyeryong-ro 105beon-gil, Yuseong-gu, Daejeon, Republic of Korea",
    },
    meta: { title: "Transient Lab | Make Change in Music Industry" },
  },
};

type LangContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
};

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ko");

  // Restore saved preference after mount (avoids SSR/hydration mismatch).
  useEffect(() => {
    const saved = localStorage.getItem("locale");
    if (saved === "ko" || saved === "en") setLocaleState(saved);
  }, []);

  // Keep <html lang> and document title in sync with the active locale.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = CONTENT[locale].meta.title;
  }, [locale]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem("locale", l);
    } catch {
      /* storage unavailable — non-fatal */
    }
  };

  return (
    <LangContext.Provider value={{ locale, setLocale, t: CONTENT[locale] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
