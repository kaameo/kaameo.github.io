// 사이트 전역 설정.
export const site = {
  title: "kaameo",
  defaultTitle: "kaameo — 홍진수 | 백엔드 엔지니어",
  url: "https://kaameo.github.io",
  author: "홍진수",
  alternateNames: ["kaameo", "홍진수", "Jinsu Hong", "Hong Jinsu"],
  description:
    "백엔드 엔지니어 홍진수(kaameo)의 기술 블로그와 포트폴리오. Go, Java/Spring Boot, NestJS, PostgreSQL, Kafka, Kubernetes 기반 분산 시스템 설계와 장애 복구 경험을 기록합니다.",
  locale: "ko_KR",
  language: "ko-KR",
  ogImage: "/og-image.png",
  github: "https://github.com/kaameo",
  email: "kaameo12@gmail.com",
  postsPerPage: 10,

  hero: {
    // \n 자리에서 줄을 바꾼다.
    greeting: "견고한 서비스에 진심인 개발자,\n홍진수입니다.",
    intro: "보안 로그 수집 플랫폼을 만들며 데이터 정합성과 장애 복구를 고민해 온 백엔드 엔지니어입니다. 요즘은 분산 시스템과 Kubernetes 운영에 관심이 많습니다.",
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
