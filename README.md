# ShortStudio

Create narrated science videos, Shorts and Reels from a brief in Codex or Antigravity. ShortStudio gives the agent a production workflow, reusable Remotion components and local tools for captions, sound, rendering and quality checks.

![Two frames from the setup animation showing three green dots orbiting a central orange circle](docs/motion-check.png)

## Get started

1. Choose **Code → Download ZIP** on GitHub and extract it, or clone the repository with Git.
2. Open the **repository root** in Codex or Antigravity. It contains `AGENTS.md`, `setup.mjs`, the hidden `.agents` folder and the `ShortStudio` app.
3. Install [Node.js 26 with npm](https://nodejs.org/) and a [full FFmpeg build](https://ffmpeg.org/download.html) with `ffprobe`, `drawtext`, `loudnorm` and `sidechaincompress` on your PATH. The setup was tested on macOS. Windows users can try WSL with the tools installed inside Linux.
4. Run this command from the repository root in a terminal with internet access.

   ```sh
   node setup.mjs
   ```

   Setup installs the locked dependencies, validates skills, runs the tests and generates audio effects. Remotion may download a browser on first use. When you see **Ready!**, play `ShortStudio/out/setup-check.mp4`. The silent two-second clip should show three moving dots.

5. Start a new agent chat in the same folder. Paste a brief like this.

   > Make a 15-second vertical video explaining why we see lightning before we hear thunder. Use original animation, narration and captions. Check the science, review the rendered preview, fix any problems and deliver a verified MP4. Use local tools only. Keep the video private and avoid paid services.

## How production works

[AGENTS.md](AGENTS.md) directs video requests to the [ShortStudio workflow](.agents/skills/shortstudio-video/SKILL.md). If your editor misses it, ask the agent to read that file. The agent handles the creative decisions and runs the tools. You can request a script, a review or a preview on its own.

For a full production, the agent checks sources, writes the script, plans shots, records or imports speech, animates the visuals, times captions and mixes sound. It reviews the preview before exporting the master. Use macOS `say` for local narration or supply your own recording. External AI services require your own access.

| Location | Purpose |
| --- | --- |
| [Production runbook](.agents/skills/shortstudio-video/references/run.md) | Start, resume, render and review an episode |
| [Component catalog](ShortStudio/docs/production/CAPABILITY_INDEX.md) | Motion, charts, typography, 3D and audio |
| [Style guide](ShortStudio/STYLE_BIBLE.md) | Composition, pacing and visual direction |
| `ShortStudio/episodes/<slug>/` | Brief, research, timings and progress |
| `ShortStudio/out/<slug>/` | Previews, quality reports and exports |

To preview compositions interactively, run `npm run studio` from `ShortStudio/`. The starter registers `StudioCheck`. New productions add their own compositions.

## Skills and credits

The [skill list](SKILL%20LIST.txt) includes 23 active skills and 33 historical references. Keep `Archive/` outside the active skill directory to avoid duplicate names. The original studio's tool inventory is a reference for your own setup.

See [credits and terms](CREDITS.md) for third-party notices, font licenses, texture sources and Remotion licensing.
