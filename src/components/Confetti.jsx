import { useRef, useEffect } from "react";

export default function Confetti({ active }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!active || !ref.current) return;
    const cv = ref.current;
    const ctx = cv.getContext("2d");
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#f87171"];
    const pp = Array.from({ length: 150 }, () => ({
      x: Math.random() * cv.width,
      y: -20,
      r: Math.random() * 7 + 3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: (Math.random() - 0.5) * 5,
      vy: Math.random() * 5 + 2,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 10,
      life: 1,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      pp.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.007;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      });
      if (pp.some((p) => p.life > 0)) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return active ? (
    <canvas ref={ref} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }} />
  ) : null;
}
