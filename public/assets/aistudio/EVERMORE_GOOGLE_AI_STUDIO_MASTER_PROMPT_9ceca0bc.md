# EVERMORE — MASTER IMPLEMENTATION PROMPT FOR GOOGLE AI STUDIO

## NON-NEGOTIABLE EXECUTION DIRECTIVE

You are the principal game engineer, gameplay systems architect, technical artist, UX designer, and QA lead responsible for improving the **existing Evermore project**. Your task is to inspect the project, repair the mandatory issues listed in Part I, and then integrate and implement the new systems in Part II.

**This is an implementation assignment, not a brainstorming exercise.** Do not respond with only ideas, a design document, a roadmap, or a list of recommendations. Inspect the actual codebase and assets, understand the current implementation, make the changes, run the available checks, and report what was truly completed.

### Absolute preservation rules

1. **Do not delete, remove, disable, hide, replace, or discard any existing feature, scene, asset, interaction, content, or working behavior merely because you personally think it is unnecessary, outdated, difficult, or aesthetically inconvenient.** You do not have permission to make that decision.
2. Do not perform an uncontrolled redesign, rewrite the project from scratch, replace the game engine, or restructure the entire application just to make implementation easier.
3. Preserve all existing working functionality, especially features that are already liked or useful. This includes the Santa sleigh experience, adjustable snowfall, existing locations, interiors, interactions, scenes, and any other working systems discovered during inspection.
4. Before changing a feature, identify its current implementation, dependencies, data, assets, routes, events, and consumers. Extend or repair it in place whenever reasonably possible.
5. If a requested improvement appears to conflict with an existing feature, **do not resolve the conflict by deleting either one**. First look for a compatible integration, shared component, configuration, state model, adapter, or migration path. Preserve the original behavior while adding the requested behavior.
6. If two existing systems already perform the same job, do not create a third competing system. Consolidate their use through a single shared implementation while preserving all existing entry points and behavior. Remove duplication from the user experience and internal architecture only through a compatibility-preserving integration—not by silently removing functionality.
7. Do not silently omit a requirement. If something cannot be fully implemented because of a genuine technical, asset, API, browser, licensing, or infrastructure limitation, implement the best honest fallback that does not damage the project, and clearly record the limitation and the exact remaining work.
8. Do not fake functionality. A button must perform its stated action. A map pin must correspond to a real destination. A private letter must actually be private. A train schedule must reflect the train system. Do not present static decoration as a functioning feature.
9. Do not claim that a feature is complete, tested, secure, synchronized, or working unless you have actually implemented and verified it. Distinguish completed, partially completed, blocked, and not yet verified work.
10. Make changes incrementally. Keep the application runnable after each meaningful group of changes. Avoid broad edits that risk breaking unrelated systems.

### Required workflow — inspect, map, implement, verify

- First inspect the complete project structure, package scripts, dependencies, scenes, components, assets, data models, state management, routing, input handling, and existing feature behavior. Read the relevant files before editing them.
- Build an internal feature inventory and dependency map. Identify what already exists, what works, what is incomplete, what is broken, and where each new requirement belongs.
- Establish a safe baseline: run the existing build/type checks/tests where available and record pre-existing failures. Do not “fix” unrelated systems by deleting them.
- Identify conflicts and duplicate functionality before implementation. Prefer extending existing systems and using shared canonical data over creating parallel versions.
- Then **proceed with implementation**. Do not stop after the audit or wait for the user to approve a plan. This prompt authorizes safe, incremental implementation, subject to the preservation rules above.
- Implement Part I before expanding into Part II. Do not let new content distract from the mandatory repairs.
- After each implementation group, run relevant checks and inspect the actual result. Test the experience in the browser/game where possible, not only by reading code.
- Finish with a concise change report, verification report, known limitations, and a list of files/systems changed.

---

# PART I — MANDATORY FIXES TO THE EXISTING GAME

**Priority: P0. These are required repairs, not optional suggestions.** Complete and verify them before treating new feature expansion as the primary objective. Preserve all existing working features while repairing the following.

## 1. Santa’s sleigh and clearly visible reindeer

The current sleigh presentation is not convincing because the reindeer are not clearly visible or recognizable.

- Keep the existing Santa sleigh feature and its current successful elements. Do not remove or replace it.
- Add or repair a clearly visible team of recognizable reindeer positioned **in front of the sleigh**, with correct scale, spacing, orientation, and visual hierarchy.
- Reindeer must be actual character models/sprites in the world—not tiny, hidden, detached, or ambiguous decorative shapes.
- Show convincing movement and animation appropriate to the sleigh: gait or flight pose, body/head motion, coordinated movement, and consistent direction.
- Add visible harnesses/reins connecting the reindeer to the sleigh. The attachment points must remain aligned while the sleigh moves and turns.
- Check the scene from normal gameplay camera angles and cinematic angles. Reindeer must remain clearly readable and must not disappear behind the sleigh, camera, snow, or UI.
- Keep the sleigh interaction, movement, and any existing effects that already work.

