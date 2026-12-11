import type { Post } from "@/lib/board-store";

/**
 * Careers postings managed in code. They are shown alongside postings written
 * through /careers/write. To close one, set `status: "closed"` (or a past
 * `deadline`) and deploy. `id` must be lowercase letters/digits (4–40 chars).
 */
export const CAREER_POSTINGS: Post[] = [
  {
    id: "fullstackintern2027w",
    title: "풀스택 개발 인턴 (겨울방학 · 파트타임 · 100% 재택)",
    createdAt: "2026-12-11T00:00:00+09:00",
    meta: { role: "풀스택 개발 (인턴)", deadline: "2026-12-18", status: "open" },
    fromCode: true,
    content: `안녕하세요, 음악 산업의 변화를 만들어 가는 트랜지언트랩입니다.

겨울방학 두 달 동안 함께 서비스를 만들 풀스택 개발 인턴을 찾고 있습니다.
엔터테인먼트 기업의 브랜드페이지를 프론트엔드부터 백엔드까지 함께 개발하며, 작은 기능 하나라도 기획부터 구현, 배포까지 직접 맡아 끝까지 완성해 보실 수 있습니다.

사이드 프로젝트처럼 즐겁게, 그러면서도 실제로 공개되는 서비스를 만들어 보고 싶은 분이라면 편하게 지원해 주세요!

🛠 함께하게 될 일
- 엔터테인먼트 기업 브랜드페이지의 화면(프론트엔드) 개발
- 페이지에 필요한 API와 데이터 처리(백엔드) 개발
- 맡은 기능의 기획, 구현, 배포까지 전 과정 진행
- 주간 미팅에서 진행 상황 공유 및 피드백
※ 자세한 개발 내용은 서류 검토 후 개별로 안내드립니다.

📌 근무 조건
- 기간: 2027년 1월 ~ 2월 (약 2개월)
- 형태: 파트타임
- 근무 시간: 주 3일, 하루 6시간 (요일·시간대 협의)
- 장소: 100% 재택 (출근 없음)
- 미팅: 주 1회 온라인 미팅
- 급여: 인터뷰 시 협의

📮 지원 방법 및 절차
- 아래 지원서에 자기소개와 함께 GitHub, 포트폴리오 등 작업물 링크를 남겨주세요.
- 서류 검토 → 온라인 인터뷰 → 최종 합류
- 결과는 남겨주신 연락처로 개별 안내드립니다.`,
  },
];
