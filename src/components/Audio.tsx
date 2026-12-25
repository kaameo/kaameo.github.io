type AudioProps = {
  src: string;
  title?: string;
  caption?: string;
};

export default function Audio({ src, title = "오디오 브리핑", caption }: AudioProps) {
  return (
    <figure className="audio-card no-print">
      <div className="audio-card-head">
        <span className="audio-card-badge">Audio</span>
        <span className="audio-card-title">{title}</span>
      </div>
      <audio controls preload="metadata" src={src} className="audio-player">
        브라우저가 오디오 재생을 지원하지 않습니다. <a href={src}>파일 다운로드</a>
      </audio>
      {caption && <figcaption className="audio-card-caption">{caption}</figcaption>}
    </figure>
  );
}