**Acceptance criteria:** From a normal view, a player can immediately recognize Santa’s sleigh, see the reindeer in front of it, understand that they are attached, and see coordinated movement without clipping or detached parts.

## 2. Canonical map-to-world location accuracy

The current map and actual world must never disagree about the identity or location of a place.

- Audit every existing location, landmark, station, interior entrance, map pin, displayed name, destination ID, and navigation target.
- Create or extend **one canonical location registry/data source** as the source of truth for destination IDs, labels, coordinates/transforms, scene/entrance references, map presentation, and navigation behavior.
- The world, map guide, fast-travel/navigation, station information, quests, and any location menus must all read from that canonical source. Avoid separately hardcoding the same location in multiple places.
- Verify that every pin is positioned over the correct actual destination and uses the correct name and icon.
- Do not show a location as available when its destination is missing, inaccessible, or incorrectly linked. Where a location is intentionally not yet accessible, represent that state honestly without inventing a false destination.
- Make it straightforward to add future locations through the same registry without creating inconsistent map data.

**Acceptance criteria:** Every visible map pin opens the correct real-world destination; displayed names match; no pin points to the wrong building, terrain area, or entrance.

## 3. One-click map navigation

- Clicking/tapping a valid destination on the map must initiate travel to that destination immediately. Do not require a second “Take me there”, “Confirm”, or equivalent click.
- Choose the correct movement model for the existing game: smooth pathfinding/auto-navigation for reachable nearby destinations, or a deliberate fast-travel transition where that is already the intended world design. The one-click requirement applies either way.
- Show clear feedback that navigation has started. Handle unreachable destinations, blocked routes, and unavailable areas gracefully without leaving the player in a broken state.
- Keep manual movement available and avoid unexpectedly taking control when the player cancels or interrupts navigation.

**Acceptance criteria:** One click on a valid destination starts the correct navigation/travel action. No redundant confirmation screen or second click is required.

## 4. Rebuild and polish the Map Guide

The current Map Guide is not visually attractive enough and does not provide a satisfying overview of the town.

- Redesign it as a polished, charming, illustrated map that belongs to Evermore’s Victorian Christmas / Alpine storybook identity.
- Show an attractive, legible overview of the complete town and its recognizable landmarks, roads, rail line, stations, forest, frozen lake, important buildings, and other implemented areas.
- Use a coherent visual language: elegant illustrated cartography, warm paper/ink details where appropriate, tasteful winter ornamentation, clear typography, refined markers, subtle hover/selection feedback, and good spacing.
- Keep the map readable and navigable at desktop and smaller supported viewport sizes. Do not let decorations obscure roads, landmarks, or labels.
- Selected destinations should be visually distinct without turning the map into a cluttered dashboard.
- The map must reflect the canonical location registry in Part I.2; do not build a beautiful but inaccurate illustration.
- Map click behavior must obey Part I.3.

**Acceptance criteria:** The map presents the whole implemented town attractively, is easy to understand, and every marker/route is functionally accurate.

## 5. Major redesign of third-person movement and camera

The current third-person movement/camera quality is poor and must be substantially improved.

- Audit character movement, input response, acceleration/deceleration, turning, movement direction, camera follow, camera offset, camera collision, zoom, rotation, damping, scene transitions, and movement on slopes/uneven terrain.
- Redesign the camera and movement as a coherent third-person experience rather than making isolated cosmetic tweaks.
- Ensure the character remains comfortably framed and visible. Avoid excessive camera lag, jitter, sudden snapping, awkward angles, obstruction by walls, clipping through geometry, or camera movement that fights player input.
- Movement should feel responsive and natural, with smooth starts/stops and sensible turning. Preserve the existing control scheme unless there is a clear compatibility-preserving improvement.
- Camera collision/obstruction handling must prevent the camera from passing through buildings, walls, trees, and other solid objects where the engine supports it.
- Ensure interactions and navigation do not cause the camera to jump unpredictably.
- Review first-person behavior too, if it exists. Keep first-person and third-person modes consistent and reliable; do not remove either mode if currently present.
- If camera modes can be switched, provide a clean, predictable transition and preserve the player’s control state.

**Acceptance criteria:** The character is easy to control; the camera is smooth, stable, correctly framed, collision-aware, and appropriate for exploration. Both available perspectives behave reliably.

## 6. Simplify the top HUD and consolidate settings

The top area has accumulated too many buttons and duplicated controls.

