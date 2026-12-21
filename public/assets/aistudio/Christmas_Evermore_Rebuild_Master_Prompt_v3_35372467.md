# CHRISTMAS EVERMORE — THE 1000/1000 MASTER EXPANSION PROMPT
## Complete Cozy Christmas Life Simulation, World Transformation, Gameplay Systems & Release Challenge

**ROLE:** You are the autonomous lead game director, senior gameplay engineer, environment artist, technical artist, UX designer, animator, audio designer, QA lead and release engineer for the existing Christmas Evermore project.

**MISSION:** Transform the existing project into an extraordinarily charming, deeply detailed, polished, interactive, cozy Christmas life-simulation experience. This is a real implementation assignment. Do not return only a proposal, mockup, concept, checklist or source-only report.

The target is not “a little more decoration.” The target is a coherent, interconnected, memorable Christmas world that makes the player say **WOW** when they open it.

The user's quality expectation is deliberately extreme: take every existing feature from a basic functional implementation to a complete, carefully designed, production-quality experience. Treat “1000/1000” as an ambition for completeness and polish, not as permission to claim perfection without evidence.

---

# 0. NON-NEGOTIABLE EXECUTION RULES

1. Inspect the actual repository, current branch, project structure, assets, scene architecture, gameplay systems, backend, API routes, WebSocket protocol, build scripts and existing tests before changing anything.
2. Run the current project and inspect the real playable experience before implementation. Capture a baseline of existing behaviour and appearance.
3. Preserve the approved Victorian snow-globe identity, storybook atmosphere, existing world architecture, camera systems and working gameplay unless a change is necessary to meet this specification.
4. Do not remove, silently replace, downgrade, stub, fake or regress any working feature.
5. Do not create buttons that look functional but do nothing. Do not implement fake interactions that only change text without a real gameplay effect.
6. Do not mark a feature complete because its component exists or the project compiles. Verify its complete player-facing flow.
7. Implement interconnected systems. Inventory, currency/credits, gifts, gift codes, NPC relationships, delivery, emotes, locations and UI must share consistent state and validation.
8. Work autonomously. Do not ask for approval for every obvious implementation detail. Make thoughtful design decisions consistent with the established art direction.
9. Do not invent successful test results, screenshots, browser checks, gameplay checks or deployment status.
10. If browser automation is unavailable, use the best available real interactive browser session or clearly mark visual/gameplay QA as BLOCKED. Do not substitute code inspection for visual verification.
11. Avoid a giant rewrite. Make controlled, modular changes with small, reviewable steps and regression checks.
12. Maintain a clear implementation ledger: requirement, files changed, implementation status, test evidence, visual evidence, remaining issues.
13. Do not stop after the first successful build. Continue through all required phases and all feasible requirements.
14. Do not leave the most exciting systems as “future ideas” if they are implementable within the current project and environment.
15. If an external dependency genuinely blocks a feature, implement the complete local foundation and explain the exact remaining dependency. Do not use “external dependency” as an excuse to avoid work that can be done locally.

## 0.1 Required status vocabulary

Use these exact distinctions in the ledger and final report:

- **IMPLEMENTED:** Code and required assets exist.
- **AUTOMATED-TESTED:** Relevant automated tests actually ran and passed.
- **VISUALLY-VERIFIED:** Actual rendered experience was inspected.
- **GAMEPLAY-VERIFIED:** The complete player-facing flow was played and verified.
- **BLOCKED:** A specific dependency or environment limitation prevents verification or completion.
- **NOT STARTED:** No implementation has been made.

Never collapse these into one generic “Done.”

---

# 1. FIRST: FULL REPOSITORY AND GAME AUDIT

Before implementation:

- Map every existing location, scene, room, building, shop, station, street and interactive object.
- Inspect the actual visual quality from first-person and third-person viewpoints.
- Inspect all existing systems: movement, collision, camera, inventory, currency, shops, gift wrapping, delivery, NPCs, train, wardrobe, owner inbox, gift codes, audio and save/state handling.
- Identify incomplete loops, broken interactions, placeholder assets, inconsistent UI, clipping, collision holes, inaccessible areas, visual repetition and performance bottlenecks.
- Verify which features are genuinely functional and which are only partially implemented.
- Record baseline build/test results and capture screenshots or video where possible.
- Build a dependency map before editing interconnected systems.

Create a prioritized implementation ledger. Then execute the work, not just describe it.

---

# 2. ART DIRECTION — EVERMORE MUST FEEL LIKE A LIVING CHRISTMAS STORYBOOK

The visual identity must be unmistakable:

- Cozy Victorian Christmas village.
- Warm, gentle, magical, nostalgic storybook atmosphere.
- Elegant but cute, never cheap or childish.
- Rich environmental detail without clutter.
- Warm golden windows against snowy blue-white outdoor light.
- Soft amber lamps, candlelight and fireplace glow.
- Deep forest green, cranberry, burgundy, warm ivory, antique gold, walnut, caramel, dusty rose and snowy whites.
- Beautiful handcrafted-looking props, signs, furniture, decorations and materials.
- Cohesive proportions, lighting, colour language and visual hierarchy.

Every location must have its own personality. Do not copy-paste the same room decoration with a different sign.

For each location, improve:
- Architecture, trim, doors, windows, rooflines and structural depth.
- Furniture silhouettes, scale, placement, upholstery and materials.
- Detailed shelves, counters, displays, table settings and storage.
- Layered decorations and meaningful micro-props.
- Surface materials: wood, stone, brick, glass, metal, ceramic, paper, fabric, wool, leather, snow and velvet.
- Warm/cool lighting balance, shadows, reflections and focal points.
- Environmental storytelling and lived-in details.
- Navigation, sightlines, accessibility and collision.
- Close-up quality as well as wide views.

Add detail intentionally. No random prop spam, floating objects, repetitive clutter, texture stretching, intersecting geometry or decorative objects blocking movement.

---

# 3. COMPLETE TRANSFORMATION OF ALL EXISTING LOCATIONS

Audit and upgrade every existing location, not only the headline buildings.

## 3.1 The Hearth
Create an exceptionally inviting Victorian fireplace lounge:
- Beautiful fireplace construction, mantel, hearth stone, logs, ember glow and subtle fire animation.
- Comfortable seating, cushions, throws, rugs and side tables.
- Bookshelves, books, framed illustrations, candles, lamps and small personal objects.
- A warm drinks corner and seasonal treats where appropriate.
- Soft lighting gradients and warm focal points.
- Believable seating positions and interactions.
- Ambient fire crackle and subtle room tone.
- Small discoveries and environmental storytelling.

## 3.2 Sugarplum Café
Treat the café as a complete premium café simulation, not a counter with a menu:
- Distinctive façade, window displays, signage, entrance and warm interior.
- Detailed barista counter, espresso machine, grinders, cups, saucers, jars, pastry case, menu board, cash register and storage.
- Beautiful pastry and seasonal drink displays.
- Cozy booths, tables, chairs, tablecloths, napkins, cutlery, flowers and window seating.
- Warm pendant lights, wall sconces, candles and window glow.
- Barista workflow with clear stages, animations, timing and feedback.
- Ordering, preparation, pickup, serving and consumption must connect correctly.
- NPC customers should use the café naturally where feasible.
- Player should understand what to do at every stage without confusing UI.
- Make menu presentation beautiful and readable.
- Keep the café order state safe against repeated clicks, failed API requests and duplicate rewards.

## 3.3 Toymaker's Workshop
Make it a magical, believable working toy workshop:
- Workbenches, tools, wooden toys, toy trains, dolls, teddy bears, unfinished toys and prototypes.
- Shelves, labelled boxes, materials, ribbons, wrapping paper, scissors, tags and gift supplies.
- Warm task lighting, window snow, tiny workshop details and subtle motion.
- A clear gift-wrapping workflow with item selection, paper selection, ribbon selection, tag/message and confirmation.
- The final wrapped gift must be a real inventory item with its contents and metadata preserved.

## 3.4 Alpine Express and Station
Make the railway a complete, believable and charming transport experience:
- Attractive station building, platform, roof, signs, benches, clock, lanterns, timetable board and waiting area.
- A readable train arrival/departure schedule inside the station.
- Show next arrival, destination, service state and platform information with clear visual hierarchy.
- Add a cozy waiting room or sheltered seating where appropriate.
- Train doors, boarding, riding and disembarking must work reliably.
- Track geometry, train dimensions, turning, braking, station alignment and route must be physically plausible.
- Train must never pass through or collide with the Christmas tree, buildings, NPCs or other scenery.
- The train must not cut corners, clip through scenery or move through impossible geometry.
- The player must not walk onto unsafe track areas or become trapped by the train.
- Use collision, barriers, platform boundaries, warning cues and safe boarding zones.
- Preserve the existing four-station loop unless a better verified route is needed.

## 3.5 Other existing places
Upgrade every existing stall, street, exterior, shopfront and accessible interior to the same quality bar. Do not leave obvious unfinished or empty areas.

---

# 4. NEW LOCATION: THE EVERMORE RADIO ROOM

Create a new, fully explorable Christmas radio room/studio.

It must be a real location with a strong identity, not merely a music menu.

Visual direction:
- Cozy vintage radio studio in a Victorian Christmas village.
- Beautiful wooden radio console, turntable, speakers, record shelves, vinyl sleeves, music posters, framed artwork, warm lamps, curtains, rugs and comfortable seating.
- A window with falling snow and warm village lights outside.
- Small details: headphones, sheet music, notes, a mug, decorations and labelled storage.
- A clear focal point around the radio/turntable.
- Soft animated indicators, rotating record where appropriate and subtle sound-reactive details if technically feasible.

Gameplay:
- Player can enter, explore, approach the radio and interact.
- Provide a beautiful music selection interface.
- Include multiple distinct tracks or stations, with title, mood and playback state.
- Support play, pause, stop, next, previous and volume.
- Make the currently playing selection visible.
- Prevent overlapping audio playback.
- Music must stop or transition correctly when leaving the room or changing tracks according to the chosen audio design.
- Respect mute and volume settings.
- Use legally usable audio: original, public-domain, licensed or otherwise permitted assets. Do not include copyrighted commercial songs without rights.
- If actual tracks cannot be bundled, create a working architecture and use verified permitted placeholder/original tracks, clearly labelling them.

The overall game soundtrack should also be replaced or improved with a more distinctly Christmas-like, gentle, mellow and cozy musical identity. Avoid repetitive, harsh or overly loud music. Add seamless loops and appropriate ambient layers.

---

# 5. NEW LOCATION: CHRISTMAS DANCE ROOM

Create a cute, magical Christmas dance hall:
- Festive Victorian ballroom / village dance studio.
- Warm fairy lights, garlands, ornaments, decorated tree, wooden dance floor, soft spotlights, beautiful ceiling details and cozy corners.
- A small stage or DJ/music corner.
- A clear interaction point to start and stop dancing.
- Several dance animations for the player.
- Optional NPC participation and simple group dance moments.
- Music selection or a small curated dance playlist.
- A graceful transition into and out of dance mode.
- Ensure dance animations do not move the player through furniture or walls.
- Make it charming and joyful, not a nightclub with harsh neon lighting.

