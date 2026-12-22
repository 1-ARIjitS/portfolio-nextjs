# Blog explainer videos

`scripts/videos/render.sh` regenerates every video in `public/videos/`, or only the ones you name: `transformer-architecture`,
`transformer-post-summary`, `rag-explainer`. Each is rendered once per theme (`<name>.mp4`, `<name>-dark.mp4`), with its opening
card as a picture for search results (`<name>.jpg`). It takes about ten minutes and needs Google Chrome (override the path with
`CHROME=`), ffmpeg, Node 22, Python 3 and [uv](https://docs.astral.sh/uv/).

**Pictures.** Each video is an HTML page (`transformer.html?v=arch|post`, `rag.html`) built on `common.js`, which turns scenes and
caption beats into a timeline and exposes `render(t)`. Colours, type and the opening card come from `common.css` and match the
site; `.film` in `src/app/globals.css` repeats the opening card, so pressing play on the page changes nothing until it lifts.
`capture.mjs` drives headless Chrome frame by frame at 60 fps and encodes H.264. `transformer-diagram.py` is the single source for
the encoder–decoder diagram: `cover` writes the blog cover SVG and `video` the grouped version the pages animate.

**Music.** `music.sh` fetches three recordings of Bach by Kimiko Ishizaka, which she released under CC0: the C major Prelude (RAG),
the Goldberg Aria (whole post) and Goldberg Variation 2 (architecture). `music.py` nudges the tempo by up to ten per cent, pitch
unchanged, so the last chord falls exactly as the closing card comes up. The level is −20 LUFS, quiet enough to read by.

To change a video, edit the scene's `beats` (duration and caption) or its `vis` function, look at single frames with
`THEME=dark node capture.mjs <page> <variant> stills <dir> 12,30.5`, run `render.sh`, and update `length` where the article embeds
it. `MUSIC_ONLY=1` puts new music on the frames already rendered. Intermediate files go to `build/`, which git ignores.