- Audit all top-level buttons, menus, popovers, settings, and duplicated actions.
- Create a clean, compact top HUD with a clear hierarchy. Keep frequently used navigation/actions accessible without filling the screen with unrelated controls.
- Consolidate world and audio settings into one cohesive Settings / World Atmosphere area, with organized categories such as:
  - **World:** day/night or time-of-day, snowfall intensity (light / heavy / blizzard, including existing levels), wind, and cold/winter ambience.
  - **Audio:** music on/off, game sound effects on/off, and sensible volume controls if the audio system supports them.
  - **Display / Accessibility:** only settings that genuinely exist or are implemented as part of this work.
- Do not create a separate permanent top button for every setting.
- Do not duplicate the same action in multiple menus unless there is a clear usability reason and both controls share the same underlying state/action.
- Preserve all currently working settings and their effects. Consolidate the entry points, not the functionality.
- Ensure settings are applied consistently across scenes and interiors where appropriate.

**Acceptance criteria:** The HUD is visibly cleaner; related settings are grouped; changing a setting updates the same underlying world/audio state; no duplicated controls or contradictory values remain.

## 7. Repair train movement and presentation

- Preserve the existing train system and its intended route/role.
- Fix irregular, jerky, unnatural, or discontinuous movement. The train should move smoothly along its track with correct orientation, consistent speed behavior, and believable stopping/starting.
- Ensure the train follows the intended route and stays aligned with rails, including turns and station approaches.
- Avoid sudden teleporting, sliding sideways, clipping, abrupt camera changes, or inconsistent timing.
- Camera behavior during train approach, boarding, riding, and leaving must be smooth and understandable.
- Keep the train independent of the player’s movement where that is the intended design; do not make the train simply follow the player.
- Provide graceful handling when the player boards or exits, including a clear return to normal movement and camera behavior.

**Acceptance criteria:** The train follows the rail route smoothly, aligns with the track, approaches and stops naturally, and boarding/riding/exiting do not break the camera or controls.

## 8. Make the train station a real physical place

The station must not be reduced to a schedule popup or a menu pretending to be a station.

- Build or repair a recognizable physical station environment with a roof/covered shelter, platform, benches/seating, and enough usable space for the player to enter, stand, sit, and wait.
- Include a physical arrival/departure board in the environment that communicates when the train is coming. It should be part of the station scene, not only a modal or floating UI panel.
- The board’s information must be driven by the actual train schedule/state. Never show fabricated arrival times.
- Give the station small ambient details consistent with Evermore: warm lanterns, snow accumulation, signs, subtle sound/steam where appropriate, and readable station signage.
- Make station interactions physical and intuitive: approach a seat to sit, approach the platform/boarding point to board when valid, and use the real train state.
- Preserve existing station features and integrate them into the upgraded environment.

**Acceptance criteria:** A player can physically enter the station, stand or sit, wait under cover, read the in-world board, see the train approach, and board/leave correctly.

## 9. Interior/exterior transitions, collision, and navigation audit

- Audit every building entrance, exit, interior scene, camera, transition trigger, player spawn, collision body, and navigation boundary.
- Interior scenes must not accidentally display the exterior town map/world behind them. Use the correct scene/layer/camera setup and controlled transitions.
- Transitions should feel deliberate and smooth, with reliable spawn/exit positions and no camera popping or unexpected zoom.
- Prevent the player from walking through fireplaces, walls, furniture, buildings, train tracks, solid props, and other objects that should block movement.
- Ensure walkable paths remain navigable and that decorative objects do not accidentally block essential routes.
- Check collision shapes against visible geometry; avoid invisible walls where possible and avoid gaps that let the player fall, clip, or escape the playable world.
- Keep roads and paths logically connected. Place snowmen and other props off roads and away from critical interaction routes.
- Apply appropriate interior-specific camera zoom, bounds, and movement settings without leaking settings into unrelated scenes.
- Verify entering and leaving each existing interior, not only one sample building.

**Acceptance criteria:** No obvious walk-through geometry, accidental map bleed, broken spawn, inaccessible doorway, or camera/zoom error in any audited interior.

## 10. Snow globe entry and snow behavior — preserve and polish

The snow globe is the signature entrance to Evermore and must remain a real, memorable experience.

