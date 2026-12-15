/** Creates a short sakura petal burst inside #kk-sakura, respecting reduced motion. */
export function sakuraBurst(count = 16) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.getElementById('kk-sakura');
  if (!layer) return;

  for (let i = 0; i < count; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty('--drift', `${Math.random() * 220 - 110}px`);
    petal.style.animationDelay = `${Math.random() * 0.5}s`;
    petal.style.animationDuration = `${3.2 + Math.random() * 1.8}s`;
    petal.style.transform = `scale(${0.7 + Math.random() * 0.7})`;
    layer.appendChild(petal);
    window.setTimeout(() => petal.remove(), 6000);
  }
}
