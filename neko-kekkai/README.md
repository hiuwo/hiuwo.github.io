# Neko Kekkai — Six Loops · v3.0.0

An original portrait-first browser game by **hiuwo**. Explore six Japanese spaces, uncover yokai, help strangers, fight with your paws, and build a permanent photographic album.

## What's new
- 96 unique interactive people and objects: eight original and eight additional props per loop, with individual descriptions and observation details.
- Six optional missing-keepsake quests, six collectible wearable accessories and a hidden story spanning all six places. Talk to the owner, recover the object, and return it. The wardrobe can be opened from the title screen or exploration.
- Instant repeatable observation: tap Wait twice and read the clue. Compare it with at least three examined subjects including a corroborating witness. Wrong accusations cost a chance.
- Original generated cat pose atlases, 40 new walking keyframes, 36 cat combat keyframes, 12 new follow-through/stagger yokai sprites, plus interpolated motion, timing-based impact, recoil, hit-stop and Japanese-inspired lacquer/washi interface styling.
- 5 generated hurt cries, three curious and three happy vocal samples with playback variation, and 5 distinct slap impacts. Existing BGM retained.
- After defeating a spirit, trace the QTE talisman before time expires. A failed or skipped seal still records a win but does not capture the defeated spirit.
- 60 photographs (10 score/outcome variants in each of six loops): each unlocked photo is available in all four coat colours. The 60 generated scene backgrounds are composited with original expressive cat sprites. Five collectible endings, six yokai biographies, and six hidden story fragments. Persistent local browser archive and wardrobe.

## Controls
- Scroll, swipe vertically, or use arrows to walk forward or back. Tap a subject or use Look nearby. Notes record clues and quest status.
- Three wrong call-outs end the investigation. All outcomes advance.
- Swipe left to dodge, right to strike; Left/A or Right/D also work. Time your evasion close to impact; counter only after the last hit of a combo. Early attacks can leave you rigid.
- Draw the shown continuous seal after winning the duel.
- Sound starts after user interaction. Mobile touch zoom, text selection and touch callouts are disabled on the game surface.
- Relaxed timing is in the field guide. Checkpoints and collection are browser-local, not synced across devices.

## QA
Tested six level routes and all 96 subjects loaded; all six quest paths, 20 enemy move patterns, accurate post-win seal strokes, failed seal, hit timing, escape and loss, ten photo award categories, 60 rendered photos, four coat views, permanent collection and ending logic, and canvas swipe input. All generated art was inspected in contact sheets. This is a 2.5D animated-sprite game, not skeletal 3D; transitions and procedural motion supplement drawn frames. Physical-phone performance may vary.

Standalone: no server dependencies. Serve over HTTP.
