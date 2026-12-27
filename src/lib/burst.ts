export function celebrate(x: number, y: number): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["var(--accent)", "#ffffff", "#f5b942", "#fb7185"];
  for (let i = 0; i < 16; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    const angle = (Math.PI * 2 * i) / 16;
    const distance = 28 + Math.random() * 46;
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.background = colors[i % colors.length] ?? "var(--accent)";
    particle.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    document.body.appendChild(particle);
    window.setTimeout(() => particle.remove(), 720);
  }
}