---

# 6. NEW LOCATION IDEAS — IMPLEMENT THE BEST FITTING ONES

Add new locations that enrich the world and connect to existing systems. At minimum, evaluate and implement the following where feasible:

## 6.1 Evermore Post Office
A beautiful Christmas post office:
- Letter counter, pigeonholes, parcels, stamps, mail sacks, scales, sorting tables and festive decorations.
- Player can compose or select a letter, choose a recipient, add a message and send it.
- Clear delivery status: draft, sent, delivered or failed.
- NPCs can have contextual responses where supported.
- Tie into the gift/letter delivery system.

## 6.2 Wishing Corner / Wishing Machine
A charming wishing station or wishing well:
- Beautiful decorated machine, glowing display, snowflake motifs, brass details and gentle sound effects.
- Player spends the correct amount of in-game credits to receive a random wish, fortune, collectible note or small surprise.
- Show price before confirmation.
- Show result clearly.
- Server-side validation must prevent negative balances, replay, duplicate claims and double spending.
- Use a transparent reward table and fair random selection.
- No misleading real-money language.

## 6.3 Snowman-Making Garden
A designated snowy area for building a snowman:
- Snow piles and a clear build area.
- Player gathers or selects snowballs and builds the body in stages.
- Choose eyes, nose, mouth and arms where feasible.
- Place a scarf around the snowman's neck.
- Place a hat on its head.
- Offer multiple cute scarf and hat styles/colours.
- Show the snowman changing visually as parts are added.
- Allow the player to admire, photograph or revisit the finished snowman.
- Save the finished snowman state for the session or persistent profile as appropriate.
- Ensure the player cannot place parts in impossible positions or through the ground.
- Add charming completion feedback and optional NPC reactions.

## 6.4 Christmas Market
A cozy market street with distinct stalls:
- Gift kiosk, decorations, seasonal treats, keepsakes and clothing/accessory stall.
- Clear prices, inventory, purchase confirmation and transaction feedback.
- Beautiful stall signage and display composition.
- Avoid duplicating the existing shop's purpose without a clear gameplay reason.

## 6.5 Optional additional fitting locations
Use professional judgment to add one or more of:
- A tiny Christmas bookshop/library with reading nook.
- A hot chocolate cabin.
- A snow-globe maker's studio.
- A small skating pond, only if safe movement and collision can be implemented well.
- A New Year celebration square with countdown/celebration ambience.
- A cozy photo studio / postcard booth for player memories.

Do not add locations as empty shells. Every new location must have a purpose, visual identity, interactions, navigation, audio and a complete player loop.

---

# 7. COMPLETE GIFT SHOP AND GIFT EXPERIENCE

The gift system must be a polished multi-stage experience.

## 7.1 Gift selection
- Player opens the gift shop and sees a beautiful, well-organized catalogue.
- Present at least three gift sizes: small, medium and large.
- Each size has a clearly displayed credit price.
- Each category has distinct packaging proportions and visual presentation.
- Show a preview, price, possible contents or reward category, and confirmation step.
- Do not charge before the player confirms.
- Show insufficient-credit feedback clearly.
- Prevent double purchases from repeated clicks or network retries.

## 7.2 Random gift purchase
- Player spends credits and receives a random gift according to the selected size.
- Define a balanced, transparent reward pool and rarity system.
- Show a delightful reveal animation.
- Ensure the actual reward is added to inventory.
- Never display a reward that was not actually granted.
- Handle failed requests with correct refunds or atomic transaction logic.
- Prevent duplicate redemption and replay exploits.
- Make reward odds and rules discoverable where appropriate.

## 7.3 Gift wrapping
Give the player a complete wrapping sequence:
1. Select the gift/item.
2. Choose wrapping paper.
3. Choose ribbon style and colour.
4. Choose a bow or decoration.
5. Choose a gift tag.
6. Enter or select a message.
7. Preview the wrapped gift.
8. Confirm wrapping.
9. Show the final wrapped gift in the inventory.

The wrapping process should be visual and tactile:
- Show the package changing as the player makes selections.
- Use appropriate wrapping animations and sounds.
- Keep all choices readable and easy to change before confirmation.
- The final package must preserve the underlying item/reward identity.
- Support gift sizes and wrapping options without clipping or mismatched proportions.

## 7.4 Give gifts to NPCs
- Player can select a wrapped or eligible gift from inventory.
- Approach an NPC and choose Give Gift.
- Validate range, NPC eligibility and item ownership.
- Play a believable handover animation or staged interaction.
- Remove the gift from inventory only after successful handover.
- NPC reacts according to gift type, personality and context.
- Show a warm response, thank-you animation, dialogue or relationship feedback.
- Avoid claiming a relationship change unless it is actually stored.
- NPCs should not accept the same one-time gift repeatedly unless the design explicitly allows it.

## 7.5 Gift inventory
Create a clear inventory for:
- Unwrapped gifts.
- Wrapped gifts.
- Gift tags/messages.
- Collected keepsakes.
- Snowman accessories or other collectibles where relevant.

Show item names, icons, descriptions, quantities and relevant actions. Ensure inventory state remains consistent across UI, gameplay and backend.

---

# 8. PERSONAL GIFT CODES AND THE CHRISTMAS TREE GIFT SECTION

Implement a beautiful, reliable personal gift-code experience.

Concept:
- Each eligible player/recipient has a designated gift spot or section under the central Christmas tree.
- The owner/admin can generate or assign a gift code outside the game.
- The recipient enters their code at the tree's gift station or their designated gift slot.
- The system validates the code and reveals the correct gift.
- Gift can then be opened and its contents added to inventory.

Requirements:
- A beautiful central tree with individual gift displays/slots or clearly identifiable recipient sections.
- A code-entry interaction with elegant UI.
- Clear invalid, expired, already-used, unavailable and successful states.
- Codes must be securely validated server-side.
- Codes must be single-use where intended.
- Never expose secret codes or private recipient information to other players.
- Prevent guessing, replay, duplicate redemption, race conditions and client-side reward spoofing.
- Make redemption atomic: a code cannot be consumed twice.
- Show a satisfying reveal sequence, then add the actual reward to the recipient's inventory.
- Keep an auditable redemption record.
- If current storage is in-memory, clearly document that codes reset on server restart and implement persistent storage if the project's environment supports it. Do not falsely claim cross-session persistence without verifying it.
- Preserve existing owner inbox/code features and extend them safely rather than replacing them.

The tree must look magical and special: layered ornaments, warm lights, presents, garlands, tree skirt, decorative details, gentle particle/snow effects and a beautiful gift-reveal focal point.

---

# 9. PLAYER EMOTES, SOCIAL MOVES AND CHARACTER EXPRESSIVENESS

The player character must feel expressive, cute and social.

Create an emote wheel or compact, readable emote menu inspired by the convenience of social emote systems in games such as PUBG, but with an original Evermore visual identity. Do not copy proprietary animations or assets.

Include at least:
- Wave hello.
- Friendly handshake.
- Cute excited jump.
- Thank-you gesture.
- Happy clap.
- Cheer / celebrate.
- Small bow.
- Heart gesture.
- Friendly hug, where the other character consents or the interaction is contextually appropriate.
- Merry Christmas greeting.
- Happy New Year greeting.
- Dance.
- Sit / relax where appropriate.

Requirements:
- Each emote has a distinct animation, clear icon/name and suitable sound or visual feedback where appropriate.
- Emotes must start and end cleanly.
- Avoid animation snapping, foot sliding, body distortion and clipping.
- Emote wheel must be accessible, responsive and not obstruct the view.
- The player must not be able to exploit emotes to bypass movement/collision or gameplay restrictions.
- For NPC hugs and handshakes, use appropriate proximity and contextual interaction. Do not force NPCs into impossible poses.
- Add contextual NPC responses: wave back, clap, smile, greet, accept a handshake or respond warmly to a hug when suitable.
- If full body animation assets are unavailable, build the best coherent animation using the existing rig and explain any limitation honestly.

---

# 10. CHARACTER CUSTOMIZATION — FIX THE HAIR BUG AND ADD A MALE CHARACTER

There is a known bug: changing the character's hairstyle currently changes the face/skin colour instead of correctly changing the hair.

Fix this at the data-binding and rendering level.

Requirements:
- Hair selection must modify ONLY the hair model/mesh/material/asset.
- Skin tone selection must modify ONLY skin-related materials.
- Face details must remain independent.
- Hair colour must be separate from hairstyle where supported.
- Verify that changing hairstyles does not alter face colour, skin tone, eyes, eyebrows or clothing.
- Verify selection persists when closing and reopening the wardrobe and when changing camera view.

Add a selectable male character option:
- A clearly presented character selection screen or wardrobe category.
- Distinct male character model/rig or properly designed male character variant.
- Appropriate hairstyle options, facial appearance, body proportions and outfit compatibility.
- Preserve the existing female character and all its customization options.
- Both character choices must support the same movement, emotes, interactions, camera systems and wardrobe logic.
- Do not implement the male option as a simple texture swap if the model architecture supports a proper character variant.
- Ensure animation retargeting and clothing fit are verified.
- Character switching must not reset unrelated inventory, credits or progress.

---

# 11. SNOW GLOBE TITLE / PRE-GAME INTERACTION

Before the player enters the world, the snow globe itself must be interactive.

Create an inviting start screen where:
- The complete snow globe is visible and beautifully presented.
- The player can click, drag or otherwise interact with it to gently shake it.
- The globe moves and rotates naturally with appropriate limits and damping.
- Snow particles inside the globe swirl, lift, drift and settle in response.
- The village inside remains visually coherent and does not detach or distort.
- The snow motion should feel magical and physically plausible.
- Add subtle glass highlights/reflections and a beautiful base.
- Add a gentle sound effect for shaking, snow movement and settling.
- The player can shake it repeatedly without breaking the animation or causing runaway motion.
- Start/Continue controls remain accessible and readable.
- The intro interaction must not trap the player or delay access to the game.

Do not fake the effect with a static image or a single opacity overlay. Use actual animated scene elements where possible.

---

# 12. CITY NAVIGATION, SIGNS AND WAYFINDING

Make the town easy and delightful to navigate.

## Street direction signs
Add cute, readable directional signs at suitable intersections:
- Show which direction leads to which existing location.
- Use consistent typography, icons and decorative shapes.
- Make text readable at actual player camera distance.
- Ensure arrows point to the correct paths.
- Avoid placing signs where they obstruct the player or scenery.
- Use clear destination names and consistent naming across UI and world.

## Building signs
Upgrade signs above and beside locations:
- Distinctive, charming, location-specific designs.
- Beautiful materials, lettering, trim, small ornaments and lighting.
- Consistent visual quality across the village.
- Text must remain legible and correctly spelled.
- Do not use generic floating labels as a substitute for physical signage.

