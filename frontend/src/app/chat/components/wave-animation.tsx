"use client";

import { useEffect, useRef } from "react";
import styles from "../page.module.css";

export function WaveAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = 360;
    const H = 160;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const ribbons = [
      {
        count: 14, maxWidth: 2.2,
        color: [253, 129, 51] as const,
        baseOpacity: 0.55,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 - Math.sin(t * Math.PI) * 40 + Math.sin(t * Math.PI * 2.5 + time * 0.8 + off * 0.15) * 16 * env + Math.sin(t * Math.PI * 5 + time * 0.4) * 4 * env + off * 2.2 };
        },
      },
      {
        count: 12, maxWidth: 1.8,
        color: [249, 115, 22] as const,
        baseOpacity: 0.5,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 + Math.sin(t * Math.PI * 1.3 + 1.2) * 34 + Math.sin(t * Math.PI * 2 - time * 0.65 + off * 0.12) * 18 * env + Math.cos(t * Math.PI * 3.8 + time * 0.35) * 5 * env + off * 2.0 };
        },
      },
      {
        count: 11, maxWidth: 1.5,
        color: [234, 88, 12] as const,
        baseOpacity: 0.42,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 + Math.cos(t * Math.PI * 1.8 + 0.6) * 28 + Math.sin(t * Math.PI * 3.2 + time * 1.1 + off * 0.1) * 12 * env + Math.sin(t * Math.PI * 6 - time * 0.25) * 3 * env + off * 1.8 };
        },
      },
      {
        count: 10, maxWidth: 1.3,
        color: [251, 146, 60] as const,
        baseOpacity: 0.35,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 - Math.cos(t * Math.PI * 0.8 + 0.4) * 22 + Math.sin(t * Math.PI * 1.6 - time * 0.4 + off * 0.18) * 20 * env + off * 1.6 };
        },
      },
      {
        count: 9, maxWidth: 1.0,
        color: [253, 186, 116] as const,
        baseOpacity: 0.28,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 + Math.sin(t * Math.PI * 0.9 - 0.3) * 18 + Math.cos(t * Math.PI * 2.2 + time * 0.55 + off * 0.22) * 14 * env + off * 1.4 };
        },
      },
      {
        count: 13, maxWidth: 1.6,
        color: [245, 158, 66] as const,
        baseOpacity: 0.3,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 + Math.sin(t * Math.PI * 1.1 + 0.8) * 30 + Math.cos(t * Math.PI * 1.8 + time * 0.7 + off * 0.13) * 15 * env + Math.sin(t * Math.PI * 4.5 - time * 0.3) * 3.5 * env + off * 1.9 };
        },
      },
      {
        count: 10, maxWidth: 1.1,
        color: [220, 100, 30] as const,
        baseOpacity: 0.25,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 - Math.sin(t * Math.PI * 1.5 + 2.0) * 25 + Math.sin(t * Math.PI * 2.8 + time * 0.9 + off * 0.16) * 13 * env + Math.cos(t * Math.PI * 5.5 + time * 0.2) * 2.5 * env + off * 1.5 };
        },
      },
      {
        count: 8, maxWidth: 0.7,
        color: [255, 200, 140] as const,
        baseOpacity: 0.18,
        curve: (t: number, time: number, off: number) => {
          const env = Math.sin(t * Math.PI);
          return { x: t * W, y: H / 2 + Math.cos(t * Math.PI * 2.1 - 0.5) * 20 + Math.sin(t * Math.PI * 3.5 - time * 0.5 + off * 0.2) * 11 * env + off * 1.2 };
        },
      },
    ];

    let time = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const ribbon of ribbons) {
        const center = (ribbon.count - 1) / 2;
        for (let l = 0; l < ribbon.count; l++) {
          const normalizedL = l - center;
          const absNorm = center > 0 ? Math.abs(normalizedL) / center : 0;
          const opacity = ribbon.baseOpacity * (1 - absNorm * 0.7);
          const lineWidth = ribbon.maxWidth * (1 - absNorm * 0.55);
          const [r, g, b] = ribbon.color;
          const grad = ctx.createLinearGradient(0, 0, W, 0);
          grad.addColorStop(0, `rgba(${r},${g},${b},${opacity * 0.05})`);
          grad.addColorStop(0.15, `rgba(${r},${g},${b},${opacity * 0.5})`);
          grad.addColorStop(0.35, `rgba(${r},${g},${b},${opacity * 0.9})`);
          grad.addColorStop(0.5, `rgba(${r},${g},${b},${opacity})`);
          grad.addColorStop(0.65, `rgba(${r},${g},${b},${opacity * 0.9})`);
          grad.addColorStop(0.85, `rgba(${r},${g},${b},${opacity * 0.5})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},${opacity * 0.05})`);
          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = lineWidth;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          const steps = 200;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const { x, y } = ribbon.curve(t, time, normalizedL);
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      time += 0.012;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div className={styles.wave}>
      <canvas ref={canvasRef} className={styles.waveCanvas} />
    </div>
  );
}
