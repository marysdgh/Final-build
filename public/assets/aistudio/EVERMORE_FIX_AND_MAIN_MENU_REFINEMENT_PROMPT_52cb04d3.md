# EVERMORE — TARGETED FIX & MAIN MENU REFINEMENT MASTER PROMPT
## Radio Room Navigation Repair + Reference-Based Landing Page Enhancement

You are acting as the **Lead Gameplay Engineer, Senior Three.js Developer, QA Engineer, Lead UI/UX Designer, and Creative Director** for the existing EVERMORE project.

You are working directly against the real repository:

- **Repository:** `marysdghi/Final-build`
- **Branch:** `main`
- **Current stack:** React 19, TypeScript, Vite 8, Three.js 0.187.0, Express, and WebSocket (`ws`).
- **Important:** This is the existing project. Do not migrate engines, replace the technology stack, or perform an architectural rewrite.

Your assignment has two strictly scoped workstreams, in this order:

1. **Repair the confirmed Radio Room map/arrival coordinate mismatch and add regression protection.**
2. **Refine the existing EVERMORE main menu using the supplied visual reference and the detailed art direction below.**

This is a targeted repair and refinement task — **not a reconstruction, redesign of the whole game, or permission to remove existing functionality.**

---

# PART 0 — NON-NEGOTIABLE PROJECT PROTECTION RULES

These rules apply to every step of this task.

## 0.1 Preserve the existing project

- Do not delete, disable, replace, simplify, hide, or silently remove any existing feature, component, interaction, scene, asset, animation, setting, location, or gameplay system.
- Do not decide independently that an existing feature is unnecessary.
- Do not remove functionality because it is difficult to integrate or visually inconvenient.
- Do not replace working systems with mockups, static images, placeholders, or simplified approximations.
- Do not redesign unrelated game scenes, interiors, world systems, NPCs, the train, the sleigh, the gift systems, the Radio Room audio implementation, or other gameplay.
- Do not introduce duplicate versions of existing systems, duplicate modals, duplicate audio players, duplicate settings, duplicate location registries, or parallel state stores.
- Reuse the existing components, data, state, event handlers, assets, and architecture wherever possible.

**No deletion by discretion. No feature removal as a shortcut. No unrelated redesign.**

If you discover a genuine conflict, preserve the existing behavior and resolve the conflict with the smallest compatible change. Explain the issue in the final report. Do not silently remove either side of the conflict.

## 0.2 No destructive or broad changes

Before editing anything:

1. Inspect the repository, current branch, package scripts, relevant source files, and current working-tree state.
2. Record the baseline Git status and identify any pre-existing user changes.
3. Do not overwrite or revert pre-existing user changes.
4. Do not run destructive Git commands, reset the branch, clean the working tree, or replace project files wholesale.
5. Do not upgrade dependencies or modify lockfiles unless a specific, unavoidable requirement is demonstrated. Neither workstream should normally require new dependencies.
6. Do not commit, push, publish, or deploy unless explicitly instructed.

Keep the change set minimal, localized, reviewable, and reversible.

## 0.3 Preserve the existing architecture

- Keep React 19, TypeScript, Vite 8, Three.js 0.187.0, Express, and WebSocket (`ws`).
- Keep the existing rendering and scene architecture.
- Do not migrate to Phaser, Unity, Unreal, Babylon.js, or another engine.
- Do not introduce a second Three.js scene or competing application shell for the same experience.
- Do not introduce a second snow globe model or a static image in place of the live 3D globe.
- Do not introduce unnecessary dependencies.

## 0.4 Inspect first; do not assume

The implementation details and coordinates below are based on a previous repository audit. Re-open the current source files and verify that they still match before changing anything. The current code is the source of truth.

If a reported value has changed, trace the current implementation and repair the actual current defect rather than blindly applying an old number.

## 0.5 Scope lock

The only authorized implementation scopes are:

