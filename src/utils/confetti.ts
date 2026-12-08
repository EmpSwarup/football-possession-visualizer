import confetti from 'canvas-confetti';

/**
 * Triggers full-screen celebratory confetti with team colors for a goal
 */
export function triggerGoalCelebration(teamColor: string, secondaryColor?: string) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = [teamColor, secondaryColor || '#ffffff', '#ffd700', '#00e5ff', '#ff3366'];

  // Left & Right Cannons blast
  confetti({
    particleCount: 70,
    angle: 60,
    spread: 70,
    origin: { x: 0.05, y: 0.75 },
    colors,
    ticks: 250,
    gravity: 0.9,
    scalar: 1.15,
  });

  confetti({
    particleCount: 70,
    angle: 120,
    spread: 70,
    origin: { x: 0.95, y: 0.75 },
    colors,
    ticks: 250,
    gravity: 0.9,
    scalar: 1.15,
  });

  // Secondary center firework blast after 180ms
  setTimeout(() => {
    confetti({
      particleCount: 110,
      spread: 120,
      origin: { x: 0.5, y: 0.45 },
      colors,
      ticks: 300,
      gravity: 0.8,
      scalar: 1.3,
    });
  }, 180);

  // Star shapes blast after 350ms
  setTimeout(() => {
    confetti({
      particleCount: 50,
      spread: 90,
      shapes: ['star', 'circle'],
      origin: { x: 0.5, y: 0.35 },
      colors: ['#ffd700', '#ffffff', teamColor],
      ticks: 200,
      gravity: 0.7,
      scalar: 1.4,
    });
  }, 350);
}
