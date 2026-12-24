import type { ReactNode } from "react";

type ImgProps = {
  src: string;
  alt: string;
  caption?: ReactNode;
  narrow?: boolean;
};

export default function Img({ src, alt, caption, narrow }: ImgProps) {
  return (
    <figure className={narrow ? "prose-img prose-img-narrow" : "prose-img"}>
      <img src={src} alt={alt} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
