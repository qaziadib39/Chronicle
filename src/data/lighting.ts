// Night light values in one place (v0.13). Testers found v0.11–v0.12 lamps too bright: the light
// pools were big and almost opaque, so night stopped reading as night. Change these, not the scenes.
export const NIGHT_LIGHT = {
  /** Strongest a light pool gets at full night (0–1). v0.12: 0.85. */
  maxAlpha: 0.55,
  /** How dark full night is (alpha of the blue night layer). v0.12: 0.5. */
  darkAlpha: 0.56,
  /** Size of each light pool (the glow texture is 64 px across). v0.12: 2.6, 2, 0.8, 1.6. */
  lanternScale: 1.9,
  brazierScale: 1.5,
  windowScale: 0.65,
  torchScale: 1.2,
  /** The small flame glow on every lamp and brazier, day and night. v0.12: 0.7 alpha, scale 1.4 and 1.1. */
  flameAlpha: 0.35,
  flameScale: { lantern: 0.85, brazier: 0.75 },
  /** Lamps indoors (always on). v0.12: 0.6. */
  indoorAlpha: 0.45,
} as const;
