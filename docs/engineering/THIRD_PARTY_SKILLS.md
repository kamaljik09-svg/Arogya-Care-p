# Curated third-party agent skills

These skills are stored in `.agents/skills/` in the Antigravity-compatible project workspace.

## Installed skills

| Skill | Upstream source | Purpose in Arogya Care | Licence / compatibility |
|---|---|---|---|
| frontend-design | anthropics/skills | Original art direction, typography, hierarchy and anti-template critique | Apache-2.0; licence included |
| webapp-testing | anthropics/skills | Playwright browser checks, screenshots, console logs and interaction testing | Apache-2.0; licence included |
| react-best-practices | vercel-labs/agent-skills | React rendering, state, event and client-side performance | Upstream README states MIT; SPA compatibility note included |
| web-design-guidelines | vercel-labs/agent-skills | Accessibility, focus states, animation, forms and UX review | Upstream README states MIT |
| threejs-fundamentals | CloudAI-X/threejs-skills | Scene, renderer, lighting, timing, cleanup and performance | MIT; guide targets r188, compatibility warning included |
| threejs-animation | CloudAI-X/threejs-skills | Procedural and keyframe animation guidance | MIT; guide targets r188, compatibility warning included |

## Use

Read the relevant `SKILL.md` before the corresponding task. For web design review, also read `web-design-guidelines/references/command.md`. For React performance work, use the selected topic in `react-best-practices/REFERENCE.md`.

## Project-specific compatibility

The current project uses React 18, Three.js `^0.169.0`, React Three Fiber `^8.17.10`, and Drei `^9.122.0`. Three.js upstream skill examples currently target r188. Use the skills for concepts, then adapt examples to the installed versions. Do not upgrade dependencies solely to match a skill.

This is a React + Vite SPA, not a Next.js application. Ignore Next.js-only server component or routing instructions unless the architecture is intentionally changed.

## Important status distinction

These files are installed in the repository. Their presence does not prove that a specific Antigravity session has invoked them. Record actual invocation and task contribution in future engineering notes; do not claim invocation without evidence.

## Upstream URLs

- https://github.com/anthropics/skills/tree/main/skills/frontend-design
- https://github.com/anthropics/skills/tree/main/skills/webapp-testing
- https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices
- https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
- https://github.com/CloudAI-X/threejs-skills/tree/main/skills/threejs-fundamentals
- https://github.com/CloudAI-X/threejs-skills/tree/main/skills/threejs-animation