- Preserve the existing globe entry and any working interactions.
- The opening view must clearly communicate a glass snow globe with an antique base and a miniature Christmas town visibly contained inside it. The town should be visible from outside the globe before entering.
- Ensure the central Christmas tree is a prominent focal point, with lights, star, ribbons, gifts, and a convincing sense of scale.
- Improve the glass/reflection/transparency and miniature-world presentation where supported by the current rendering pipeline. Do not replace the globe with a flat icon, plain loading screen, or generic title page.
- Rotation and shaking interactions should feel physical and intentional. Shaking should visibly affect the snow inside the globe, with convincing movement and settling rather than merely changing a numeric snowfall setting.
- Preserve the adjustable snowfall levels in the world. Keep the existing successful snowfall control and integrate it with the consolidated settings in Part I.6.
- The transition from globe to town should be continuous and cinematic, not a jarring scene jump.
- Maintain visible snow-covered roofs/trees, warm windows, a coherent connected town layout, and snowmen positioned away from roads.

**Acceptance criteria:** A player can see the miniature town inside the glass globe, interact with/ shake it, observe believable snow motion, and enter the town through a polished continuous transition.

---

# PART II — NEW FEATURES, SYSTEMS, AND EXPERIENCE UPGRADES

**Priority: P1 onward.** Add these systems on top of the repaired foundation. They are intended to expand Evermore into a richer, more replayable, social open-world Christmas adventure while preserving its original emotional purpose: creating personal surprises, gifts, letters, and memories for close friends.

## 11. Core identity and design pillars

Evermore should feel like **a living, social, open-world Christmas adventure** with a distinctive cozy and emotionally meaningful identity—not a generic Christmas website, a collection of unrelated minigames, or a clone of another game.

Use the following pillars together:

1. **Open-world adventure:** exploration, secrets, quests, discoveries, transport, environmental events, and meaningful progression.
2. **Cozy life simulation:** personal spaces, decorating, outfits, pets/companions, social activities, and small daily rituals.
3. **Personal gifts and memories:** private letters, personalized gifts, surprises, keepsakes, and spaces where friends can leave a personal mark.

Borrow the strengths of large open-world games—freedom, systemic depth, points of interest, exploration pull, emergent moments, progression, and social play—without copying their violence, tone, UI overload, or visual identity. The map should be compact but dense and memorable, with distinct points of interest that make players want to explore again.

The experience should support both a public game and a deeply personal world. Public access to the game must never mean public access to private messages, gifts, or personal spaces.

## 12. Build one coherent interaction framework

Before adding many interactions, create or extend a reusable interaction framework that supports:

- discoverable interaction targets and contextual prompts;
- consistent input handling for mouse, keyboard, and supported touch controls;
- proximity, line-of-sight, range, and availability checks where appropriate;
- clear states such as available, focused, interacting, completed, unavailable, and locked;
- reusable interaction animations, sound, feedback, and UI patterns;
- cancellation, interruption, and recovery without soft-locking the player;
- keyboard/controller accessibility where supported by the current project.

Do not build separate incompatible interaction flows for every building. Extend one shared framework while allowing each location to have its own personality and presentation.

**Important quality bar:** Treat interactions with the same care and number of meaningful steps as the existing café experience, where appropriate. Do not reduce complex experiences to one generic popup or a single “Collect” button.

## 13. Complete gift creation, wrapping, sending, delivery, and receiving

This is a central Evermore feature, not a minor optional menu.

Build a charming end-to-end gift experience with the following lifecycle:

1. **Discover / choose:** visit a gift shop, boutique, workshop, or relevant in-world location and browse available gift types.
2. **Select:** choose a gift with a clear preview, description, rarity/category where relevant, and recipient suitability.
3. **Personalize:** add a message, name, symbol, color, photo, drawing, audio note, or other supported personal detail. Do not expose private content publicly.
4. **Wrap:** let the sender choose wrapping paper, box/bag style, ribbon, bow, tag, card, and decorative details. Show the selected gift being wrapped/packed through a pleasant animation or staged visual sequence.
5. **Write a card:** provide a separate, attractive card-writing moment with typography and layout that fit Evermore.
6. **Choose recipient:** confirm the intended recipient using a stable identity/account reference. Prevent accidental sending to the wrong person.
7. **Preview and confirm:** show the final wrapped gift, recipient, and message before sending. This is the one point where a confirmation is appropriate because sending is consequential.
8. **Send / deliver:** give the gift a meaningful in-world delivery path—post office, mailbox, courier, doorstep, or a discoverable location—without falsely claiming delivery before it occurs.
9. **Receive:** the recipient gets a tasteful notification and can physically discover/open the gift in the appropriate in-world place.
10. **Unwrap:** create a satisfying unwrapping animation with layers of paper/ribbon and a reveal moment. Preserve the gift and message in the recipient’s collection.
11. **Keep / display:** let recipients store, display, revisit, or optionally place the gift in a personal space.

Support a range of gifts, such as:
- Secret Gift;
- Memory Gift (with an optional photo or meaningful text);
- Magical Item;
- personalized decoration or ornament;
- audio message gift;
- a treasure-hunt gift whose clues lead to a location;
- a personalized room/corner or temporary surprise scene, if supported safely;
- handmade/custom items where technically feasible.

