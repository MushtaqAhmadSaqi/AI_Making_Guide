# ShortStudio

Turn a plain-English idea into a narrated, animated, captioned vertical video, Short, or Reel right inside **Antigravity** or **Codex**. ShortStudio pairs a guided AI production workflow with reusable Remotion components and local FFmpeg tools for sound, rendering, and quality checks.

![Two frames from the setup animation showing three green dots orbiting a central orange circle](docs/motion-check.png)

**Jump to:** [What you can make](#what-you-can-make) · [Requirements](#requirements) · [Quick start](#quick-start-5-steps) · [Prompt examples](#prompt-examples) · [How it works](#how-production-works) · [Project map](#where-everything-lives) · [Commands](#useful-commands) · [Troubleshooting](#troubleshooting) · [Skills & credits](#skills-credits-and-licensing)

---

## What you can make

- **Full vertical videos (`9:16`, `1080×1920`, MP4):** Narrated science explainers, Shorts, and Reels with original motion graphics, 3D visuals, synced captions, and mixed audio.
- **Single deliverables on demand:** Ask for just a script, fact-check, shot plan, caption fix, thumbnail, or quality review without rendering a full video.
- **Local and private by default:** Built to run with local tools—no paid subscriptions or API keys required. It never auto-publishes or spends money.

## Requirements

| Requirement | What you need |
| --- | --- |
| **AI editor** | **Antigravity** or **Codex**, opened at the repository root folder |
| **Node.js** | **Version 26 or later** (includes `npm`) — [nodejs.org](https://nodejs.org/) |
| **FFmpeg (full build)** | `ffmpeg` and `ffprobe` on your `PATH`, with the `drawtext`, `loudnorm`, and `sidechaincompress` filters — [ffmpeg.org/download.html](https://ffmpeg.org/download.html) |
| **Operating system** | Tested on **macOS**. Linux works natively. On **Windows**, use **WSL** with Node.js and FFmpeg installed inside Linux |

> [!TIP]
> If you only want to browse the skills or ask your agent for scripts, storyboards, or reviews without rendering video, you can skip installing Node.js and FFmpeg.

<details>
<summary>How to install &amp; verify Node.js and FFmpeg</summary>

- **macOS (Homebrew):**
  ```sh
  brew install node ffmpeg
  ```
  If Homebrew installs a Node.js version older than 26, install Node.js 26+ from [nodejs.org](https://nodejs.org/) or a version manager like `nvm`.
- **Ubuntu / Debian / Windows WSL:**
  Install Node.js 26+ from [nodejs.org](https://nodejs.org/) (or `nvm`), then install FFmpeg:
  ```sh
  sudo apt update && sudo apt install -y ffmpeg
  ```
- **Verify after reopening your terminal:**
  ```sh
  node -v
  ffmpeg -version
  ffprobe -version
  ```
  `node -v` should print `v26.x.x` or higher, and both FFmpeg commands should report their version without errors.

</details>

## Quick start (5 steps)

### 1. Get the files
Choose **Code → Download ZIP** on GitHub and extract it to a new folder, or clone it with Git:

```sh
git clone https://github.com/MushtaqAhmadSaqi/AI_Making_Guide.git
```

Keep the complete folder—including hidden folders like `.agents/`.

### 2. Open the right folder
Open the **repository root** (the outer folder that contains `AGENTS.md`, `setup.mjs`, and `ShortStudio/`) in **Antigravity** or **Codex**.

Do **not** open only the inner `ShortStudio/` subfolder, or the editor may miss the workspace instructions and skills.

### 3. Run the one-command setup
From the repository root, run this command in a terminal with internet access:

```sh
node setup.mjs
```

Here is what `node setup.mjs` does for you:
- Checks that Node.js 26+, `npm`, `ffmpeg`, `ffprobe`, and the required FFmpeg filters are available.
- Confirms the `.agents/skills/shortstudio-video/SKILL.md` workflow file is present.
- Installs locked dependencies inside `ShortStudio/`.
- Validates skills, runs project checks and unit tests, and generates built-in procedural sound effects.
- Renders a silent two-second sample video (Remotion may download a browser on the first run, so allow several minutes).

When it prints **`Ready!`**, open `ShortStudio/out/setup-check.mp4`. You should see a two-second silent clip with three green dots moving around an orange circle.

### 4. Start a new agent chat and paste a prompt
Start a fresh chat in the same repository root folder and paste a brief like this:

> Make a 15-second vertical science video explaining why we see lightning before we hear thunder. Use original animation, narration and captions. Check the science, review the rendered preview, fix any problems and deliver a verified MP4. Use local tools only. Keep the video private and avoid paid services.

> [!NOTE]
> [AGENTS.md](AGENTS.md) automatically routes video requests to the [ShortStudio workflow](.agents/skills/shortstudio-video/SKILL.md). If your editor misses it, add this line to your prompt:
> `Read .agents/skills/shortstudio-video/SKILL.md and follow it for this brief.`

### 5. Watch your video (or preview interactively)
Finished previews, quality reports, and final MP4 exports are saved in `ShortStudio/out/<episode-slug>/`.

To open the interactive Remotion Studio preview in your browser, run:

```sh
cd ShortStudio
npm run studio
```

The starter registers `StudioCheck`. New episodes add their own compositions to the studio.

## Prompt examples

Copy any of these into a new agent chat and swap in your own topic:

- **Full science explainer (local only):**
  > Make a 20-second vertical video explaining why astronauts float on the International Space Station. Use original animation, narration, and captions. Verify the science, inspect the rendered preview, fix issues, and export a verified MP4. Use local tools only, keep it private, and avoid paid services.
- **Script & storyboard only (no rendering):**
  > Write a 30-second vertical video script about how bees communicate through the waggle dance. Fact-check the claims and provide a shot-by-shot visual plan. Stop after the script and plan—do not render anything yet.
- **Use your own voiceover:**
  > Create a 15-second vertical explainer about how rainbows form using my own recording at `ShortStudio/episodes/rainbows/voiceover.wav`. Time the animations and captions to the recording and render a preview first.
- **Targeted edit or single asset:**
  > Review the captions and transitions for my `lightning` episode and improve readability on mobile. Keep existing exports intact and do not overwrite previous renders.

## How production works

For a full episode, the agent follows a structured pipeline instead of guessing everything at once:

```text
Your brief → Fact-check & script → Shot plan → Narration → Animation & captions → Sound mix → Preview QA & final MP4
```

**Narration & audio options**
- **Offline on macOS:** Uses the built-in `say` voice for free local narration.
- **Your own voice:** Supply your own audio recording and let the agent time visuals and captions to it.
- **Optional external services:** Tools like `edge-tts` or third-party AI APIs require your own network access or accounts. Nothing paid is bundled or enabled automatically.

## Where everything lives

| Location | What it is |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Workspace rule telling Antigravity / Codex to use the ShortStudio workflow |
| [START HERE.txt](START%20HERE.txt) | Plain-text quick start checklist |
| [Production runbook](.agents/skills/shortstudio-video/references/run.md) | Step-by-step guide to start, resume, render, and review an episode |
| [Component catalog](ShortStudio/docs/production/CAPABILITY_INDEX.md) | Reusable motion primitives, 3D planets & physics, typography, charts, and audio scripts |
| [Style guide](ShortStudio/STYLE_BIBLE.md) | Visual identity, fonts, color palette, safe zones, layout grammar, and pacing rules |
| `ShortStudio/episodes/<slug>/` | Each episode's brief, research notes, timings, and progress |
| `ShortStudio/out/<slug>/` | Rendered previews, QA reports, contact sheets, and final MP4 exports |
| `Archive/` | Older historical reference skills (keep outside `.agents/skills/` to prevent duplicate names) |

## Useful commands

| Command | Run from | Purpose |
| --- | --- | --- |
| `node setup.mjs` | Repository root | Verify tools, install locked dependencies, run checks, generate SFX, and verify the sample video |
| `npm run studio` | `ShortStudio/` | Launch the interactive Remotion Studio preview |
| `npm run smoke` | `ShortStudio/` | Render the silent 2-second `StudioCheck` sample clip |
| `npm run v3:validate` | `ShortStudio/` | Check fonts, textures, skills, `AGENTS.md` references, and Remotion version alignment |
| `npm run v3:test` | `ShortStudio/` | Run the unit test suite for easing, captions, physics, text fitting, and workflows |

## Troubleshooting

- **`Install Node.js 26 or later...`**
  Install Node.js 26+ from [nodejs.org](https://nodejs.org/) and reopen your terminal so the updated version is on `PATH`.
- **`FFmpeg is missing drawtext / loudnorm / sidechaincompress`**
  Your installed FFmpeg is a slim build. Install a full FFmpeg build from [ffmpeg.org/download.html](https://ffmpeg.org/download.html) (or Homebrew / WSL) and make sure it appears first on `PATH`.
- **`Missing .agents folder`**
  Make sure you downloaded or cloned the full repository including hidden dot-folders, and run `node setup.mjs` from the outer repository root.
- **Interrupted install or broken `node_modules`**
  `setup.mjs` preserves an existing `ShortStudio/node_modules` folder. If a previous install was cut off, extract a fresh copy (or delete `ShortStudio/node_modules`) and run `node setup.mjs` again.
- **The agent didn't follow the ShortStudio workflow**
  Confirm your editor is opened at the outer repository root (not `ShortStudio/`), start a fresh chat, and ask the agent to read `.agents/skills/shortstudio-video/SKILL.md` first.
- **Using Windows**
  Run the project inside a Linux workspace in **WSL** with Node.js 26+ and FFmpeg installed inside Linux—some production helpers assume a Unix environment.

## Skills, credits, and licensing

- See [SKILL LIST.txt](SKILL%20LIST.txt) for the index of 23 active skills and 33 historical reference skills. Leave `Archive/` outside `.agents/skills/` so skill names do not collide.
- Tool inventories inside `ShortStudio/docs/production/` describe the original author's machine as reference examples—verify available tools on your own setup.
- See [CREDITS.md](CREDITS.md) for third-party notices, OFL font licenses, planet texture sources, and [Remotion licensing](https://www.remotion.dev/license).
