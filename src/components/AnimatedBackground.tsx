/**
 * Decorative backdrop behind every screen: three soft brand-coloured glows drifting slowly,
 * over a faint, slowly sliding pattern of eight-point stars (the logo's shape).
 * Pure CSS animation on transforms only, so it stays cheap; disabled under prefers-reduced-motion.
 */
export function AnimatedBackground() {
  return (
    <div className="bg-anim" aria-hidden="true">
      <span className="bg-anim__glow bg-anim__glow--1" />
      <span className="bg-anim__glow bg-anim__glow--2" />
      <span className="bg-anim__glow bg-anim__glow--3" />
      <div className="bg-anim__pattern">
        <span />
      </div>
    </div>
  );
}