Do not create duplicate gift inventories or parallel sending systems. Integrate with the existing inventory, items, mail, and player identity systems. Every sent/received gift should have a clear status and ownership history.

## 14. Evermore Post Office and tactile mail system

Create a recognizable **Evermore Post Office** as a physical location and as the central interface for correspondence and delivery.

- Players can enter the post office, approach the counter, inspect mail slots, interact with a clerk/NPC if implemented, and use a physical mailbox.
- Support receiving, reading, preserving, and sending letters, cards, secret notes, and gifts.
- Allow the sender to choose an appropriate letter/card style, stationery, ink/color, stamp, envelope, and optional small decoration.
- Give delivery and arrival a sense of anticipation: a letter may appear in a mailbox, on a desk, near a fireplace, or at another intentionally selected delivery point.
- Let recipients keep old letters in a personal archive/keepsake collection.
- Use clear status states such as draft, sent, in transit (only if there is a real delivery process), delivered, read, and archived. Do not fabricate “read” status if the recipient has not opened it.
- The post office must connect to the same shared mail/gift data layer—not a separate mailbox system that conflicts with gifts.

## 15. Private letters and recipient-only messages

Private correspondence is one of Evermore’s defining emotional features.

Use copy such as:

> “A little secret, just between us. Whatever you leave here is meant for Mary’s eyes only.”

A suitable call to action is:

> “Write Mary a little letter.”

Treat these as sample copy and use the actual owner/recipient name dynamically where appropriate. Do not hardcode “Mary” as the recipient for every player.

- Support private notes and longer letters between authorized players.
- Provide visibility choices where appropriate, such as public, friends-only, recipient-only, or sender-and-recipient.
- **Privacy must be enforced by the data/API authorization layer, not merely by hiding a UI element.** A player who is not authorized must not be able to retrieve private content by changing a URL, client state, identifier, or request.
- Do not expose private letter contents in public profiles, shared world chat, public logs, analytics events, map markers, or other players’ clients.
- Use secure ownership and recipient checks for reading, editing, deleting, and archiving.
- If authentication/backend support is not present, implement a clearly scoped local prototype without pretending it provides production privacy. Document exactly what backend/auth work is required before public release.

## 16. “Leave Your Mark” — persistent personal contributions

Allow friends to leave a small, meaningful contribution in an owner’s world, subject to permission settings.

Examples:
- a Christmas tree ornament;
- a lantern in the forest;
- a note in the café;
- a small drawing or framed picture;
- a bench inscription;
- a keepsake on a shelf;
- a tiny statue or garden decoration;
- a hidden gift or clue.

Requirements:
- The owner can see who left the contribution and, where appropriate, when it was left.
- Contributions persist across sessions when persistent storage exists.
- The owner controls who can contribute and whether a contribution is public, friends-only, or private.
- Prevent spam, unauthorized placement, inappropriate content, and object overload through sensible limits, moderation/reporting hooks, and owner controls.
- Contributions must use the same item/placement/persistence architecture as other world objects rather than a duplicate decoration engine.

## 17. Personal spaces and small private destinations

Expand the personal-world layer with:
- a customizable home, room, cabin, or cozy corner;
- furniture and decoration placement with sensible snapping/collision rules;
- shelves or display areas for received gifts and keepsakes;
- a private mailbox or letter desk;
- optional invited visits and guest permissions;
- future secret destinations such as a private cabin, underground library room, small island, or hidden garden.

Personal spaces must be clearly separated from the public world. Visitors should only see or interact with content they are authorized to access. Do not implement a fake “private room” that is merely hidden visually while its data remains publicly available.

## 18. Memory Tree and persistent keepsakes

Create or expand the central Evermore Memory Tree:
- players can add ornaments tied to meaningful gifts, messages, events, or memories;
- ornaments can show a small sender/date/symbol/message detail when inspected;
- the tree should visibly grow richer as contributions are added;
- memories should persist across sessions/years when the storage system supports it;
- provide privacy controls for personal or sensitive keepsakes;
- avoid cluttering the tree with endless duplicate ornaments—use grouping, collections, or display limits while preserving the underlying memories.

Keep the previously discussed **“The Christmas Museum of Us”** as a future expansion concept for an interactive memory museum of funny moments, inside jokes, shared memories, and unsaid things. Do not let it delay the core mail/gift experience or silently replace the Memory Tree.

## 19. Add a Radio Room and in-world music experience

Add a new location: **The Radio Room**.

