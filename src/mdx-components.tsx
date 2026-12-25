import type { MDXComponents } from "mdx/types";
import Audio from "@/components/Audio";
import CodeBlock from "@/components/CodeBlock";
import HeadingAnchor from "@/components/HeadingAnchor";
import Img from "@/components/Img";
import ImgRow from "@/components/ImgRow";

/**
 * `@next/mdx`가 찾는 파일(App Router에서 필수). 모든 `.mdx` 본문에서 마크다운 문법이 만든 태그와 전역 컴포넌트를 연결한다.
 *
 * - `pre`(코드 블록): 언어 이름과 복사 버튼
 * - `h2`: 링크 복사 아이콘
 * - `Img`, `ImgRow`: 본문 이미지·캡션·나란히 배치
 * - `Audio`: 오디오 플레이어 카드
 */
const components: MDXComponents = { pre: CodeBlock, h2: HeadingAnchor, Img, ImgRow, Audio };

export function useMDXComponents(): MDXComponents {
  return components;
}