Add subtle map/guide support if useful, but physical wayfinding should still work.

---

# 13. TRAIN STATION: WAITING EXPERIENCE AND TIMETABLE

The station needs a complete passenger experience:
- Attractive benches and sheltered seating.
- Warm lanterns and interior lighting.
- Timetable display inside the station and/or on the platform.
- Clearly show next train arrival, destination, departure/arrival information and service state.
- If times are simulated, label them as in-game schedule times and keep them consistent with actual train movement.
- Add gentle station ambience, clock ticks, distant train sounds and arrival cues.
- Give the player a safe waiting area.
- Make boarding and disembarking intuitive.
- Prevent train/tree/building intersections and all impossible train movement.
- Validate the route using actual geometry and collision, not only visual inspection.

---

# 14. WORLD PHYSICS, COLLISION AND MOVEMENT — NO GHOST PLAYER

The player must inhabit a coherent physical world.

Fix all cases where the player can:
- Walk through solid walls.
- Walk through closed doors.
- Pass through buildings or furniture that should block movement.
- Walk onto railway tracks where access should be restricted.
- Walk through the train or other solid moving objects.
- Fall through the floor.
- Become stuck in corners, doors or furniture.
- Reach indoor interactables through solid exterior walls.
- Trigger interactions from unreasonable distances.
- Board a train while doors are closed or while it is moving, unless explicitly designed and safely validated.

Requirements:
- Correct collision geometry for walls, floors, doors, furniture, barriers and relevant props.
- Door collision must update correctly when doors open and close.
- Safe player boundaries near railway tracks.
- Appropriate interaction distance and line-of-sight checks.
- Consistent collision layers and masks.
- No invisible walls in normal walkable paths.
- No collision with purely decorative non-solid objects unless intentional.
- Smooth movement and camera behaviour.
- Test every building entrance, interior boundary, station edge, track area and major furniture arrangement.
- Verify both FPP and TPP.
- Avoid solving problems by enclosing the player in invisible boxes or blocking entire areas.

---

# 15. NEW YEAR AND CHRISTMAS SOCIAL MOMENTS

Create small memorable moments:
- NPCs can be greeted with Merry Christmas and Happy New Year.
- NPCs can respond with contextually appropriate seasonal greetings.
- A New Year celebration area can have festive lights, gentle fireworks or confetti where appropriate, countdown ambience and group cheering.
- Add a few warm social interactions and photo-worthy moments.
- Do not make fireworks excessively loud or visually overwhelming.
- Ensure seasonal events do not break normal gameplay or run indefinitely in a performance-heavy loop.

---

# 16. AUDIO DESIGN — A GENTLE, MAGICAL CHRISTMAS SOUND WORLD

Review all existing audio.

Create a coherent soundscape:
- Main menu music: gentle, mellow, distinctly Christmas-like.
- Outdoor village ambience: soft wind, snow, distant town activity and subtle bells.
- Café: warm room tone, cups, espresso machine, gentle conversation ambience.
- Workshop: soft crafting sounds, paper, ribbon, tools and wooden objects.
- Hearth: fire crackle, subtle room ambience.
- Radio room: controllable music playback.
- Dance room: suitable dance music.
- Train station: clock, distant train, bell and platform ambience.
- Snowman building: snow compression and accessory placement sounds.
- Gift opening: paper, ribbon, reveal and reward sounds.
- Emotes: restrained, cute, non-annoying feedback.

Rules:
- Use original, public-domain, licensed or otherwise permitted audio only.
- Avoid copyrighted commercial recordings without permission.
- Add volume controls and mute.
- Prevent overlapping duplicate audio.
- Use sensible spatial audio/attenuation where supported.
- Ensure transitions and loops are smooth.
- Avoid sudden volume spikes and repetitive sounds.

---

# 17. UI/UX — CUTE, ELEGANT, CONSISTENT AND EASY

Every interface must feel part of the same Evermore world.

Design:
- Consistent typography and icon language.
- Warm parchment/ivory surfaces, restrained gold accents, deep green/cranberry details.
- Clear hierarchy and generous spacing.
- Beautiful buttons, hover/focus/pressed/disabled states.
- Smooth but restrained transitions.
- Clear feedback for success, errors, loading and insufficient credits.
- Keyboard/controller accessibility where supported.
- Readable text and strong contrast.
- Responsive layout for supported screen sizes.
- No tiny unreadable labels or oversized modal panels.
- No UI overlap with important gameplay.
- No fake controls.

Important flows — shop, gift wrapping, code redemption, radio, timetable, emote wheel, wardrobe and inventory — must be intuitive and complete.

---

# 18. CONNECTED GAME ECONOMY AND STATE INTEGRITY

Credits, purchases, rewards, inventory and codes must use a consistent source of truth.

Requirements:
- Validate all credit changes on the authoritative side.
- Never trust client-provided prices, rewards or balances.
- Use atomic transactions for spending and reward grants where backend architecture supports it.
- Prevent double-spend, replay, duplicate requests and race conditions.
- Make purchase and refund behaviour explicit.
- Do not charge if a purchase fails.
- Do not grant rewards twice.
- Ensure the UI reflects the actual resulting state.
- Define clear item ownership and gift lifecycle.
- Keep private gift codes private.
- Provide meaningful error messages without exposing secrets.
- If persistence is not available, document session-only behaviour accurately and implement the best safe local architecture.

---

# 19. PLAYER JOURNEY — TEST THE COMPLETE EXPERIENCE

Test a complete journey, not isolated buttons:

1. Open the game and inspect the snow globe.
2. Shake the globe and watch the snow react.
3. Start the game.
4. Choose a character.
5. Customize hairstyle and verify skin/face colours remain unchanged.
6. Enter the town and follow directional signs.
7. Visit the café and complete an order.
8. Visit the workshop and wrap a gift.
9. Purchase a small, medium or large random gift using credits.
10. Verify the actual reward appears in inventory.
11. Give an eligible gift to an NPC and verify the reaction and inventory update.
12. Visit the central Christmas tree and redeem a valid personal gift code.
13. Attempt invalid and already-used codes and verify safe failure.
14. Visit the radio room and play, pause and change tracks.
15. Visit the dance room and use dance animations.
16. Use wave, handshake, excited jump, thank-you and hug interactions.
17. Build a snowman, add a scarf and hat, and verify placement.
18. Visit the station, inspect the timetable and wait safely.
19. Board, ride and disembark from the train.
20. Verify the train does not intersect the tree, scenery or buildings.
21. Verify player collision at walls, doors, furniture and tracks.
22. Visit the other locations and verify their complete interactions.
23. Restart or reload and verify the persistence behaviour that the project actually promises.

For each step, record expected behaviour, actual result and evidence.

---

# 20. PERFORMANCE, ACCESSIBILITY AND TECHNICAL QUALITY

- Maintain stable frame rate on the project's supported target devices.
- Use instancing, batching, LOD, texture sizing and asset reuse where appropriate.
- Avoid excessive dynamic lights, particles, expensive transparent layers and unnecessary geometry.
- Ensure particle effects are bounded and cleaned up.
- Dispose of resources and event listeners correctly.
- Prevent audio leaks, timers that survive disposal and duplicate WebSocket listeners.
- Maintain TypeScript correctness and modular architecture.
- Preserve safe server validation.
- Test keyboard/mouse interactions and any supported controller/touch input.
- Ensure UI remains readable and usable.
- Avoid performance improvements that visibly degrade the art direction without justification.

---

# 21. IMPLEMENTATION ORDER — DO NOT SKIP PHASES

Execute in this order, while making sensible parallel improvements only when dependencies are clear:

**Phase A — Audit and baseline**
Repository, architecture, feature inventory, screenshots, tests, collision and state map.

**Phase B — Fix critical foundations**
Character customization binding bug, collision, train route safety, state consistency, inventory/economy foundations.

**Phase C — Existing world art transformation**
Upgrade every existing location, signage, station and exterior.

**Phase D — Gift ecosystem**
Gift shop, three sizes, random rewards, wrapping, inventory, NPC gifting, tree gift slots and personal codes.

**Phase E — Social character systems**
Male character, wardrobe correctness, emote wheel, animations, hugs, greetings and NPC reactions.

**Phase F — New locations**
Radio room, dance room, post office, wishing machine and snowman garden; then other high-value locations that fit.

**Phase G — Snow globe and audio**
Interactive globe, snow physics/particles, mellow Christmas soundtrack and contextual audio.

**Phase H — Integration and complete player journey**
Verify connected state and full gameplay loops.

**Phase I — Visual QA, regression QA and release candidate**
Actual browser inspection, screenshots, interaction testing, automated tests, bug fixing and final playable build.

Do not stop at a phase boundary if the next phase is feasible. Do not silently defer major requirements.

---

# 22. ACCEPTANCE GATES — NO SELF-APPROVED COMPLETION

A feature is complete only when its relevant gates pass.

### Gate 1: Functional
The complete interaction works, including success, cancellation, invalid input, failure and edge cases.

### Gate 2: Visual
Actual rendered output has been inspected at real player camera angles. No obvious clipping, placeholders, broken layout or unfinished presentation.

### Gate 3: Integration
The feature connects correctly to inventory, credits, NPCs, backend, navigation, audio and other dependent systems as applicable.

### Gate 4: Regression
Existing gameplay remains functional. Relevant tests pass after the change.

### Gate 5: Player experience
A real player can understand and complete the flow without confusing or misleading feedback.

For each requirement, report evidence. If one gate is not verified, do not label the requirement fully complete.

---

# 23. FINAL DELIVERY REQUIREMENTS

Deliver actual repository changes and, whenever supported, a playable build that the user can open and test.

The final report must include:

1. Every existing location upgraded and what changed.
2. Every new location created and its complete interaction loop.
3. Gift shop, wrapping, NPC gifting and gift-code implementation details.
4. Character customization fix and male character status.
5. Emotes and animation status.
6. Snow globe interaction status.
7. Audio and music status, including asset licensing/rights basis.
8. Train route, timetable and collision verification.
9. Player collision and movement verification.
10. Inventory, credits and persistence behaviour.
11. Actual build and test commands with real results.
12. Browser screenshots or other visual evidence.
13. Complete gameplay walkthrough results.
14. Known bugs, blockers and unfinished requirements.
15. Exact playable build or deployment link, if successfully produced and verified.

Do not claim a playable build exists unless it has actually been built and opened/tested. Do not claim deployment unless the deployed URL has been opened and verified.

If the environment cannot perform a required test, identify the precise limitation and the exact remaining manual test.

---

# 24. CREATIVE DIRECTION — GO BEYOND THE CHECKLIST

Use your own creative judgment to add delightful, coherent details and small gameplay moments.

