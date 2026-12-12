/**
 * One entrance contract for every visual element in a scene.
 * Motion/transition/background are selected once per scene; only the start
 * time is staggered by element index. All elements share one easing curve,
 * axis, direction, distance and settle duration.
 */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const easeOutCubic = (value) => 1 - Math.pow(1 - clamp(value, 0, 1), 3);

export function getGroupEntrance({
  elapsedMs = 0,
  index = 0,
  count = 1,
  durationMs = 420,
  staggerMs = 55,
  motion = {}
} = {}) {
  const delay = Math.max(0, index) * Math.max(0, staggerMs);
  const progress = easeOutCubic((elapsedMs - delay) / Math.max(1, durationMs));
  const axis = motion.axis || "y";
  const distance = Number(motion.distance ?? (axis === "y" ? 42 : axis === "x" ? 64 : 0));
  const from = Number(motion.from ?? (axis === "scale" || axis === "tracking" ? 0.88 : 1));
  const to = Number(motion.to ?? 1);
  const scale = axis === "scale" ? from + (to - from) * progress
    : axis === "tracking" ? 0.94 + 0.06 * progress : 1;
  const translateX = axis === "x" ? distance * (1 - progress) : 0;
  const translateY = axis === "y" ? distance * (1 - progress) : 0;
  const configuredBlur = Math.max(0, Number(motion.blurPx || 0));
  return {
    index,
    count,
    progress,
    opacity: progress,
    translateX,
    translateY,
    scale,
    blurPx: configuredBlur * (1 - progress)
  };
}
