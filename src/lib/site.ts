// 사이트 전역 설정.
export const site = {
  title: "kaameo",
  defaultTitle: "kaameo — 홍진수 | Software Engineer",
  url: "https://kaameo.github.io",
  author: "홍진수",
  alternateNames: ["kaameo", "홍진수", "Jinsu Hong", "Hong Jinsu"],
  description:
    "개발자 홍진수(kaameo)의 기술 블로그와 포트폴리오. Java/Spring, Go, NestJS, Kafka, Kubernetes 기반 분산 시스템 설계와 장애 복구 경험을 기록합니다.",
  locale: "ko_KR",
  language: "ko-KR",
  ogImage: "/og-image.png",
  github: "https://github.com/kaameo",
  email: "kaameo12@gmail.com",
  postsPerPage: 10,

  hero: {
    // \n 자리에서 줄을 바꾼다.
    greeting: "보이지 않는 장애를 끝까지 추적하는\n개발자 홍진수입니다.",
    intro:
      "로그 수집 플랫폼과 분산 백엔드를 설계·운영하며 정합성과 인프라 효율을 다뤘습니다.\n지금은 AI가 만든 코드와 시스템을 테스트와 지표로 검증하는 일에 집중하고 있습니다.",
  },

  // GA4 측정 ID. 배포 워크플로가 저장소 secret에서 넣어 주고, 로컬 개발에서는 비어 있어 수집하지 않는다.
  gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",

  // 기존 블로그와 같은 giscus 설정. 글 주소(pathname)가 같으면 기존 댓글이 그대로 이어진다.
  giscus: {
    repo: "kaameo/kaameo.github.io" as `${string}/${string}`,
    repoId: "R_kgDOTjWb8A",
    category: "Announcements",
    categoryId: "DIC_kwDOTjWb8M4DB87H",
  },
};
