// Next.js 공식 가이드 권장 방식: <script type="application/ld+json">에 직렬화하며 '<'를 이스케이프해 XSS를 막는다.
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
