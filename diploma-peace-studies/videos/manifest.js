/* Human-avatar video clips, one per slide.
   Leave empty to use the built-in animated presenter with a browser voice.
   tools/heygen_generate.py rewrites this file automatically. Format:
   window.VIDEO_MANIFEST = { "m1u1": ["videos/m1u1-s1.mp4", "videos/m1u1-s2.mp4", ...], ... };
   A missing entry (or null) for a slide falls back to the built-in presenter. */
window.VIDEO_MANIFEST = {};
