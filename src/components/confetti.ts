const CONFETTI_COLORS = ["#2764af", "#4a8ad8", "#9cc3f0", "#173f75", "#f2b631"];

export function getConfettiOrigin(element: Element) {
  const elementBounds = element.getBoundingClientRect();
  return {
    x: (elementBounds.left + elementBounds.width / 2) / window.innerWidth,
    y: (elementBounds.top + elementBounds.height / 2) / window.innerHeight,
  };
}

export async function burstConfetti(origin: { x: number; y: number }) {
  const { default: confetti } = await import("canvas-confetti");
  await confetti({
    particleCount: 90,
    spread: 75,
    startVelocity: 38,
    origin,
    colors: CONFETTI_COLORS,
    disableForReducedMotion: true,
    zIndex: 60,
  });
}