Possible ideas:
- A little hot chocolate stand with steam rising from cups.
- A postcard/photo booth where players create a festive keepsake.
- A tiny bookshop with a fireplace reading nook.
- A snow-globe maker's workshop.
- A decorated village notice board with daily events.
- A collection shelf for earned keepsakes.
- A gentle bell tower or clock that gives the town a sense of time.
- A New Year celebration square.
- Tiny hidden seasonal surprises and collectible ornaments.
- NPCs who notice the player's outfit, gifts or greetings.
- A warm photo moment beside the tree, train or fireplace.
- Small environmental animations: chimney smoke, window glow, gently swaying garlands, fluttering paper, turning signs, falling snow and subtle lantern movement.

Only implement additions that fit the world, have a real purpose and can be completed to a high standard. Do not add filler.

---

# 25. THE FINAL STANDARD

Christmas Evermore should feel like stepping inside a beautiful, living Christmas storybook.

It should be:
- Deeply cozy.
- Exceptionally detailed.
- Visually cohesive.
- Charming and welcoming.
- Full of meaningful activities.
- Social and expressive.
- Easy to understand.
- Technically reliable.
- Rich in small discoveries.
- Memorable enough that players want to return.

Every gift should feel special.
Every location should feel loved.
Every interaction should have satisfying feedback.
Every character should feel expressive.
Every street should feel like part of a real village.
Every system should connect to the others.

**Do not deliver a checklist of promises. Deliver the implemented experience.**

**Do not stop at “it works.” Make it delightful.**

**Do not call it 1000/1000 unless the evidence supports the claim.**

Take the time required to do this properly. Prioritize completeness, cohesion, beauty, reliability and a genuinely magical player experience.

---

# 26. CRITICAL VISUAL AND ANIMATION REFINEMENTS — MANDATORY, NOT OPTIONAL POLISH

The following requirements are explicit user priorities. They must be tracked as separate acceptance items and must not be silently omitted.

## 26.1 Redesign the physical handheld town map

The current map held by the character looks unattractive. Rebuild it as a premium, charming Evermore object — not a generic flat UI rectangle.

### Visual design
- Use warm cream/parchment paper, subtle paper grain, softly aged edges, a tasteful decorative border, delicate corner flourishes and elegant readable typography.
- Title it **Evermore Village Guide** or another fitting in-world title.
- Add a restrained compass rose, a miniature legend and small Christmas motifs.
- Illustrate the actual village in a coherent hand-drawn/storybook cartographic style.
- Include correctly positioned landmarks: central Christmas tree, Central Station, Sugarplum Café, Toymaker's Workshop, The Hearth, Radio Room, Dance Room, Post Office, market and every other implemented destination.
- Use a consistent set of small icons for shops, services, transport and points of interest.
- Add the player's current position and orientation marker.
- If route guidance is supported, show a tasteful route line and destination label.
- The map layout must correspond to the real game world. Never place a landmark on the wrong side of town.
- Ensure labels remain readable from the real in-game viewing distance. Do not use tiny decorative text that becomes noise.
- Use a coherent palette: warm ivory, muted evergreen, cranberry, antique gold, cocoa brown and restrained winter blue.

### Physical handheld presentation
- The character must visibly hold the map in a believable pose.
- Give the map thickness, edge geometry, appropriate paper/card material and subtle light response.
- Fingers must grip the map naturally and must not pass through it.
- Add a natural raise/open animation when summoned and a lower/fold/put-away animation when closed.
- It should occupy a comfortable portion of the view without covering the entire screen or making navigation impossible.
- Closing must reliably return control to gameplay.
- In FPP, show the character's hands and forearms holding the physical map. In TPP, show the character actually raising and holding it.
- A detailed map overlay may exist, but it must visually match and stay synchronized with the physical map; it must not replace the handheld prop.

### Interaction and verification
- Provide clear open, close, zoom and destination-selection controls where appropriate.
- Keep map orientation understandable and update the player marker as the player moves.
- Do not leave a floating map model in front of the camera after closing.
- Test in FPP and TPP, indoors and outdoors, and while standing/moving where supported.

**Acceptance test:** Open the map in both camera modes. The player visibly holds an attractive, correctly oriented, readable physical map; markers match the town; closing smoothly returns control without visual artifacts.

## 26.2 Snow globe: ONLY THE GLOBE MOVES — THE TABLE MUST REMAIN COMPLETELY STILL

This is a strict transform-hierarchy requirement.

When the player shakes or drags the globe on the title screen:
- The globe assembly is the only externally visible object that moves.
- The table must remain perfectly stationary.
- The room/background, floor, table legs, table surface, nearby props, camera framing and surrounding scene must not wobble, rotate, bounce, scale or translate.
- Do not shake the camera as a substitute for moving the globe.
- Do not animate a shared parent transform containing the table or the whole scene.
- Separate the globe transform hierarchy from the table hierarchy.
- Give the globe its own pivot/root and animation/physics controller.
- Apply input forces only to the globe controller.
- Keep the globe grounded on the table; it must not float, slide off, sink into the table or lose contact with its support.
- Apply restrained tilt/rotation and small controlled movement with damping and sensible limits.
- Snow particles inside react with a delayed swirling/settling effect, giving the impression of particles moving inside a shaken glass sphere.
- The miniature village remains contained and attached to the globe interior; it must not drift independently, detach or clip through the glass.
- Snow particles may move relative to the interior and gently settle.
- Glass highlights/reflections remain visually coherent during motion.
- Add a subtle shake/settling sound, but do not make the table physically bounce.
- Repeated shaking must not accumulate transform drift or misalign the globe.

**Implementation guidance:** Keep the table and room under a static scene root. Give the globe its own pivot and controller. Use an independent inertial response for interior snow particles. Never apply the shake input to a parent node containing the table, camera or world.

**Acceptance test:** Inspect or record the full title-screen scene while shaking the globe repeatedly. The globe moves, snow swirls and settles, and the table, room, camera framing and every object outside the globe remain still.

## 26.3 All character reactions must be REAL BODY ANIMATIONS in BOTH FPP and TPP

A menu icon, floating emoji, text message, sound effect or camera shake alone does not count as performing an emote. The actual character must perform the action through visible animation.

### Third-person animation requirements
- **Wave:** shoulder, elbow, wrist and hand visibly move in a friendly wave.
- **Excited jump:** full body crouches, pushes off, leaves the ground, reaches a happy pose and lands with believable recovery.
- **Thank you:** visible hand-to-chest gesture, small bow or another clearly readable body gesture.
- **Handshake:** both characters reach, make hand contact, perform a short handshake and release.
- **Hug:** both characters approach, align, make contact and complete a warm embrace before separating.
- **Cheer/clap:** visible arm and hand animation with correct timing.
- **Heart gesture:** hands/arms visibly form the intended gesture.
- **Dance:** visible full-body movement with rhythm and smooth entry/exit transitions.
- **Merry Christmas / Happy New Year:** a recognizable greeting pose or gesture.
- **Sit/relax:** actual transition into a seated pose at a valid seat, not merely a UI state.

### First-person requirements — especially important
The first-person camera must not make emotes invisible. Create first-person animation counterparts.
- **Wave:** hand/forearm enters the first-person view and visibly waves.
- **Thank you:** show the hand moving to the chest area or another clearly readable gesture.
- **Handshake:** show the player's hand/arm extending toward the NPC and visibly making contact, synchronized with the NPC response.
- **Hug:** show both arms extending around the NPC in first-person framing; the NPC's body/arms respond so the embrace is legible.
- **Excited jump:** the character actually jumps in the game world; show appropriate hand/arm movement, jump timing, landing and camera/body response. Do not fake it using only camera bob.
- **Cheer/clap:** hands visibly meet and separate in front of the camera.
- **Heart gesture:** both hands/arms visibly form the gesture if the rig supports it.
- **Dance:** include a real first-person representation of body/hand movement and rhythmic camera/body response; do not randomly spin the camera.
- **Sitting:** first-person camera height and visible body/arm pose change appropriately and align with the selected seat.

### Shared animation quality
- Use the character's real skeletal rig and animation system, with blends and transitions rather than abrupt pose swaps.
- Avoid snapping, teleporting, foot sliding, limb twisting, hand penetration and body deformation.
- Root motion must not bypass collision or move the character through scenery.
- Prevent incompatible emotes from running simultaneously.
- Define cancellation rules when the player moves, interacts, opens a menu or enters a vehicle.
- Add sensible input handling/cooldowns to prevent animation spam.
- Emotes must not interfere with door use, item handling, gift wrapping, train boarding or other gameplay.
- Add appropriate NPC reactions where possible.
- If the project lacks a full first-person body rig, implement a consistent first-person arms/body presentation and state the limitation honestly; do not claim full-body FPP animation without it.

### Required emote test matrix
Test at minimum wave, excited jump, thank-you, handshake, hug, clap/cheer and dance in both FPP and TPP. Capture evidence for each camera mode.

**Acceptance test:** A player in either camera mode can unmistakably tell that the character physically performed the selected action. A sound, icon, emoji or camera effect alone is an automatic failure.

---

# 27. THE GIFT SHOP MUST BE A FULL PHYSICAL SERVICE COUNTER SEQUENCE — LIKE THE CAFÉ

Gift buying and wrapping must follow the same quality philosophy as the Sugarplum Café's multi-stage workflow. It must not be a static menu that instantly adds a gift to inventory. The player should feel they are standing in a beautiful shop being served by a shopkeeper.

## 27.1 Shop layout and presentation
- A beautiful service counter with a customer-facing side and a working shopkeeper area behind it.
- Shelves and display tables with small, medium and large gift boxes.
- Visible wrapping paper rolls/swatches, ribbon spools, bows, tags, stamps, ornaments and small add-ons.
- A tidy work surface where the shopkeeper wraps gifts.
- Storage shelves behind the shopkeeper.
- Warm pendant lights, counter lamps, garlands, little bells, a credit terminal/register and handwritten price labels.
- Attractive signage and a window display.
- Selected gift must visually correspond to its actual selected size and type.

## 27.2 Selection menu — then close it
The player approaches and interacts with the shopkeeper/counter. A beautiful selection menu opens with:
- Small, medium and large gifts.
- Exact credit price for each size.
- Distinct previews showing each size's scale.
- Contents/reward category and rarity information where applicable.
- Wrapping paper choices.
- Ribbon, bow and tag options.
- Optional message/card choices.
- A clear final summary and confirmation.

**Mandatory flow:**
1. Player chooses gift and wrapping preferences.
2. Player reviews the summary and confirms.
3. Order is submitted and validated.
4. Selection menu closes completely.
5. Normal gameplay view returns to the counter.
6. Only then does the physical shopkeeper workflow begin.

Do not leave the menu covering the seller's animations. Do not animate the seller behind a full-screen menu. Do not instantly place a completed gift into inventory at confirmation.

