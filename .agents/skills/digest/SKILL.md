---
name: digest
description: >-
  Draft and publish a Digest entry (/digests/) on kaameo.github.io from Slack
  #z-digest-queue items, Gemini Notebook (NotebookLM), and Cloudflare R2 audio.
  Use when the user asks to create a Digest, push #z-digest-queue items to
  NotebookLM/Gemini Notebook, or upload a NotebookLM audio file to the blog.
---

Publish a curated tech Digest to `content/digests/<slug>.mdx` using Slack `#z-digest-queue`, official Gemini Notebook MCP (`gemini-notebook`), and Cloudflare R2 audio.

## Steps

1. **Fetch source from Slack**
   - Look up `#z-digest-queue` via Slack MCP `channels_list`, then call `conversations_history` and list all items without `:white_check_mark:` (or use the specific link/item the user named).
   - If 1 unprocessed item exists, proceed directly. If 2+ unprocessed items exist and the user did not specify which, present a numbered list and ask:
     - For NotebookLM upload: whether to upload all by topic or only selected item(s).
     - For Digest drafting: which item to turn into a Digest (default 1 item = 1 Digest, or bundle multiple if requested).
   - Gather the original article's key points from the URL (public tech blogs, official docs, conference talks).
   - Done when the target source title(s), URL(s), and core points are verified.

2. **Push source to Gemini Notebook by topic (when preparing for audio generation)**
   - If the user has not generated the audio yet, call `gemini-notebook` MCP `list_notebooks` to inspect existing notebooks.
   - Classify the article by primary topic (e.g., `Java/JVM`, `Spring`, `Infra/K8s`, `AI/Agent`, `Architecture/DDD`, `Etc`) and pick the best-matching existing topic notebook, or create one with `create_notebook` if no matching topic notebook exists.
   - Add the article URL (and the user's notes/draft as markdown text, if available) via `create_source`.
   - Report the target notebook name and remind the user to select only the new source(s) in NotebookLM before generating Audio Overview and downloading the file.
   - Skip this step when the user already provides an audio file.
   - Done when the source is added to the topic notebook (or skipped because audio already exists).

3. **Upload audio to Cloudflare R2 (when an audio file is available)**
   - Use the local audio path the user provided; if they say they just downloaded it without giving a path, check the newest `.m4a`/`.mp3` in `~/Desktop` or `~/Downloads` and confirm before uploading.
   - Run `pnpm upload:audio <local-file-path> <slug>` to upload the audio to Cloudflare R2 and record the printed public URL.
   - If no audio file is ready yet, leave `audio: ""` in frontmatter.
   - Done when the upload exits 0 and the public URL is captured (or skipped when no audio is ready).

4. **Write `content/digests/<slug>.mdx`**
   - Choose a short, lowercase, hyphenated English `<slug>` (e.g., `java-next-valhalla-to-detroit`).
   - Populate frontmatter: `title`, `date` (local `YYYY-MM-DD`), `summary` (1-2 sentences), `tags`, `sources` (`[{ title, url }]`), `audio`, `audioTitle`, and `draft: true` (switch to `draft: false` only when the user asks to publish immediately).
   - Order the body as `## 내 생각` first, then `## 핵심 요약`:
     - `## 내 생각`: incorporate the user's own notes or ask for 2-3 lines of takeaways; when drafting before user input, mark it clearly as a draft note to edit.
     - `## 핵심 요약`: keep concise so it complements rather than replaces the original source.
   - Wrap non-code `<Word` (e.g., `Map<String>`) and `{` in backticks so MDX compilation passes.
   - Done when `content/digests/<slug>.mdx` is saved with valid frontmatter and MDX.

5. **Verify and report**
   - Run `pnpm build && pnpm typecheck` and confirm both succeed with zero errors.
   - Report the MDX file path, uploaded R2 audio URL (if any), and local preview URL (`http://localhost:3000/digests/<slug>/`).
   - When publishing (`draft: false`), set `date` to the publish date and remind the user to mark the Slack message in `#z-digest-queue` with `:white_check_mark:`.
