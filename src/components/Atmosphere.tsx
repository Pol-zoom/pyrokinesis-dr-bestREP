import { useEffect, useRef } from "react";

export default function Atmosphere() {
  const glowRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        glowRef.current?.style.setProperty("--mx", `${event.clientX}px`);
        glowRef.current?.style.setProperty("--my", `${event.clientY}px`);
        gridRef.current?.style.setProperty("--gx", `${(event.clientX / innerWidth - .5) * 15}px`);
        gridRef.current?.style.setProperty("--gy", `${(event.clientY / innerHeight - .5) * 10}px`);
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <>
      <div className="mouse-glow" ref={glowRef} />
      <div className="cyber-grid" ref={gridRef} />
      <div className="light-rays"><i /><i /><i /><i /></div>
      <div className="particle-field" aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => (
          <span key={i} style={{
            "--x": `${(i * 37.7) % 100}%`,
            "--delay": `${(i % 17) * -0.8}s`,
            "--duration": `${7 + (i % 9)}s`,
            "--size": `${1 + (i % 3)}px`,
          } as React.CSSProperties} />
        ))}
      </div>
      <div className="hud-corners" aria-hidden="true">
        <span>SYS://pyrokinesis-dr-bestREPERP</span><span>ENCRYPTION ACTIVE</span>
        <span>VISUAL ENGINE / 2.0</span><span>VIOLET PROTOCOL</span>
      </div>
      <div className="edge-glow" />
    </>
  );
}