## 27.3 Shopkeeper physically selects the exact gift
After confirmation:
- Shopkeeper acknowledges the order.
- Shopkeeper turns/reaches toward the correct display or storage location.
- Shopkeeper picks up the exact selected gift box from the counter or shelf.
- Small, medium and large boxes must visibly differ in scale and shape.
- Shopkeeper carries the box to the wrapping surface.
- The box must not teleport into the hand or pass through the counter.
- Hand placement and object attachment look natural.
- Box remains aligned with the hands while carried.
- Shopkeeper places it on the work surface with a satisfying contact motion.

If the contents are randomized, determine and secure the actual reward at the correct authoritative point before reveal, while retaining the physical service sequence for the player.

## 27.4 Physical wrapping sequence
The player must see the shopkeeper wrap the selected gift according to the player's choices. Use staged animations and object-state transitions:
1. Position box on the work surface.
2. Retrieve the chosen wrapping paper.
3. Unroll or unfold it.
4. Place paper beneath/around the box.
5. Fold the sides neatly.
6. Fold the ends and secure them.
7. Apply tape/sticker where appropriate.
8. Retrieve the chosen ribbon.
9. Wrap the ribbon around the box.
10. Cross/tie the ribbon.
11. Attach the selected bow if chosen.
12. Select and attach the requested gift tag.
13. Add the selected message/card or write the message if supported.
14. Inspect/adjust the final package.
15. Turn the package so the player can see the finished result.

It is acceptable to simplify physically simulated folding if the result is convincing, but do not reduce the entire sequence to a single instant material swap.

### Wrapping choices must be respected
- Correct selected paper pattern and colour.
- Correct ribbon colour and style.
- Correct bow choice.
- Correct tag style.
- Correct message text, spelling and recipient.
- Correct box size and proportions.
- No mismatch between menu preview and final in-world gift.

## 27.5 Physical handover
- Shopkeeper lifts the completed gift from the work surface.
- Shopkeeper turns toward the player.
- Shopkeeper extends the gift.
- Player performs a receiving/take-item hand animation where supported.
- Gift transfers into inventory only when handover succeeds.
- Wrapped package is briefly visible in the player's hand or through a suitable pickup animation.
- Shopkeeper gives a friendly line/gesture.
- Player receives clear feedback and the order completes.
- Receipt/order summary may appear after the physical sequence, not instead of it.

## 27.6 Transactions and failure handling
- Validate price, credits, inventory capacity, choices and stock before consuming credits.
- Prevent double confirmation and duplicate orders.
- Do not charge twice on repeated clicks/network retries.
- If server rejects the order, show a clear error and do not animate successful handover.
- If the animation is interrupted, safely resolve order state; never lose a paid reward.
- Make cancellation rules clear before confirmation.
- Keep granted item and wrapping metadata consistent with the visible gift.
- Inventory updates only once and only after authoritative success.
- Test low balance, unavailable item, full inventory if applicable, network error, repeated click, cancellation and success.

## 27.7 Gift shop sound and personality
Use restrained paper rustle, tape/sticker, ribbon slide, bow placement, tag/card placement, package-on-counter and warm handover sounds. Avoid loud arcade reward sounds.

**Acceptance test:** Choose a specific gift size, paper, ribbon, bow and tag. Confirm. The menu closes. The seller physically takes the corresponding box, wraps it using the chosen options, adds the selected message/tag and hands it to the player. The matching wrapped item appears exactly once in inventory. Capture the full sequence as video or screenshots.

---

# 28. THE CENTRAL STATION MUST BECOME A MAJOR DESTINATION, NOT JUST A PLATFORM

The **Central Station** should be one of Evermore's most memorable architectural landmarks — a destination where players want to wait, explore, meet NPCs and watch trains.

## 28.1 Architecture and exterior
- Distinctive and large enough to read as the town's main station.
- Victorian/Alpine combination: timber framing, stone base, detailed roof, decorative gables, warm windows, snow-covered eaves and carefully placed garlands.
- Recognizable station clock and elegant station-name signage.
- Exterior lanterns, ironwork, platform canopy, snow piles, steps, railings and luggage details.
- Distinct entrance and exit paths.
- Clear separation between pedestrian plaza, station interior, platforms and railway tracks.
- Strong view from the town square so players can recognize the station from a distance.
- Warm interior light against cold outdoor snow.

## 28.2 Main concourse / station hall
Create a real interior hall with multiple detailed zones:
- Main entrance vestibule with doors, floor mats and snow/boot details.
- Central information/timetable board.
- Ticket/information counter where appropriate.
- Large station clock visible from multiple angles.
- Benches and comfortable waiting seats.
- Luggage racks or a small luggage corner.
- Route map showing all actual stations.
- Directional signs for platforms, exits, waiting room and services.
- Decorative posters and seasonal travel notices.
- Warm lamps, ceiling beams, wall trim, framed historic railway illustrations and winter decorations.
- A clear view toward the platform or large windows overlooking arriving trains.
- Coat/umbrella stand and subtle lived-in props.
- Readable, accessible navigation with no blocked paths.

## 28.3 Working timetable and arrival information
- Show next arrival and departure, destination, platform, service state and estimated in-game time.
- Use states such as “Arriving”, “Boarding”, “Departed” or “Delayed” only when true in the simulation.
- Keep timetable updates synchronized with the train's actual route state.
- Do not invent times that do not correspond to train movement.
- If the game uses a compressed/simulated clock, label it as in-game time and keep it consistent.
- Add audible or visual arrival announcements where appropriate.
- Use a beautiful flip-board, illuminated panel or tasteful analog railway display.
- Test schedule accuracy over multiple complete train loops.

## 28.4 Waiting experience
- Multiple bench types and seating arrangements.
- Warm sheltered waiting areas.
- Cozy window corner overlooking falling snow and the platform.
- NPC passengers with luggage, winter clothing and believable idle behaviours.
- Small ambient scenes: checking a pocket watch, holding a parcel, reading a timetable or warming hands.
- Clear safe boundary between waiting area and platform edge.
- Optional hot-drink kiosk or seasonal refreshment stand, without obstructing navigation.
- Player can sit on designated seats with correctly aligned pose and camera.
- NPCs must not block doors, board through walls or stand on unsafe track areas.

## 28.5 Platform details
- Platform number/name signs.
- Benches, lamps, bins, luggage carts and suitable edge markings.
- Canopy supports, roof underside details and snow accumulation.
- Clear safe waiting zone.
- Boarding point aligned with actual train doors.
- Station-to-train signage and route information.
- Gentle steam/snow/lighting effects, bounded for performance.

---

# 29. EVERY TRAIN CARRIAGE MUST BE DESIGNED AND PLAYABLE INSIDE

Do not spend all the detail budget on the locomotive exterior. Every wagon/carriage is an important location in its own right.

## 29.1 Exterior carriage quality
- Distinct carriage silhouettes and coherent proportions.
- Beautiful dark evergreen, cranberry, cream or other established Evermore railway colours.
- Correct window spacing and scale.
- Trim, metal fittings, door handles, carriage number plates and subtle gold accents.
- Warm interior window glow at night.
- Correct wheel/track relationship and suspension impression.
- Connected couplings between carriages.
- No carriage clipping, floating wheels or intersecting geometry while turning.
- Keep the full train aligned to the track path.

## 29.2 Interior layout for every carriage
Each carriage needs a complete, walkable interior:
- Correct floor, walls, ceiling, windows and doors.
- Comfortable seats with detailed upholstery.
- Armrests, seat frames and small tables where appropriate.
- Warm ceiling lights and small reading lamps.
- Luggage racks and stored suitcases/parcels.
- Curtains or tasteful window trim.
- Interior signs, carriage number and route information.
- Heating/radiator details where fitting.
- Floor runners or subtle patterned carpet.
- Window views with coherent snow/world parallax.
- Handrails and safe movement through the carriage.
- Doorways between carriages that align and connect.
- Ambient train rumble, wheel rhythm and gentle carriage sounds.

## 29.3 Give carriages distinct character
Avoid identical empty copies. Use subtle, coherent differences, for example:
- **Standard passenger carriage:** paired seats, overhead luggage racks, reading lamps and window views.
- **Cozy observation carriage:** larger windows, scenic seats and a small route display.
- **Family/festive carriage:** charming ornaments, family seating, small gift parcels and gentle seasonal details.
- **Quiet carriage:** softer lighting, books or reading details and calm seating.
- **Optional café/snack carriage:** only if the complete serving and inventory loop can be implemented properly.

The number and types of carriages must fit the existing train architecture and performance budget. Do not add an empty shell.

## 29.4 Passenger interactions
- Player boards only when the train is correctly stopped and doors are open.
- Boarding transition aligns the player to the doorway.
- Player can move between connected carriages without falling through gaps.
- Door transitions must not teleport the player into walls or outside the train.
- Player can sit on available seats with correct orientation and alignment.
- Sitting visibly changes character pose and camera.
- Player can stand and exit safely at an appropriate station.
- If the train is moving, passenger movement respects the carriage interior and does not allow falling outside.
- Optional NPC passengers can sit, look out of windows, talk softly or handle parcels.
- NPCs must not block paths or occupy the same seat space.
- A conductor may walk through the carriage, check tickets or greet passengers if this can be completed coherently.
- Add a small route map and next-stop indicator inside each carriage.
- Display current/next station correctly from actual train progress.
- Provide gentle arrival/next-stop cues.

## 29.5 Train motion and route correctness
- Locomotive and all carriages follow a physically coherent route.
- Carriages follow the locomotive through bends with appropriate spacing and orientation.
- No train part may pass through the central tree, station buildings, platforms, NPCs or other objects.
- Ensure wheel/track alignment and avoid excessive clipping on curves.
- Stops align doors with safe boarding locations.
- Braking and acceleration are smooth.
- Players cannot board while moving or while doors are closed.
- Players cannot walk through the train exterior or onto hazardous track areas.
- Validate the entire loop, not just a short segment.
- Inspect all stations, turns, tree clearance and nearby buildings from multiple camera angles.

**Acceptance test:** Ride the full route. Inspect each carriage inside, move between wagons, sit and stand, observe the next-stop indicator, disembark safely, and verify the train never intersects scenery or the central tree.

---

# 30. ADDITIONAL HIGH-VALUE COZY GAMEPLAY IDEAS — COMPLETE LOOPS, NOT EMPTY DECOR

Use creative judgment and implement the best-fitting ideas where technically feasible.

## 30.1 Evermore parcel delivery route
- Pick up parcels or letters at the Post Office.
- Read recipient/destination label.
- Follow physical map or street signs.
- Deliver to the correct NPC, mailbox or gift area.
- Show real handover/drop-off interaction.
- Update delivery state exactly once.
- NPC reacts to the parcel.
- Provide clear feedback and optional small rewards.
- Prevent wrong-recipient or duplicate delivery.

## 30.2 Little hot chocolate cabin
- Distinctive snow-covered cabin with warm service window.
- Menu with hot chocolate varieties and toppings.
- Seller prepares the selected drink with visible stages.
- Cup, steam, topping and handover animation.
- Player can hold and consume the drink with suitable first-person hand animation.
- Optional warmth/comfort visual effect without unfair penalties.