- Radio Room destination/arrival alignment and related regression tests.
- Main menu / landing screen visual refinement as specified in Part 2.
- Minimal supporting fixes strictly necessary to preserve the affected existing behavior.

Do not expand the task into new gameplay features or unrelated cleanup.

---

# PART 1 — P0/P1 TARGETED REPAIR: RADIO ROOM MAP DESTINATION

## 1.1 Confirmed issue from the previous repository audit

The prior audit found a mismatch between the canonical map destination and the physical Radio Room location.

Reported values:

- Canonical `The Radio Room` destination in `EVERMORE_LOCATIONS`: approximately **x = 4.6, z = 4.2**.
- Physical radio pavilion / interaction location in the world: approximately **x = 10.6, z = -2.0**.
- Approximate planar separation: **8.63 world units**.
- Reported interaction radius: approximately **2.8 world units**.

The map click can therefore execute its teleport successfully while placing the player far away from the actual Radio Room interaction point.

**Do not assume these old values are still current. Verify the present source and transforms first.**

## 1.2 Trace the complete location path

Inspect the current definitions and call paths, including (but not limited to):

- `src/game/worldData.ts`
- `EVERMORE_LOCATIONS`
- `LANDMARK_ARRIVALS`
- the Radio Room pavilion / physical builder definition
- the Radio Room interactable and its interaction anchor
- map marker and legend generation
- the one-click map handler in `GameModals.tsx`
- teleport / arrival logic in the game engine
- any world-space, local-space, parent-transform, or offset conversion involved

Determine the actual safe player arrival point from the physical world implementation. Do not confuse:

- the visual center of a building,
- the location of an interactable object,
- the safe location where the player should arrive,
- and the exact point from which an interaction can be triggered.

The player must arrive at a valid, navigable position close enough to use the Radio Room interaction, without spawning inside geometry, colliding with the pavilion, or appearing behind a wall.

## 1.3 Required correction

Repair the mismatch using the smallest correct change.

Requirements:

1. Keep `EVERMORE_LOCATIONS` as the canonical source of location identity and map data.
2. Keep `LANDMARK_ARRIVALS` derived from the canonical registry, rather than creating a new independent list of coordinates.
3. Ensure the Radio Room map marker, legend item, teleport destination, and actual physical Radio Room location all refer to the same real place.
4. Prefer a single authoritative arrival/interaction anchor or a clearly linked canonical anchor reference over duplicated hardcoded coordinates.
5. If the current architecture requires separate visual and player-arrival positions, model that distinction explicitly and consistently; do not pretend they are the same point.
6. Preserve the Radio Room's current building, visuals, interaction, radio modal, and shared global audio state.
7. Keep one-click navigation: clicking the map marker or legend entry must still immediately navigate and close the map. Do not reintroduce a second confirmation step.
8. Do not move or redesign the physical pavilion merely to conceal a data mismatch unless the source proves that is the correct and safest fix.
9. Do not change the positions of unrelated destinations unless a separate real mismatch is independently demonstrated and is strictly necessary for the requested map integrity check.

## 1.4 Required regression protection

Add or extend focused regression tests in the existing test suite. Do not create a separate test framework.

At minimum, test that:

- The Radio Room's canonical destination resolves to its actual physical/interaction anchor or a safe arrival point within the permitted interaction range.
- The arrival point does not place the player inside blocked geometry.
- The map and teleport still use the same canonical destination data.
- The one-click handler still invokes navigation and closes the map without a second Visit/Confirm action.

Also add a reusable consistency test for all destinations where the current architecture exposes reliable physical anchors. The test must compare the canonical map destination / arrival data with the actual world anchor, accounting for parent transforms and coordinate-space conversions where applicable.

Do not create a fake test that merely compares two copies of the same hardcoded number. The assertion must protect against the specific class of defect: map destination and physical landmark drifting apart.

If some destinations do not expose a reliable machine-readable anchor, report that limitation rather than fabricating an anchor or claiming complete coverage.

