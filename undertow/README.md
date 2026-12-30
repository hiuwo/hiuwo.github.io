# Resolution • Undertow

Seed 7183. A stand-alone survival horror short. Open index.html in a modern browser. All art and logic are local. Sound effects start only if enabled.

Use arrow keys or WASD to move, Shift to run, Space to investigate, F for a defensive flash and Esc for the field case. A tap on a door, sparkle or character also walks to it. Drag to move. For phones, landscape is recommended.

The human recording study, deep-water species and recovery procedure are fictional.

## Rebuilding
Run from this directory with Blender 4.3, Python and Pillow.

```sh
blender -b -P stage.py -- 0 1 2 3 4 5 6
mkdir -p dim
(cd dim && blender -b -P ../stage.py -- 3)
python3 pack.py
```

For the headless route checks install @napi-rs/canvas and run node test.cjs. The checks exercise scripted routes, the three outcomes and rendering on a simulated canvas. They do not exercise browser input dispatch or mobile audio.