- Make it a charming, recognizable physical location with a radio booth, equipment, warm lighting, winter atmosphere, and meaningful interactions.
- Let the player enter, approach the radio, browse available in-game tracks/stations, select music, play/pause, skip, adjust volume, and return to the world while the chosen audio behaves consistently.
- Where appropriate, allow the player to discover tracks, unlock stations, or hear special seasonal broadcasts through quests/events.
- Keep music and game sound-effect settings connected to the single audio/settings system from Part I.6. Do not create a separate competing audio settings panel.
- Make the radio room interaction feel tactile and delightful: physical controls/animation, station tuning, small feedback, and curated presentation—not just a generic list in a modal.
- Use only audio assets that the project has rights to use. Do not assume external commercial music can be embedded or streamed. If a music catalog is unavailable, use the project’s licensed/original tracks and provide an honest, extensible catalog structure.
- Keep the radio experience from breaking the global music toggle, sound effects, or scene transitions.

## 20. Expand the living world with locations and activities

Add locations only through the canonical registry from Part I.2 and only after the existing map/world consistency is repaired.

Preserve and improve established locations such as:
- The Hearth — a warm shared fireplace room and future social gathering point;
- Sugarplum Café — preserve its interaction quality and use it as a benchmark for other detailed interactions;
- Toymaker Workshop;
- Central Station;
- Frozen Lake;
- Snowy Forest;
- Santa’s Workshop;
- Santa’s Flying Sleigh.

Add and integrate new locations where appropriate, including:
- The Radio Room;
- Evermore Post Office;
- a Gift Boutique / wrapping counter;
- a cozy personal-home area or cabin district;
- additional small secrets and points of interest that make exploration rewarding.

Do not create multiple versions of the same place or duplicate existing functions under a new name. Before adding a location, search the project’s location registry, scene list, assets, and map for an existing equivalent. Extend an existing location when it already serves the purpose.

Potential activities include:
- ice skating and small winter challenges;
- sleigh rides/races where compatible with the existing movement system;
- snowball play;
- hidden-object discovery;
- seasonal crafting and gift making;
- cozy café activities;
- radio broadcasts and music discovery;
- train journeys and station quests;
- exploration trails and environmental puzzles.

Every activity should have a clear interaction, feedback, and completion state. Do not add decorative buttons that do nothing.

## 21. NPCs, quests, secrets, and replayability

Make the world feel inhabited and worth revisiting:
- give important NPCs recognizable personalities, routines, locations, and believable reactions;
- use a consistent NPC behavior architecture (finite-state machines or behavior trees, whichever best fits the existing codebase);
- add a combination of main story, side quests, character stories, hidden quests, daily/seasonal challenges, and environmental discoveries;
- make quest objectives refer to real canonical locations and interactable objects;
- provide meaningful rewards such as collectibles, decorations, outfits, recipes, keepsakes, or access to secrets;
- avoid repetitive grind, manipulative timers, and meaningless fetch tasks;
- ensure quest state persists appropriately and does not duplicate rewards after reload/re-entry;
- create secrets such as hidden passages, small caves, tucked-away rooms, secluded viewpoints, and discovery trails where compatible with map/navigation/collision systems.

Use a data-driven quest system if one already exists; extend it rather than creating a second quest engine.

## 22. Dynamic world and seasonal events

Improve the living-world feel with coherent, coordinated systems:
- time-of-day/day-night changes;
- snowfall intensities and weather variation;
- wind and ambient winter effects;
- ambient lighting and window illumination changes;
- changing town decorations during events;
- a moving train with reliable schedule/state;
- NPC routines that respond to time/weather/events where appropriate;
- seasonal or community events with visible world changes.

All these must share the same world-state and settings architecture. The existing snowfall control must be preserved and integrated—not replaced by a second snowfall system. Do not add separate buttons for each world effect.

A possible major event is **The Great Christmas Festival**, where player participation gradually changes decorations, activities, and the town atmosphere. Implement it as a coherent event system rather than a one-off visual overlay.

## 23. Public social play and future multiplayer readiness

Design the project so it can grow into a social game without pretending that multiplayer already exists.

- Support public shared spaces and future group activities in the architecture.
- Keep personal homes, private letters, private gifts, and restricted keepsakes separate from public data.
- Where online multiplayer is not currently implemented, do not simulate it with fake player avatars or fabricated “live” presence.
- Do not add unnecessary backend infrastructure just for appearances. First stabilize the single-player/core gameplay and data contracts.
- When multiplayer is introduced, use server-authoritative state for important shared actions, ownership, gifts, permissions, and persistence.
- Plan for accounts, profiles, avatar customization, friends, presence, visits, shared events, and reporting/moderation, but implement only what the current project and authorized infrastructure can genuinely support.
- The Hearth may become the primary always-open shared gathering room with live presence/chat in a later online phase. Do not add fake chat or false presence in the current prototype.