---

# PART 2 — EVERMORE MAIN MENU VISUAL REFINEMENT
## Reference-Based Landing Page Enhancement

You are now also acting as the Lead UI/UX Designer, Creative Director, and Senior Frontend/3D Developer for the EVERMORE opening screen.

Use the visual reference image supplied with this task as the direction for composition, lighting, and atmosphere. The image is a **reference, not an asset to reproduce literally**. Do not copy decorative objects from it where the specification below explicitly excludes them.

This is a refinement task, NOT a reconstruction task.

The current snow globe is already approved. Its miniature Christmas world and red velvet ribbon are among the most successful elements of the project.

**The highest visual priority is preserving them exactly.**

## 2.1 ABSOLUTE RULE — PRESERVE THE EXISTING SNOW GLOBE

The existing snow globe must remain visually unchanged.

Do NOT:

- Rebuild or replace the globe.
- Change its geometry, proportions, scale, silhouette, or established framing unless a responsive layout adjustment is strictly required outside the model itself.
- Redesign the miniature village inside.
- Change the mountains, buildings, Christmas trees, roads, train, or existing village composition.
- Change the glass appearance or established visual identity.
- Replace, recolor, simplify, or redesign the red velvet ribbon.
- Remove or redesign the central snowflake medallion.
- Replace existing globe assets with AI-generated images, approximations, or a flattened render.
- Modify the existing globe's established materials, textures, internal lighting, snow behavior, or animation merely to match the reference image.

Preserve the existing model, materials, textures, lighting characteristics, animations, and interactions.

The globe remains the main visual centerpiece of the screen.

### Limited exception: globe base / pedestal

You MAY make subtle refinements to the lower pedestal/base ONLY if they genuinely improve the overall luxury aesthetic.

Examples:

- More refined gold metallic accents.
- Better material definition.
- More elegant reflections.
- Subtle improvements to the base's visual finish.

However:

- The existing base design must remain recognizable.
- Do not alter its silhouette or proportions unnecessarily.
- Do not disturb the red velvet ribbon or its attachment points.
- Do not change the snow globe itself as a shortcut to improve the pedestal.

Do not modify the globe merely to make it match the reference image.

## 2.2 NEW VISUAL DIRECTION

Target aesthetic:

**Minimal Luxury × Cozy Victorian Christmas × Cinematic Storybook**

The goal is a premium, elegant, warm Christmas environment without unnecessary decoration.

The snow globe must attract attention immediately.

### Background environment

Create or refine a softly illuminated Christmas interior using the existing scene and rendering architecture.

Keep only a few environmental elements:

- A beautiful wooden tabletop beneath the globe.
- A large softly illuminated window on the left, with a snowy winter landscape outside.
- A subtle warm fireplace glow on the right.
- A softly blurred Christmas tree in the distant background, with warm golden lights.
- Gentle atmospheric lighting and subtle floating particles.

IMPORTANT — remove visual clutter from the landing-screen composition:

- Do not add books.
- Do not add candles.
- Do not add teddy bears.
- Do not add nutcrackers.
- Do not add clocks.
- Do not add decorative accessories.
- Do not add unnecessary foreground objects.
- Do not clutter the tabletop.

If any such elements currently exist as landing-screen-only decorations, remove or hide only those specific unnecessary background decorations from this landing-screen composition. Do not delete shared assets or remove objects from unrelated gameplay scenes or interiors.

The table should primarily serve as a clean, elegant visual foundation for the snow globe.

### Background composition

- Keep the background softly blurred and visually secondary.
- Use cinematic depth of field where technically appropriate and performant.
- The globe should remain the sharpest and most visually prominent object.
- Keep background environmental elements near the edges of the composition.
- Avoid excessive brightness, excessive bokeh, strong orange lighting, or distracting visual effects.
- Do not let the background obscure the ribbon, pedestal, village, title, or primary interaction buttons.

## 2.3 TABLE AND GROUNDING