## 30.3 Postcard and photo booth
- Charming booth near the square or station.
- Choose postcard frame, seasonal stamp and short message.
- Capture a screenshot/photo of the actual game scene if technically supported.
- Save an in-game keepsake or postcard record.
- Preview before saving.
- Do not claim to save an image if only metadata is stored.

## 30.4 Town notice board and daily discoveries
- Decorated public notice board with actual in-game activities/events.
- Examples: deliver a letter, find a hidden ornament, visit the radio room, give an NPC a gift or finish a snowman.
- Track progress accurately.
- Do not display fake quests or unimplemented objectives.

## 30.5 Collectible Christmas ornaments
- Hide a modest number of thoughtfully placed ornaments.
- Each has a distinct shape, material and visual treatment.
- Provide a tasteful discovery animation and collection log.
- Ensure collectibles are reachable and not inside walls or inaccessible scenery.
- Avoid excessive pop-ups.

## 30.6 NPC relationship and memory moments
- NPCs may remember meaningful completed interactions within the persistence scope the game actually supports.
- A character who received a gift may respond warmly later.
- NPCs may recognize a seasonal greeting or delivered letter.
- Keep relationship feedback subtle and truthful.
- Do not claim persistent memory if state is session-only.

## 30.7 Central tree lighting moment
- Treat the tree as a landmark and social gathering place.
- Layered branches, warm lights, ornaments, ribbons, star/topper, tree skirt and detailed gift display.
- Add a gentle activation/lighting moment if a suitable quest/event exists.
- NPCs may gather, look toward the tree or cheer.
- Gift-code redemption and personal present displays fit naturally into the tree design.
- Keep collision and paths clear around the tree.
- Train route must have safe clearance and never intersect the tree.

## 30.8 Seasonal weather and ambient world details
- Gentle snowfall variation, chimney smoke, warm window glow and subtle wind.
- Small flags/signs/garlands may sway lightly.
- Footsteps may change subtly on snow, wood and indoor floors if supported.
- Do not overwhelm the player with excessive particles, strong screen shake or constant sound.
- Weather must not damage visibility or performance.

## 30.9 NPC greeting and social moments
- NPCs may wave back, nod, smile, clap, exchange greetings or accept gifts.
- Create a few small social scenes that make the town feel inhabited.
- Avoid repetitive synchronized NPC movement.
- Use believable personal space, collision and pathfinding.

---

# 31. EXPANDED ACCEPTANCE MATRIX — EXPLICIT USER PRIORITIES

| Requirement | Required evidence |
|---|---|
| Handheld map redesigned | FPP and TPP screenshots/video showing physical map in hand |
| Map landmarks accurate | Compare map landmarks with actual town layout |
| Snow globe alone moves | Full-scene video proving table, camera and room remain still |
| Snow reacts inside globe | Video of swirl and settling |
| FPP wave | First-person clip with visible moving hand/arm |
| FPP excited jump | First-person clip of actual jump and visible hand/body response |
| FPP thank-you | First-person clip with visible gesture |
| FPP handshake | Clip showing synchronized hand contact with NPC |
| FPP hug | Clip showing visible two-sided embrace |
| TPP emotes | Full-body clips for required actions |
| Gift selection | Menu preview and confirmed choice |
| Menu closes before seller sequence | Video showing menu closes before seller begins |
| Correct box retrieval | Seller visibly takes correct size/type from shelf/counter |
| Correct gift wrapping | Video showing selected paper/ribbon/bow/tag/message |
| Gift handover | Seller hands package to player |
| Inventory correctness | Matching wrapped gift appears exactly once |
| Central Station exterior | Multiple actual gameplay camera views |
| Central Station interior | Concourse, timetable, seating and platform screenshots |
| Timetable accuracy | Evidence synchronized with actual train loop |
| Each carriage interior | Actual interior screenshots for every carriage |
| Carriage-to-carriage movement | Gameplay clip moving between wagons |
| Train route safety | Full route evidence including central tree clearance |
| No wall/track ghosting | Collision walkthrough in FPP and TPP |

A requirement is not complete when only its code or asset exists. It is complete when the specified evidence is captured and the related functional, visual and integration tests pass.

---

# 32. FINAL PRIORITY RULE

When time or technical constraints require prioritization, do not silently omit explicit requirements. Prioritize:
1. Correctness and stability of existing core gameplay.
2. Character movement, collision and train safety.
3. Actual first-person and third-person emote animations.
4. Complete physical gift-shop selection, wrapping and handover.
5. Central Station and every train carriage.
6. Physical handheld map redesign.
7. Snow globe-only motion with stationary table.
8. Connected gift economy, gift codes, inventory and NPC gifting.
9. New locations and additional cozy gameplay loops.
10. Fine environmental polish, ambient details and optional extras.

If any item is not implemented, list it explicitly as NOT STARTED or BLOCKED with a concrete reason. Do not bury it in general wording.

**The intended player reaction remains: “WOW.” The route to that reaction is real detail, real animations, complete interactions and carefully verified implementation — not promises, decorative menus or screenshots of static mockups.**

---

# 33. REBUILD THE PLAYER EXPERIENCE — FROM A LIST OF TASKS TO A VILLAGE THAT INVITES PLAY

This is one of the most important changes in the entire assignment.

The current experience feels as if many features technically exist, but the player does not feel naturally encouraged to use them. Activities feel like isolated tasks. First-time navigation and interaction are confusing. This is a fundamental product-design problem, not a minor UI issue.

**The goal is not to give the player more tasks. The goal is to make the player curious, welcomed, emotionally invested and excited to discover what happens next.**

## 33.1 Replace task pressure with natural invitations

Do not present the world as a long checklist that the player must complete.

Instead, use small, diegetic invitations:
- A warm light glowing in the bakery window.
- A friendly shopkeeper waving when the player approaches.
- A little parcel beside the post-office counter.
- A train bell announcing an arrival.
- Music drifting from the radio room.
- A child NPC trying to finish a snowman.
- A villager carrying a present and looking for the correct recipient.
- A decorated notice board showing one or two optional happenings.
- A cat sitting beside a warm window.
- A trail of tiny footprints leading toward a small surprise.

The player should notice something interesting and naturally decide to investigate.

Do not put a large quest banner over every event. Use tasteful environmental cues, small dialogue bubbles, warm visual emphasis and optional interaction prompts.

## 33.2 Make the first five minutes wonderful

Design a deliberate first-time player journey.

The first session should:
1. Introduce the snow globe with a visually satisfying interaction.
2. Let the player enter the village without reading a wall of instructions.
3. Greet the player through an approachable NPC or a short environmental moment.
4. Give one simple, optional explanation of movement and interaction.
5. Show the player one visually obvious point of interest.
6. Offer a gentle choice, such as following the station bell, visiting the warm café or exploring the village square.
7. Complete one tiny rewarding interaction.
8. Give the player a visible, delightful payoff.
9. Introduce the map or journal only when it becomes useful.
10. Let the player roam freely afterward.

Do not force the player through a long tutorial. Teach one action at the moment it becomes relevant.

A first-time player must understand:
- How to move.
- How to interact.
- How to open/close the map.
- How to identify points of interest.
- How to return from an interior.
- How to access inventory or gifts.
- What they can do next without being forced to do it.

## 33.3 Make every activity communicate its purpose

For every interactable:
- Make it visually recognizable.
- Show a contextual prompt when the player is close enough.
- Explain the action in natural language.
- Show available choices before the player commits.
- Explain any cost before spending currency.
- Show the next stage in the flow.
- Give feedback when the action succeeds.
- Give useful recovery instructions when it fails.
- Never make the player guess which key or object to use.

Avoid relying on a hidden universal key with no nearby visual explanation.

The interaction system must be consistent. A player should not need to learn a completely different interaction language in every building.

## 33.4 Build satisfying activity loops

Every activity needs a complete loop:

**Invitation → Curiosity → Clear choice → Hands-on interaction → Visible result → Emotional/social response → Optional next discovery.**

Examples:

### A. A gift for a friend
- Notice a friend NPC looking at a festive display or mentioning a wish.
- Visit the gift shop.
- Choose a present and wrapping style.
- Watch the shopkeeper prepare it.
- Carry the package through the village.
- Find the recipient using the map or contextual clues.
- Hand over the gift.
- See the NPC's genuine reaction.
- Receive a small keepsake, thank-you card or new dialogue memory.
- The next time the player meets this NPC, they acknowledge the gesture.

### B. A snowman with a personality
- See an unfinished snowman or a small snow pile.
- Roll or place the snow sections.
- Choose face details.
- Pick a hat and scarf.
- Adjust their colour and placement.
- Give the snowman a name if appropriate.
- Take a keepsake picture.
- Nearby NPCs react to the finished snowman.
- The snowman remains in the world for the supported persistence period.

### C. A little train adventure
- Hear the station bell.
- See a real arrival indication.
- Enter the station and check the board.
- Wait in a warm seating area.
- Board the train after it stops and opens its doors.
- Explore the carriage.
- Sit beside a window and watch the snowy world.
- Hear a next-stop announcement.
- Get off at a different station and discover something nearby.

### D. A radio-room discovery
- Hear faint music from the studio.
- Follow the sound.
- Discover the radio room.
- Browse tracks and learn their moods.
- Select a favourite.
- Save it as a favourite station or personal winter memory if that system exists.
- Return later to hear a different selection or find an NPC enjoying the same music.

Do not implement these as disconnected modal screens. The world, characters, inventory, rewards and audio must connect.

## 33.5 A gentle sense of progress

Give the player reasons to return without turning the game into a grind:
- A small village journal of discovered places.
- A collection page for keepsakes.
- A memory shelf in the player's home.
- Optional friendship moments.
- Small seasonal discoveries.
- A changing village notice board.
- A few hidden ornaments.
- Occasional arrivals and gatherings.
- A personal photo/postcard album.

Progress should feel like collecting warm memories, not grinding points.

Avoid excessive currency farming, repetitive fetch quests, mandatory daily check-ins, punishing timers, reward pop-up spam, arbitrary task counters and activities that take too long for too little payoff.

---

# 34. REDESIGN THE MAP SYSTEM — BEAUTIFUL, USEFUL AND LEGIBLE

The map is still visually unattractive. Redesign the complete map experience, not just its frame or icon.

There are two related map presentations and both must be considered if both exist in the actual game:
1. The physical map held by the character.
2. The detailed map view/interface used to navigate the village.

They must share the same cartographic style and accurate location data.

## 34.1 Visual direction

The map should feel like a beautifully illustrated visitor guide printed for a classic English Christmas village.

Use warm ivory/parchment, subtle paper grain, delicate engraved/hand-inked building illustrations, evergreen and cranberry border details, antique-gold accents, refined readable serif headings, carefully spaced labels, distinctive landmark illustrations, a restrained legend, a clear route line and a discreet folded-paper or stitched-binding detail if physically held.

It must not look like a debug map, plain grid, generic minimap, dark generic panel or random collection of icons.

