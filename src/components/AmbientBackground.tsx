import { useEffect, useRef } from "react";

export function AmbientBackground({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let raf = 0;
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      context.clearRect(0, 0, width, height);

      const t = frame / 60;
      const glow = context.createRadialGradient(
        width * (0.2 + Math.sin(t * 0.15) * 0.05),
        height * 0.1,
        20,
        width * 0.25,
        height * 0.2,
        width * 0.55,
      );
      glow.addColorStop(0, `${accent}22`);
      glow.addColorStop(1, "transparent");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      const glow2 = context.createRadialGradient(
        width * 0.85,
        height * (0.15 + Math.cos(t * 0.12) * 0.04),
        10,
        width * 0.8,
        height * 0.25,
        width * 0.4,
      );
      glow2.addColorStop(0, `${accent}18`);
      glow2.addColorStop(1, "transparent");
      context.fillStyle = glow2;
      context.fillRect(0, 0, width, height);

      context.fillStyle = "rgba(255,255,255,0.07)";
      const gap = 28;
      const offset = reduce ? 0 : (t * 6) % gap;
      for (let x = -gap; x < width + gap; x += gap) {
        for (let y = -gap; y < height + gap; y += gap) {
          context.beginPath();
          context.arc(x + offset * 0.15, y + offset * 0.08, 0.8, 0, Math.PI * 2);
          context.fill();
        }
      }

      if (!reduce && running) {
        frame += 1;
        raf = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
