// 오디오 파일을 Cloudflare R2 버킷에 올리고 공개 URL을 출력한다:
// pnpm upload:audio <로컬-파일-경로> [저장할-파일명(확장자 생략 가능)]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const BUCKET = "kaameo-github-io-audio";
const PUBLIC_BASE_URL = "https://pub-1944a2e453334ca6a01ca0fdc53a85d2.r2.dev";

const [fileArg, nameArg] = process.argv.slice(2);

if (!fileArg) {
  console.error("사용법: pnpm upload:audio <로컬-파일-경로> [슬러그-또는-파일명]");
  process.exit(1);
}

const filePath = path.resolve(fileArg);
if (!existsSync(filePath)) {
  console.error(`파일을 찾을 수 없습니다: ${filePath}`);
  process.exit(1);
}

if (nameArg && /[\s/\\]/.test(nameArg)) {
  console.error("저장할 파일명에는 공백이나 슬래시를 쓸 수 없습니다. 하이픈(-)으로 이어 주세요.");
  process.exit(1);
}

const ext = path.extname(filePath).toLowerCase() || ".m4a";
const KNOWN_AUDIO_EXT = /\.(mp3|m4a|wav|ogg|opus)$/i;
const baseName = nameArg
  ? nameArg.toLowerCase().endsWith(ext)
    ? nameArg
    : `${nameArg.replace(KNOWN_AUDIO_EXT, "")}${ext}`
  : path.basename(filePath);

const objectKey = `digests/${baseName}`;
const contentTypeMap = {
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".opus": "audio/ogg",
};
const contentType = contentTypeMap[ext] ?? "application/octet-stream";

const result = spawnSync(
  "npx",
  [
    "wrangler",
    "r2",
    "object",
    "put",
    `${BUCKET}/${objectKey}`,
    "--file",
    filePath,
    "--content-type",
    contentType,
    "--remote",
  ],
  { stdio: "inherit" },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const publicUrl = `${PUBLIC_BASE_URL}/${objectKey}`;
console.log("\n업로드 완료! Digest frontmatter에 아래 줄을 넣으세요:");
console.log(`audio: "${publicUrl}"`);
