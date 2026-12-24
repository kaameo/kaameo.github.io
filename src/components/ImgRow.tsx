import type { ReactNode } from "react";

type ImgRowProps = {
  children: ReactNode;
  caption?: ReactNode;
  tall?: boolean;
};

export default function ImgRow({ children, caption, tall }: ImgRowProps) {
  const row = <div className={tall ? "prose-img-row prose-img-row-tall" : "prose-img-row"}>{children}</div>;
  if (!caption) return row;
  return (
    <figure className="prose-img-group">
      {row}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