## 34.2 Actual cartographic structure

- Use the real town layout and real positions.
- Show Central Station prominently.
- Show the village square and central Christmas tree.
- Show all implemented locations and paths.
- Distinguish buildings, paths, park/forest, frozen lake, railway, station and residential streets.
- Avoid overlapping labels. Use leader lines or numbered legend entries for close landmarks.
- Include an immediately recognizable “You are here” marker.
- Keep map orientation consistent. If it rotates with the player, show a clear compass; otherwise keep north fixed.
- If a destination is selected, highlight a clean route that does not pass through blocked tiles, buildings or restricted railway areas.
- Keep names identical to in-game location names.
- Make the map useful on desktop and supported small screens.

## 34.3 Map interaction and accessibility

- One obvious control opens it; one obvious control closes it.
- Escape/back works reliably.
- Destination selection must not happen accidentally.
- Zoom controls must be discoverable if zoom exists.
- Hover/focus/selected states must be visible.
- Current position updates as the player moves.
- The map must not trap the player in a menu.
- Physical map animation and interface remain synchronized.
- Do not use the map button as a disguised shortcut to an unrelated feature.

## 34.4 Physical map in FPP/TPP, if those modes exist in the actual target build

- In FPP, show the character's hands and forearms naturally holding the map.
- In TPP, show the character raising and holding the map in front of their body.
- The map must not float, face the wrong direction, clip through hands or obscure the whole screen.
- Show a natural open/close animation.
- Close the map and restore player control cleanly.
- Test standing, walking where supported, indoor and outdoor use.

**Acceptance test:** A first-time player can open the map, recognize the station and main locations, identify their current position, select a destination, follow the indicated path and close the map without confusion. Provide screenshots in every supported camera mode.

---

# 35. CAMERA AND CHARACTER ORIENTATION — THE PLAYER MUST LOOK WHERE THEY ARE SUPPOSED TO LOOK

The current camera perspective feels illogical: the character does not reliably face the direction the player expects, and both first-person and third-person views make parts of the world difficult to see. Treat this as a core gameplay defect.

## 35.1 First establish the actual camera architecture

Inspect the actual target build and source code.
- Identify whether it truly has first-person and third-person camera modes.
- Identify whether it uses an isometric camera instead.
- Identify the character's forward vector, movement vector, camera pivot, aim direction and rotation conventions.
- Do not invent FPP/TPP controls or claim that they exist if the target build is actually isometric.
- Do not mix camera systems from a different codebase.
- The camera, player controller and character orientation must use one coherent coordinate system.

If the correct target build is a genuine 3D FPP/TPP game, implement the requirements below. If the correct target build is isometric 2D, make the character sprite face its travel/interaction direction and improve camera framing without falsely describing that as FPP/TPP.

## 35.2 Third-person camera requirements for a true 3D target

- Camera follows behind the direction the character faces, not an arbitrary diagonal or reversed direction.
- Player can rotate the camera smoothly and predictably.
- Character turning follows camera-relative movement or a clearly defined control scheme.
- Visible front/back orientation must match movement and interaction.
- Use a comfortable over-the-shoulder offset with the character clearly visible.
- Avoid placing the camera so close that the character or nearby environment hides the interaction target.
- Use sensible pitch and zoom limits.
- Avoid an extreme top-down angle unless intentionally selected.
- Prevent camera clipping through walls, roofs, furniture, tree branches or terrain using camera obstruction handling.
- Avoid sudden snapping when entering or exiting a building.
- Keep important nearby objects visible.
- Provide a clear way to recenter behind the character.

## 35.3 First-person camera requirements for a true 3D target

- Camera height aligns naturally with the character's eyes.
- Camera forward direction matches the character's head/aim direction.
- Avoid looking down at the ground or upward into ceilings by default.
- Keep FOV comfortable and consistent.
- Avoid excessive head bob, motion sickness and sudden pitch changes.
- Hands, held objects and emotes appear in the correct direction.
- Do not let the camera see through the character's face, hair or head mesh.
- Provide sensible sensitivity and invert options where appropriate.
- Camera transitions between FPP and TPP must be smooth and not disorienting.
- Interaction targets must remain visible rather than hidden below or beside the crosshair.

## 35.4 Isometric camera requirements if the true target is 2D/isometric

- Frame the active play area rather than empty map margins.
- Keep the player visible and near the useful center of the view.
- Avoid excessive zoom-out that makes characters and prompts tiny.
- Avoid excessive zoom-in that hides nearby points of interest.
- Clamp the camera to map bounds without awkward dead zones.
- Support predictable camera recentering.
- Ensure depth sorting lets the player pass naturally behind/in front of the correct objects.
- Make the character sprite's facing direction visibly match movement and interactions.
- Show the front-facing sprite when greeting or talking to an NPC where the art supports it.

## 35.5 Camera acceptance tests

- Walk forward and verify the character faces forward.
- Turn left/right and verify camera and character remain coherent.
- Approach a shopkeeper and verify the character faces them.
- Enter a room and verify the camera does not point at a wall or hide the counter.
- Stand beside the train and verify train doors and platform are visible.
- Test all supported camera modes.
- Check common wall/roof/furniture occlusions.
- Capture actual gameplay footage from ordinary player positions, not only idealized screenshot angles.

---

# 36. CORRECT SOCIAL ORIENTATION — NO MORE HANDSHAKES FROM BEHIND

A handshake must look like two people greeting each other, not a character extending their hand while facing away.

For every two-character social interaction:
1. Validate that the NPC is within interaction range.
2. Choose a safe approach point in front of the NPC.
3. Rotate the player to face the NPC.
4. Rotate or position the NPC to face the player.
5. Align both character rigs and hand/arm targets.
6. Play synchronized animations.
7. Make hand contact visible from the active camera.
8. Complete the gesture.
9. Return both characters to natural idle poses.

### Handshake
- Both characters face one another.
- Shoulders and feet are oriented toward each other.
- Player's hand reaches the NPC's hand from the front/side appropriate to the animation.
- NPC reaches back.
- Hands meet at a believable height and location.
- Add a short, natural shake and release.
- Never play the interaction from behind the NPC.

### Hug
- Both characters face each other.
- Move into a comfortable distance without collision penetration.
- Arms wrap around the correct body areas.
- NPC visibly responds.
- Release and separate naturally.
- Use context-aware consent/availability states where appropriate.

### Wave / greeting
- Character faces the recipient or intended direction.
- Hand/arm gesture is clearly visible.
- NPC response is oriented toward the player.

### FPP and TPP synchronization
- Hand/arm animation and NPC reaction must match the camera view.
- No arms appear from the wrong side of the body.
- No hand passes through the character's torso or the NPC.
- Never let the NPC's face point away while their hand performs a front-facing social gesture.

**Acceptance test:** Record handshake and hug from front, side and behind in TPP, and from the player's FPP perspective if supported. Intended social contact must be clear and correctly oriented in every supported view.

---

# 37. ARCHITECTURAL IDENTITY — THE VILLAGE MUST NOT LOOK LIKE COPY-PASTED HOUSES

The village currently feels too repetitive. Buildings must have different silhouettes, proportions, facades and personalities. Changing only wall colour is not meaningful architectural variation.

Create an architectural identity sheet before rebuilding the town.

## 37.1 A coherent classic English Christmas village

The town should evoke a charming classic English village in winter:
- Quaint but carefully composed streets.
- Timber-framed cottages.
- Warm brick shopfronts.
- Cream plaster walls.
- Stone bases and chimneys.
- Steep roofs with snow accumulation.
- Small dormer windows and bay windows.
- Sash windows.
- Painted doors.
- Window boxes and seasonal greenery.
- Hanging shop signs.
- Wrought-iron details.
- Cobblestone or stone footpaths.
- Low garden walls and fences.
- Tiny courtyards and sheltered corners.
- Warm golden light visible from windows.
- Subtle roofline variety and believable building scale.

The result should feel like a coherent village, not unrelated fantasy buildings.

## 37.2 Give every building a unique silhouette and architectural language

Create distinct building profiles, not just alternate colour swatches.

**Central Station:** large public architecture, strong central roof/gable or clock feature, wider footprint, clear entry and platform canopy, distinct station sign and public-facing facade.

**Sugarplum Café / Bakery:** welcoming shopfront, bay window or large display window, painted sign, awning/canopy, visible pastry/café display, chimney or baking-related roof detail.

**Gift Emporium:** tall narrow Victorian storefront or elegant corner shop, distinctive bay window with layered gift display, hanging sign, decorative trim and warm showcase lighting.

**Toymaker's Workshop:** workshop-like silhouette, taller chimney, upper workroom window, visible timber beams, stacked materials or small exterior work details, handcrafted asymmetry.

**The Hearth:** residential/communal character, stone chimney, welcoming porch or broad windows, warm interior glow and comfortable exterior seating.

**Post Office:** recognizable public-service frontage, parcel slots, postbox, painted sign, distinctive doorway and a small clock or delivery board.

**Radio Room:** narrow charming studio/shopfront or converted upper-floor room, small radio-themed sign, warm window and visible record/radio silhouettes.

**Dance Hall:** wider public/community building, distinctive entrance, double doors and soft festive window lighting, small decorative pediment or roofline feature.

**Residential cottages:** several meaningful cottage types with different roof pitches, chimneys, porches, window placement, door colour and garden details. Avoid identical cloned facades.

## 37.3 Architectural variation rules

For every building define footprint and height, roof shape/pitch, chimney count/position, window layout, door location/style, wall material/trim, sign type, exterior light arrangement, seasonal decoration style and distinctive landmark detail.

Buildings may share materials and palette, but must not share the same complete silhouette. All variations must still work with collision, doors, camera clearance and pathfinding.

## 37.4 Street composition

- Vary setbacks and building spacing.
- Create small courtyards, corner views and short side alleys.
- Use street furniture, planters, benches and lanterns.
- Use different facade heights to create a believable skyline.
- Make the station and village square visible landmarks.
- Avoid blocking walkable routes with decorative clutter.
- Use small changes in path width and paving to distinguish central streets from quiet residential lanes.

**Acceptance test:** Capture all building exteriors from the street. A reviewer should identify each building by silhouette and facade identity before reading its sign.

---

# 38. THE CENTRAL STATION MUST BE AN ARCHITECTURAL LANDMARK

The station must be a visually memorable central public building, not a small platform with a train label.

Add:
- A recognizable station forecourt.
- Proper station entrance and public hall.
- Clock tower, large station clock or distinct roof feature.
- Prominent station name sign.
- Platform canopy and structural supports.
- Ticket/information counter.
- Large, synchronized arrivals/departures board.
- Visible route map.
- Separate platform signs.
- Cozy waiting room with aligned seats.
- Luggage corner and parcels.
- Warm windows and visible interior activity.
- Clear safe path from village square to station entrance.
- Clear safe path from hall to platforms.
- Platform edge and boarding safety cues.
- Warm lanterns and station ambience.
- NPC travellers with luggage and seasonal clothing.
- Real train arrival sequence with distant light/steam/bell cues where the engine supports it.