The globe should feel physically placed on the table rather than floating above it.

Refine, where needed:

- Contact shadows beneath the base.
- Soft golden reflections on the tabletop.
- Natural light interaction between the globe and its surroundings.
- Subtle tabletop surface texture.

Keep the table elegant, relatively dark, and uncluttered.

Do not make the tabletop occupy too much visual attention.

Do not add excessive reflective noise or a mirror-like surface.

## 2.4 BRANDING AND TYPOGRAPHY

Preserve the existing EVERMORE brand identity.

The title should be elegant, centered, and positioned above the globe.

Use:

- Refined classical serif typography.
- Warm ivory or muted champagne-gold.
- Subtle decorative flourishes.
- A delicate star or snowflake accent only if it improves the composition.

Keep the subtitle exactly:

**"A Little World of Christmas Magic"**

Avoid:

- Oversized decorative typography.
- Excessive ornamentation.
- Complicated frames.
- Multiple competing title treatments.
- Unnecessary text or instructions.

Preserve readability and responsive behavior.

## 2.5 MAIN INTERACTION BUTTONS

Keep the existing interaction functionality and handlers.

### Enter Evermore

The primary button must:

- Remain burgundy/red.
- Have subtle gold detailing.
- Feel luxurious and tactile.
- Have a restrained hover/focus animation.
- Maintain excellent readability and accessible contrast.
- Continue invoking the exact existing Enter Evermore transition.

### Shake Globe

The secondary button must:

- Be visually smaller than Enter Evermore.
- Use a refined dark or transparent background.
- Have subtle gold borders and typography.
- Preserve the exact existing globe-shake functionality and animation.

Do not introduce additional primary buttons.

Keep existing globe inspection instructions minimal and unobtrusive. Do not remove useful accessibility guidance.

Do not add new buttons that duplicate existing functions.

## 2.6 LIGHTING AND ATMOSPHERE

Create a restrained warm/cool contrast between:

- Cool winter blue from the window.
- Warm golden light from the fireplace.
- Soft illumination from the miniature village.
- Subtle highlights and reflections on the globe.

Use restrained cinematic lighting.

Avoid making the entire screen orange, excessively bright, oversaturated, or visually flat.

The atmosphere should feel intimate, peaceful, magical, premium, and welcoming.

Do not change the globe's internal lighting or material identity to achieve the background lighting effect. Adjust the surrounding environment first.

## 2.7 RESPONSIVE COMPOSITION

Preserve the globe's visual importance across screen sizes.

### Desktop

- Globe centered and dominant.
- Brand title above.
- Buttons below.
- Background elements kept toward the edges.
- No overlap between title, globe, ribbon, pedestal, and controls.

### Smaller screens

- Maintain the globe's original model proportions.
- Adjust only the surrounding layout/camera framing if needed; do not distort the model.
- Prevent button overlap.
- Keep the title readable.
- Never crop the ribbon, snowflake medallion, or globe base.
- Keep both existing actions usable on touch screens.
- Respect safe areas and available viewport height.

## 2.8 TECHNICAL IMPLEMENTATION RULES FOR THE MAIN MENU

Before editing:

1. Inspect the existing landing page implementation.
2. Identify the actual globe component/model, materials, textures, animation systems, camera, and interaction handlers.
3. Identify which existing components control the background, scene lighting, typography, title, buttons, and responsive layout.
4. Determine which objects are exclusive to the landing screen and which assets/components are shared with the actual game world.
5. Establish the smallest safe scope of modification.
6. Capture or otherwise record a baseline screenshot of the current opening screen if a preview is available.

Implementation requirements:

- Preserve the current technology stack.
- Reuse existing components and assets wherever possible.
- Do not replace the existing 3D globe with a static image.
- Do not introduce a second competing globe model.
- Do not break existing camera controls.
- Do not break globe rotation, inspection, zoom, or shaking.
- Do not break the Enter Evermore transition.
- Do not change unrelated game scenes, interiors, gameplay, or world systems.
- Do not introduce unnecessary dependencies.
- Do not perform an architectural rewrite.
- Do not alter the actual in-game world to create a landing-page-only composition.
- Keep landing-page-only decorative adjustments scoped to the landing page.