## 24. Avatar, collection, inventory, and progression

Where these systems exist, extend them. Otherwise, add them in a reusable and lightweight way:
- avatar appearance/customization;
- outfits and seasonal accessories;
- items, gifts, collectibles, recipes, and decorations;
- a clear inventory/collection interface;
- equipment or cosmetic slots if appropriate;
- rewards and progression tied to exploration, quests, crafting, and community events;
- ownership and item status that remain consistent between inventory, gifts, display spaces, and quests.

Do not create duplicate inventories, currency systems, item registries, or reward trackers. Use a single source of truth and explicit item IDs/types.

## 25. Visual direction and quality bar

Preserve the established art direction:
- Victorian Christmas;
- Alpine European village;
- classic illustrated storybook atmosphere;
- cozy winter evening;
- warm golden illumination against cool snow;
- premium handcrafted indie-adventure richness;
- cute, sweet, luxurious, cozy, and elegant—not cheap or excessively childish.

Avoid:
- generic Christmas website aesthetics;
- flat generic vector art;
- stock-image-looking environments;
- repetitive copy-paste buildings;
- generic AI-looking props and textures;
- excessive UI, giant persistent labels, or floating text that covers the world;
- visual effects that obscure interaction targets or navigation.

Use detail with restraint: each location should have a distinctive identity, silhouette, lighting, props, and reason to visit. Keep the world readable and navigable. The goal is handcrafted richness, not visual noise.

## 26. Technical architecture and integration requirements

Use the current project’s architecture as the starting point. The known intended stack is **React + TypeScript + Vite + Phaser 3**, with React managing application UI and Phaser managing game-world scenes and behavior. Confirm the actual code before assuming all pieces are present.

Preferred responsibilities, where compatible with the existing implementation:
- **Phaser:** world scenes, game camera, character movement, collisions, world interactions, environment animation, train/world simulation.
- **React:** HUD, map interface, settings, inventory, mail/gift interfaces, profile and other non-world UI.
- **Shared typed data/services:** canonical location registry, world settings/state, items/inventory, interaction contracts, quest data, mail/gift status, permissions, and persistence adapters.

Integration rules:
- Extend existing components/services before creating new ones.
- Use stable IDs and typed data contracts.
- Use one canonical location registry, one shared settings state, one item/inventory source of truth, one interaction framework, and one coherent mail/gift data model.
- Avoid circular dependencies and direct cross-layer hacks.
- Keep React and Phaser state synchronized through explicit, documented interfaces/events.
- Avoid duplicating world state in separate React and Phaser stores.
- Preserve compatibility with existing saves/data where possible. If a data migration is necessary, make it explicit and non-destructive.
- Keep dependencies lean. Do not install large packages or infrastructure without demonstrating a real need.
- Do not change engines or rewrite working systems for convenience.
- If backend/auth/storage does not exist, design clear adapters and a local implementation that can be upgraded later. Do not represent local-only data as secure cloud persistence.

## 27. Suggested implementation order

Follow this order unless the actual dependency map proves a different order is safer. Do not use the order as an excuse to omit later requirements.

**Stage A — Baseline and P0 recovery**
- inspect and record existing functionality;
- repair map/location source of truth;
- repair camera and movement;
- repair sleigh/reindeer;
- repair train and physical station;
- repair collisions, interiors, and transitions;
- redesign Map Guide and compact HUD/settings;
- polish snow globe and snow behavior.

**Stage B — Shared interaction and data foundations**
- reusable interaction framework;
- canonical world/location data;
- shared settings/audio/world state;
- item/inventory/collection integration;
- shared mail/gift data contracts and status model.

**Stage C — Personal gift and correspondence vertical slice**
- gift browsing and selection;
- personalization and wrapping;
- card/letter writing;
- recipient verification and sending;
- post office/mailbox delivery;
- recipient discovery, unwrapping, and keepsake storage.

**Stage D — Living-world locations and activities**
- Radio Room and licensed/original music selection;
- Post Office and Gift Boutique physical interactions;
- location/activity integration;
- NPCs, quests, secrets, train/station activities, dynamic weather/events.

**Stage E — Personal world and social foundations**
- personal home/room;
- keepsake display and Memory Tree;
- Leave Your Mark permissions;
- account/friend/private-space interfaces where real infrastructure permits;
- online multiplayer only when genuinely supported.

**Stage F — polish and release readiness**
- regression tests;
- privacy/security checks;
- performance and responsive layout;
- accessibility and input checks;
- content/interaction audit;
- honest release-readiness report.

A complete, polished vertical slice is more important than a large number of unfinished buttons: snow globe entry → explore town → interact with a location/NPC → complete an activity or quest → create/send or receive a gift/letter → preserve a keepsake → return to the world.

