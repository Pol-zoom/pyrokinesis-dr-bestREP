import { useEffect, useRef } from "react";

type Props = { intensity?: number };

export default function MatrixBackground({ intensity = 1 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    const fontSize = 14;
    const chars = "01アイウエオカキクケコサシスセソ<>/{}[]#$%+-";
    let drops: number[] = [];
    let speeds: number[] = [];
    let brightness: number[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.ceil(width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));
      speeds = Array.from({ length: columns }, () => 0.35 + Math.random() * 1.2);
      brightness = Array.from({ length: columns }, () => Math.random());
    };

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      if (time - last < 32) return;
      last = time;

      ctx.fillStyle = `rgba(8, 6, 16, ${intensity > 1 ? 0.11 : 0.16})`;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px "Share Tech Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * fontSize;
        const x = i * fontSize;
        const char = chars[Math.floor(Math.random() * chars.length)];
        const bright = Math.random() > 0.975;

        ctx.fillStyle = bright
          ? "#ffffff"
          : brightness[i] > 0.65 ? "#d8a8ff" : "#8736c7";
        ctx.shadowColor = bright ? "#ffffff" : "#a855f7";
        ctx.shadowBlur = bright ? 18 : 7;
        ctx.globalAlpha = (0.28 + brightness[i] * 0.5) * intensity;
        ctx.fillText(char, x, y);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        drops[i] += speeds[i] * (intensity > 1 ? 2.8 : 1.45);
        if (y > height && Math.random() > 0.975) {
          drops[i] = -Math.random() * 35;
          speeds[i] = 0.35 + Math.random() * 1.2;
          brightness[i] = Math.random();
        }
      }
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="matrix-canvas" aria-hidden="true" />;
}