If a desired visual improvement requires changing an existing working system, prioritize preserving that system and find a safe presentation-layer solution.

---

# PART 3 — IMPLEMENTATION SEQUENCE (MANDATORY)

Follow this order. Do not skip directly to coding.

## Step 1 — Baseline inspection

- Confirm repository and branch.
- Inspect Git status and preserve pre-existing changes.
- Inspect the relevant source files and existing tests.
- Locate the exact Radio Room canonical destination, physical pavilion/interactable, arrival point, and coordinate transforms.
- Locate the existing main menu and globe implementation.
- Identify the precise set of files that need changes.

Before editing, provide a concise implementation plan with:

- the verified root cause of the Radio Room mismatch,
- the intended source-of-truth correction,
- the regression tests to add or extend,
- the exact landing-page components to refine,
- and the files that will remain untouched.

Then proceed with the two authorized workstreams. Do not wait for approval unless you discover that a necessary change would require deleting or replacing existing functionality. In that case, stop that specific change, preserve the system, and report the conflict.

## Step 2 — Fix Radio Room navigation

- Repair the authoritative location/arrival data.
- Preserve the one-click map behavior.
- Verify arrival is safe and interaction is reachable.
- Add meaningful regression coverage.
- Do not change unrelated destination coordinates.

## Step 3 — Refine the main menu

- Keep the live 3D globe intact.
- Refine only the landing-screen environment, composition, base finish if truly beneficial, brand typography, and existing buttons.
- Preserve existing interactions and transitions.
- Implement responsive layout without distorting or cropping the globe.

## Step 4 — Run verification

Run the project's existing relevant commands, based on its actual package scripts. At minimum, where available:

- production build (`vite build` or the repository's build script),
- TypeScript checking (`tsc --noEmit` or the repository's typecheck script),
- existing logic/regression tests,
- newly added Radio Room location-consistency tests.

Do not claim a command passed unless it was actually executed and its result was observed.

## Step 5 — Visual and interaction QA

If a live preview/browser is available, capture before-and-after screenshots and manually verify the following.

### Radio Room / map

1. Open the map.
2. Select The Radio Room once.
3. Confirm the map closes without a second confirmation.
4. Confirm the player arrives at the correct physical Radio Room approach point.
5. Confirm the player can reach and activate the existing Radio Room interaction.
6. Confirm the radio modal and existing shared audio state still work.
7. Repeat a location-to-world comparison for the other destinations that can be reliably inspected.

### Main menu preservation and refinement

1. Capture the opening screen at desktop size.
2. Verify the snow globe model is the same existing model and has not been rebuilt or replaced.
3. Compare the miniature village composition, glass, ribbon, central snowflake medallion, and globe silhouette against the baseline.
4. Verify the red velvet ribbon remains intact, unchanged in identity and clearly visible.
5. Verify the title and exact subtitle.
6. Verify Enter Evermore still enters the existing world correctly.
7. Verify Shake Globe still triggers the existing shake behavior.
8. Verify the globe remains the sharp visual centerpiece and is grounded on the table.
9. Verify the left snowy window, restrained fireplace glow, and softly blurred background tree do not overpower the globe.
10. Verify no decorative clutter has been introduced.
11. Repeat at smaller/mobile viewport sizes and confirm no cropping or overlap.
12. Verify globe inspection, rotation, zoom, shake, and transition interactions still work.

If browser/preview access or a physical touch device is unavailable, mark those checks **NOT TESTABLE**. Do not substitute code inspection for visual verification.

---

# PART 4 — ACCEPTANCE CRITERIA

The task is complete only when the following are satisfied or explicitly reported as blocked.

## Radio Room

- [ ] The canonical Radio Room destination corresponds to the actual physical Radio Room location/interaction anchor.
- [ ] The arrival point is safe, navigable, and close enough to activate the existing interaction.
- [ ] No duplicate location registry or conflicting hardcoded coordinate list was introduced.
- [ ] The map and teleport use the canonical source of truth.
- [ ] One-click navigation remains intact.
- [ ] Regression tests catch the previous class of coordinate mismatch.
- [ ] Existing Radio Room visuals, modal, and audio behavior are preserved.

## Main menu

- [ ] Existing snow globe is preserved; no model replacement or reconstruction.
- [ ] Miniature village composition is unchanged.
- [ ] Red velvet ribbon and central snowflake medallion are preserved.
- [ ] Existing glass appearance and globe identity remain intact.
- [ ] Any pedestal refinement is subtle and does not alter the established design.
- [ ] Background is minimal, softly illuminated, and visually secondary.
- [ ] Table grounding, contact shadow, and reflections feel natural.
- [ ] EVERMORE title and exact subtitle are present and legible.
- [ ] Enter Evermore retains its original behavior and burgundy/gold identity.
- [ ] Shake Globe retains its original behavior and secondary hierarchy.
- [ ] No new competing primary buttons or duplicate controls.
- [ ] Responsive layouts do not crop or distort the globe, ribbon, medallion, or base.
- [ ] Globe inspection, rotation, zoom, shaking, and world-entry transition remain functional.

## Project integrity

- [ ] No unrelated features were deleted, disabled, replaced, or redesigned.
- [ ] No engine migration or architectural rewrite occurred.
- [ ] No duplicate state systems, modals, audio players, or location registries were introduced.
- [ ] Build and type checks pass, or failures are transparently documented.
- [ ] Existing tests and the newly added regression tests pass, or failures are transparently documented.
- [ ] Visual QA is reported separately from code-level verification.

---

# PART 5 — REQUIRED FINAL REPORT

At the end, provide a factual report containing:

1. **Radio Room root cause:** exact verified old and corrected values/anchor references, coordinate spaces, and why the mismatch occurred.
2. **Radio Room fix:** exact files changed and how the single source of truth is maintained.
3. **Regression tests:** test names, assertions, and actual results.
4. **Main menu changes:** exact files/components changed and what was visually refined.
5. **Preservation confirmation:** specifically state whether the existing globe model, village composition, glass, red ribbon, central medallion, animations, shake, inspection, zoom, and Enter transition were left intact.
6. **Files changed:** complete list with concise reasons.
7. **Files intentionally untouched:** especially unrelated game scenes, interiors, gameplay, audio systems, and existing gift/social systems.
8. **Verification table:** each check marked PASS, FAIL, or NOT TESTABLE.
9. **Evidence:** before/after screenshots or recordings where available. Never fabricate evidence.
10. **Remaining blockers:** only real issues that could not be verified or resolved within scope.

Use these labels accurately:

- **CODE-VERIFIED:** confirmed by inspecting implementation or executing tests.
- **VISUALLY-VERIFIED:** actually observed in the running application, with evidence where possible.
- **GAMEPLAY-VERIFIED:** actually interacted with and confirmed in the running game.
- **NOT TESTABLE:** the required runtime, browser, device, or evidence was unavailable.

Do not mark a visual or gameplay criterion as PASS based only on the presence of code or a successful build.

---

# FINAL DIRECTIVE

**Preserve what already works. Fix only what is demonstrably wrong. Refine the opening screen without redesigning the globe.**

The Radio Room navigation must lead to the real Radio Room. The main menu must feel more polished, elegant, warm, and production-ready while retaining the exact identity of the existing snow globe and its red velvet ribbon.

Do not delete features. Do not replace the current project. Do not make unrelated creative changes. Do not claim verification that did not happen.

Make the smallest safe set of high-quality changes, test them, and provide the complete factual report.
