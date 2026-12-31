# Phase 1 — Landing and signature heart

## Implemented in this branch

- Removed the animated tile-wall backdrop and floating decorative icon badges from the landing hero.
- Replaced the repetitive scrolling ticker with a static, accessible care-feature ribbon.
- Reworked the landing hero into a desktop-first editorial composition with forest-green atmosphere, quieter navigation, clearer calls to action and one medical visual focus.
- Replaced the phone mockup section with an illustrative desktop care overview; fake patient metrics are not shown.
- Refined the heart scene with a deeper natural red material, aortic arch and vessel branches, coronary surface lines, restrained double-beat scaling, subtle emissive change and much smaller pointer/scroll sway.
- Added a disclaimer that the heart/ECG illustration is not a live medical measurement.
- Corrected a language-count claim from 14 to 8, matching the current bundled translations.

## Preserved

- Existing React routes, navigation destinations and translated hero copy.
- Existing 3D scene lazy loading and WebGL fallback.
- Feature sections, 3D showcase tabs, FAQ, sign-in, sign-up, tools and emergency links.
- Existing dependency versions; no dependency upgrades.

## Verification

- Source changes are committed to `feature/arogya-care-phase1` only.
- Build, lint and browser screenshots have **not** been run in this environment.
- Desktop verification still required at 1440x900, 1920x1080 and 1366x768.
- Confirm the heart pulse is smooth and the reduced-motion setting disables the ECG draw animation.

## Known limits

The procedural heart is an anatomical-inspired visual, not a clinically accurate medical model. The ECG line is decorative and must not be represented as measured cardiac activity.