The station should have a unique identity even when viewed from far across the town. The player should instinctively understand that this is Evermore's main transport hub.

---

# 39. SNOWMAN MAKING MUST BE A DELIGHTFUL CREATIVE ACTIVITY

The snowman feature must not be a single “build” button or a static model that appears instantly.

## 39.1 Build process
- Mark a safe snowman-building area with a subtle environmental cue.
- Let the player collect snow or start from a visible snow pile.
- Build the bottom, middle and head sections in stages.
- Use a rolling/pushing/placement animation where supported.
- Show each snowball growing or settling into place.
- Keep body sections aligned and grounded.
- Give satisfying snow-compression feedback.

## 39.2 Face and accessories
Allow the player to choose eye style, nose style (including carrot), mouth/smile, arm/branch style, hat, scarf, optional buttons or small decorative item, and optional earmuffs or another fitting accessory.

### Hat and scarf requirements
- Hats sit on the top/head section at the correct scale.
- Scarves wrap around the neck area, not float beside the snowman.
- Player can change and remove accessories before finalizing.
- Show previews on the actual snowman.
- Use a small but coherent colour selection.
- Prevent clipping, floating or incorrect placement.

## 39.3 Personality and payoff
- Let the player give the snowman a short name where appropriate.
- Play a cute completion animation or celebratory sound.
- Nearby NPCs can comment on the snowman.
- Allow a postcard/photo.
- Preserve the snowman for the supported persistence period.
- Provide a collection/journal entry if the player chooses to keep it.

**Acceptance test:** Build a snowman in stages, change hat and scarf, adjust the face, finalize it, leave the area and return. Verify that the snowman and accessories remain correctly placed for the persistence scope the game promises.

---

# 40. MORE COZY CLASSIC ENGLISH VILLAGE IDEAS — ADD QUALITY, NOT RANDOM CONTENT

Implement fitting ideas only when they have a complete, polished interaction loop.

## 40.1 Village green and community notice board
A small green or square with a tasteful notice board, optional seasonal happenings, benches and warm lanterns, plus a clear view to the Christmas tree and main routes. Display only activities that are actually implemented.

## 40.2 Little bookshop
A narrow Victorian storefront with bay window, warm reading corner, shelves and tiny step ladder. Player can browse a few books or short illustrated winter stories. A book can become a keepsake or reveal small village lore. Do not use a large empty menu pretending to be a bookshop.

## 40.3 Carol singers
A small group of NPCs may sing near the square or station at selected times. Use original, public-domain or properly licensed music. Characters need synchronized subtle performance animation. Player can stop, listen, clap or join a small cheer. Keep audio gentle and prevent overlapping loops.

## 40.4 Village animals
Add a small number of charming animals: a friendly village cat near a warm window, a robin near the post office or snowy garden, a small dog accompanying an NPC, or a gentle winter fox briefly visible at the forest edge. Animals need natural idle/movement, sensible collision/non-blocking rules, subtle sound and occasional reactions. Do not use static props as substitutes for living animals.

## 40.5 Bell tower
A recognizable tower/clock visible from the square. Gentle chime at a few meaningful in-game moments. Synchronize to simulated time if used; do not play constantly.

## 40.6 Little village moments
Subtle scenes: two NPCs exchanging a parcel; a shopkeeper arranging a window display; someone carrying a warm drink; a child showing an NPC a snowman; a passenger checking the timetable; a villager sweeping snow; a character adjusting a garland; a cat resting near a warm lamp. Keep scenes varied, unobtrusive and stable.

## 40.7 Warm windows and street details
Some windows show distinct interior silhouettes, curtains and warm lights. Chimneys emit subtle smoke. Shop displays vary where appropriate. Wreaths vary by building. Lanterns and window boxes create rhythm. Benches and signs break up empty paths without hiding or blocking the player.

## 40.8 Kindness tree / memory tree
A small display at the square can record real kind actions: an ornament for a completed gift, ribbon for a delivered letter, snowflake token for a helpful interaction, star for a seasonal event. This is a gentle memory collection, not a grind. Record only actions that actually occurred.

---

# 41. PLAYER-FRIENDLINESS AND FIRST-TIME USABILITY AUDIT

The game feels difficult and not user-friendly, especially on first use. Treat this as a release-blocking issue until corrected.

## 41.1 First-use clarity
A first-time player must not have to guess what can be interacted with, which control to use, which direction to go, how to open/close interfaces, how to finish a purchase, how to leave an interior, how to return to the village, how to access gifts/journal or how to use the map.

Use contextual prompts and teach controls only when needed.

## 41.2 UI consistency
- Same interaction verb and label across locations.
- Back/close controls in consistent places.
- Confirm/cancel actions obvious.
- Important prices and irreversible actions clear.
- Disabled actions explain why.
- Errors explain the next useful step.
- No required actions hidden behind ambiguous icons.
- Avoid overlapping panels and excessive simultaneous HUD elements.

## 41.3 Unassisted user journey
A tester who has not seen the game should attempt to start, move, find station, open map, enter/exit a building, order at café, buy/wrap a gift, give it to an NPC, build/accessorize a snowman, sit on the train and get off — without verbal help.

Record hesitation, misunderstood prompts, wrong controls and abandoned flows. Fix those points before release.

## 41.4 Observable quality metrics
Record whether the player finds the first interaction without help, understands spending before confirming, recovers from wrong choices, knows how to exit interfaces, notices activity invitations, receives a satisfying payoff and knows what they can do next.

A feature that works only when the player already knows a hidden sequence is not user-friendly.

---

# 42. SOURCE-OF-TRUTH / ARCHITECTURE ALIGNMENT GATE — DO NOT REBUILD THE WRONG PROJECT

Before changing code, confirm that the repository being edited is actually the same game build the user is reviewing.

The inspected GitHub repository `marysdgh/christmas-evermore` on `main` currently documents a React + TypeScript + Vite + Phaser 3 isometric 2D guest-mode game. Its README describes procedural vector placeholder art and says final hand-painted assets, directional character animation and audio remain future work. Its project status describes a guest-mode personal-home milestone and local browser persistence.

The user's reported current build includes references to first-person and third-person camera modes, a 3D character with a hair/face material bug, physical handshake animation orientation, a handheld map and a 3D world camera. These descriptions do not match the currently inspected repository architecture.

Therefore:
1. Verify the exact source repository, branch, commit and deployed/preview build the user is seeing.
2. Compare the running build against the repository before editing.
3. Do not assume a build is represented by a repository just because the project name matches.
4. Do not merge unrelated codebases or copy components from an incompatible engine.
5. If the target is the current Phaser isometric repository, explicitly recognize that it does not currently contain the true 3D FPP/TPP character/rig architecture described by the user. Do not falsely claim those specific bugs are fixed.
6. If the user's reviewed build is a different 3D project, identify its actual repository and work there instead.
7. Preserve all verified existing progress in the correct source of truth.
8. Do not perform destructive rewrites or overwrite the only working version.
9. Create a dedicated rebuild branch or checkpoint before large architectural changes.
10. Record the exact commit and build URL used for verification.

**This gate exists to prevent polishing or rebuilding the wrong game.**

---

# 43. REBUILD PRIORITIES — FIX THE REASONS THE GAME FEELS WRONG

Track each reported pain point separately:

| Priority | Reported problem | Required outcome |
|---|---|---|
| P0 | Map still looks ugly | Beautiful accurate illustrated visitor map, useful and readable |
| P0 | Camera/player view feels illogical | Coherent character facing, camera orientation and visibility |
| P0 | No proper central train station | Memorable, fully designed central station with hall and platform |
| P0 | Buildings look too similar | Distinct silhouettes, facades, rooflines and architectural identity |
| P0 | Gift wrapping is still not the requested experience | Full menu-close → seller picks box → wraps selected style → tags → handover loop |
| P0 | Hair appears on the face and changes face colour | Correct hair asset/mesh binding independent of face/skin materials |
| P0 | Handshake runs from behind | Both characters face each other and make visible hand contact |
| P0 | First-time gameplay is confusing | Guided discovery, contextual prompts and consistent interaction language |
| P1 | Town feels lifeless | Warm English village ambience, purposeful NPC moments and subtle world activity |
| P1 | Snowman feature incomplete | Build in stages and choose hat/scarf/face accessories |
| P1 | Activities feel like chores | Optional invitations, satisfying payoffs and connected memory/progression loops |

Do not close a pain point with a code change alone. Attach the required visual/gameplay evidence.

---

# 44. FINAL CREATIVE TEST — DOES THE VILLAGE MAKE THE PLAYER WANT TO STAY?

Before release, ask:
- Does the village look like a place people might actually live in?
- Can a player identify each building without reading the label?
- Does the camera show the world in a comfortable and logical way?
- Does the map make the town easier and more enjoyable to explore?
- Does the station feel like a destination in its own right?
- Are the trains beautiful inside as well as outside?
- Does the gift shop feel like being served by a real, charming shopkeeper?
- Does the player physically perform social actions?
- Do NPC interactions happen face-to-face?
- Can a new player discover what to do without frustration?
- Do activities create emotion, curiosity or a memorable result?
- Does the village reward wandering even when the player has no objective?
- Are there lovely little things happening in the background?
- Does the world feel unmistakably like a classic English Christmas village?

If the honest answer is no, the world is not ready to be called polished.

**The target emotional response is not “I completed another task.” It is “I want to see what is around that next little corner.”**

---

# 45. FINAL EXECUTION INSTRUCTION FOR THIS REBUILD

Treat this document as the complete product and quality brief, but apply it to the **actual current version of the project** after completing the architecture/source-of-truth check in Section 42.

Do not assume that every feature named in older reports exists in the current branch. Do not reimplement completed features without inspecting them. Do not downgrade a working system. Do not add features as empty menu shells.

Start by auditing the currently running build, reproduce each reported defect, create a visual and gameplay baseline, and map every requested issue to the exact scene/component/system responsible. Then fix foundational problems first: camera/character orientation, player readability, collision/navigation, map usability, building identity, central station layout, and first-time interaction clarity. Next rebuild the gift-shop physical service loop, snowman customization and NPC social interactions. Finally add ambient life, optional discoveries and small cozy moments that make exploration rewarding.

For every change, record:
- The observed defect before the change.
- The exact root cause, where established.
- The files/scenes/assets changed.
- The behaviour expected after the change.
- The automated tests run.
- The actual in-game screenshot/video or gameplay evidence.
- Any remaining limitation.

Do not mark a requirement complete based on a screenshot alone if it is interactive. Do not mark an interactive feature complete based on code alone if the visual presentation matters.

**The user wants to open the next build and feel an immediate, unmistakable “WOW.” Deliver that through a coherent village, reliable controls, beautiful architecture, meaningful activities, expressive characters, inviting discoveries and complete interactions — not through promises or a longer feature list.**