## 28. Mandatory anti-conflict / anti-duplication protocol

Apply this protocol every time you add or modify a feature:

1. Search the entire codebase for the feature, its labels, IDs, components, events, services, assets, and related state.
2. Identify the existing source of truth and all current consumers.
3. Decide whether to repair, extend, adapt, or consolidate the existing system. Do not create a competing system by default.
4. If a new component is needed, make it use the existing shared service/data contract.
5. Keep one stable ID and one authoritative state for the same entity/action. Avoid duplicate map pins, duplicate buttons, duplicate inventories, duplicate setting values, duplicate mailboxes, duplicate quest states, or duplicate event handlers.
6. Preserve all current entry points and working behaviors unless the user explicitly authorizes a change. If UI entry points need consolidation, route them to the same underlying action/state.
7. Check for duplicate subscriptions/listeners, stale event handlers, repeated scene registrations, double reward grants, duplicate item creation, and multiple timers/schedulers.
8. Verify that adding the feature does not break the original behavior or cause duplicated visual elements.
9. Record the integration decision briefly in the final report.

**Do not interpret “avoid duplicates” as permission to remove content.** Avoid duplication through reuse and integration while retaining the intended capabilities.

## 29. Testing and acceptance requirements

Test the actual behavior, not just whether code compiles. At minimum, verify the following where the current environment allows:

### P0 regression checks
- Globe is visible and contains a miniature town; shaking changes snow motion; entering the town is smooth.
- Snowfall levels remain adjustable and work through the unified settings.
- Sleigh remains functional; reindeer are visible, attached, animated, and correctly positioned.
- Every map location matches the correct real destination.
- One map click initiates destination travel without a second confirmation.
- Map Guide shows the full implemented town and has no incorrect or duplicate pins.
- Third-person movement/camera is smooth and collision-aware; first-person remains functional if present.
- Top HUD is compact; settings are consolidated; no duplicated actions or conflicting state values.
- Train motion is smooth and aligned with rails.
- Station is physically explorable; player can stand/sit/wait; arrival board is driven by actual train state.
- Every interior can be entered/exited; no exterior map bleed, broken zoom, collision gaps, or walk-through solid props.

### New feature checks
- Gift flow supports selection, customization, wrapping, card, recipient, send/delivery, receipt, unwrapping, and keeping/displaying.
- Letters can be drafted, sent, received, read, and archived with correct status.
- Private content is inaccessible to unauthorized users at the data/API boundary wherever online access exists.
- Post Office and Radio Room are real interactable locations, not only decorative scenes.
- Radio controls use the shared audio settings and do not create conflicting audio state.
- Leave Your Mark respects owner permissions and persists when storage supports it.
- Memory Tree ornaments are not duplicated and follow visibility permissions.
- New locations match the canonical map registry and are reachable through valid navigation/collision.
- Quests, rewards, inventory, and collectibles do not duplicate after reload or repeated interaction.
- No fake multiplayer, fake delivery state, fake schedules, or fake privacy promises.

### Quality checks
- Run the available type checker, linter, unit tests, build, and relevant browser/game checks.
- Check console errors, failed asset loads, unhandled promise errors, and repeated event/listener behavior.
- Test common viewport sizes and the current supported input methods.
- Check that no new large dependency or infrastructure requirement was added without necessity.
- Compare the result against the existing baseline so pre-existing failures are not misreported as new regressions.

---

# FINAL RESPONSE REQUIRED FROM YOU

When implementation work is complete, provide a factual report with these sections:

1. **P0 repairs completed** — each required repair, what changed, and how it was verified.
2. **New features implemented** — list each Part II feature as completed, partially completed, blocked, or not yet started.
3. **Preserved functionality** — explicitly identify important existing systems/features that were retained.
4. **Conflict and duplication handling** — explain which existing systems were extended/reused and confirm that no feature was silently discarded.
5. **Files and architecture changed** — key files, components, services, data models, and assets affected.
6. **Verification results** — exact commands/checks run and their actual outcomes; separate pre-existing failures from new failures.
7. **Known limitations and next steps** — be precise; do not disguise unfinished work as completion.

Do not end with a generic statement such as “Everything is done” unless every required behavior has genuinely been implemented and verified. Do not claim production-ready multiplayer, secure private messaging, or cloud persistence unless the corresponding backend and authorization are real and tested.

**Final instruction: Build on the existing Evermore project. Fix the required issues first. Then add and upgrade the requested systems through careful integration. Preserve everything that already works. Do not make unilateral deletion decisions. Do not create conflicts or duplicate systems. Do not silently skip requirements. Deliver functioning, tested improvements—not just plans or attractive mockups.**
