---
description: Start here. With no task, asks what you are making and offers starting points. With a task, picks the skill or command that fits and does the work.
argument-hint: "[what you want to make]"
---

# /acos

The task: $ARGUMENTS

## If there is no task

Reply with the question and the four starting points below, then stop and wait. Do not load a skill, scan the folder, run a status check, or mention a brand or project the person has not named.

> What are you making?
>
> 1. **A short video.** Tell me the topic. You get three opening lines, a 45 second script, and a caption.
> 2. **A song.** Tell me the mood or the story. You get lyrics and a style prompt to paste into Suno.
> 3. **A week of posts.** Paste one idea, note, or link. You get a post for each day.
> 4. **A file that knows your voice.** Paste two or three things you wrote. I save how you sound in `CREATOR.md` and read it before later work in this folder.
>
> Pick a number, or say it in your own words.

## If there is a task

1. If `CREATOR.md` exists in the current folder, read it first and follow it.
2. Find the closest row in the table. Use the first entry that is installed here. A small install has only some of them.
3. If nothing in the row is installed, or no row fits, do the work directly. Do not send the person away to install something.
4. Ask a question only when the answer would change the result.
5. Save finished work in the current folder and say where it is.

| The person mentions | Use |
| --- | --- |
| voice, brand voice, remember, my projects, tasks | `creator-productivity` skill, `brand-voice` skill |
| hook, opening line, title | `hook` skill |
| video script, reel, short, podcast | `video-script` skill, `hook` skill |
| image, thumbnail, clip, animation, same character twice | `multimodal-studio` skill, `/studio`, `/generate-video` |
| music, suno, song, track, lyrics | `suno-ai-mastery` skill, `suno-prompt-architect` skill |
| post, thread, caption, carousel, social | `social-media` skill |
| content plan, calendar, pillars | `content-strategy` skill |
| newsletter, email | `newsletter` skill |
| blog, article, write | `blog-writing` skill, `/article-creator` |
| seo, search, ranking | `seo-optimization` skill |
| book, chapter, story | `excellence-book-writing` skill, `/author-team` |
| game, mechanics, progression | `game-development` skill |
| research, investigate, analyze | `/deepresearch` |
| build, component, ui, design | `frontend-design` skill, `/ux-design` |
| architecture, system | `/starlight-architect` |
| complex, refactor, overhaul, redesign | `/spec`, `planning-with-files` skill |
| review this PR, code review | `github-code-review` skill |
| deploy, production, vercel | `/nextjs-deploy` |
| Arcanea or FrankX, only when the person names them | `/ultraworld`, `/frankx-ai-build`, `/frankx-ai-deploy` |

## Limits

- Images, clips, and songs need an outside account or connector. If none is connected, say so and hand over the finished prompts. Never invent a file, a link, or a result.
- Do not make up numbers, quotes, or sources to make a piece stronger.
- Do not publish, send, or deploy unless the person asks for exactly that.
