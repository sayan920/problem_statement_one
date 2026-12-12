"use client";

import { useEffect, useRef } from "react";
import Matter from "matter-js";

interface ClutterBlockSpec {
  label: string;
  bg: string;
  fg: string;
  w: number;
  h: number;
}

const CLUTTER_BLOCKS: ClutterBlockSpec[] = [
  { label: "WhatsApp Brief v9", bg: "#D7FF3F", fg: "#121212", w: 148, h: 36 },
  { label: "Agency Retainer", bg: "#FF2E3B", fg: "#FFF7EC", w: 138, h: 36 },
  { label: "Generic AI Copy", bg: "#FFFFFF", fg: "#121212", w: 136, h: 36 },
  { label: "6-Week Shoot", bg: "#121212", fg: "#FFF7EC", w: 122, h: 34 },
  { label: "Revision #14", bg: "#FF6B4A", fg: "#121212", w: 114, h: 34 },
  { label: "Old Brand Deck", bg: "#F6E9D5", fg: "#121212", w: 132, h: 34 },
  { label: "Make It Viral pls", bg: "#2952FF", fg: "#FFF7EC", w: 140, h: 34 },
];

export function GravityDropCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = container.clientWidth || 390;
    const height = container.clientHeight || 200;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      ctx.save();
      ctx.scale(dpr, dpr);
      CLUTTER_BLOCKS.slice(0, 5).forEach((spec, idx) => {
        const x = 16 + (idx % 2) * 168 + (idx === 4 ? 72 : 0);
        const y = height - 46 - Math.floor(idx / 2) * 44;
        drawBrutalBlock(ctx, x + spec.w / 2, y, spec.w, spec.h, 0, spec);
      });
      ctx.restore();
      return;
    }

    const { Engine, World, Bodies, Mouse, MouseConstraint, Runner, Events } =
      Matter;

    const engine = Engine.create({
      gravity: { x: 0, y: 1.05, scale: 0.001 },
    });

    const wallThickness = 40;
    const floor = Bodies.rectangle(
      width / 2,
      height + wallThickness / 2 - 4,
      width + 80,
      wallThickness,
      { isStatic: true, restitution: 0.35 }
    );
    const leftWall = Bodies.rectangle(
      -wallThickness / 2,
      height / 2,
      wallThickness,
      height * 3,
      { isStatic: true }
    );
    const rightWall = Bodies.rectangle(
      width + wallThickness / 2,
      height / 2,
      wallThickness,
      height * 3,
      { isStatic: true }
    );

    const bodies = CLUTTER_BLOCKS.map((spec, idx) => {
      const clampedW = Math.min(spec.w, width * 0.44);
      const startX =
        40 + ((idx * 67) % Math.max(80, width - clampedW - 20)) + clampedW / 2;
      const startY = -30 - idx * 44;
      const body = Bodies.rectangle(startX, startY, clampedW, spec.h, {
        restitution: 0.42,
        friction: 0.4,
        frictionAir: 0.015,
        angle: ((idx % 2 === 0 ? 1 : -1) * (4 + idx * 2) * Math.PI) / 180,
        chamfer: { radius: 8 },
      });
      return { body, spec: { ...spec, w: clampedW } };
    });

    World.add(engine.world, [
      floor,
      leftWall,
      rightWall,
      ...bodies.map((b) => b.body),
    ]);

    const mouse = Mouse.create(canvas);
    mouse.pixelRatio = dpr;
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.25,
        render: { visible: false },
      },
    });
    World.add(engine.world, mouseConstraint);

    const runner = Runner.create();
    Runner.run(runner, engine);

    const renderFrame = () => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      for (const { body, spec } of bodies) {
        drawBrutalBlock(
          ctx,
          body.position.x,
          body.position.y,
          spec.w,
          spec.h,
          body.angle,
          spec
        );
      }

      ctx.restore();
    };

    Events.on(engine, "afterUpdate", renderFrame);

    return () => {
      Events.off(engine, "afterUpdate", renderFrame);
      Runner.stop(runner);
      World.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[180px] w-full overflow-hidden border-t-2 border-jammie-ink bg-jammie-cream-deep/70"
      aria-label="Interactive marketing clutter pile — flick the blocks with your finger"
    >
      <div className="pointer-events-none absolute left-3 top-2 z-10 flex items-center gap-1.5">
        <span className="inline-block h-2 w-2 rounded-full bg-jammie-red" />
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-jammie-ink/70">
          Flick the agency clutter below
        </span>
      </div>
      <canvas ref={canvasRef} className="block h-full w-full touch-none cursor-grab active:cursor-grabbing" />
    </div>
  );
}

function drawBrutalBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  angle: number,
  spec: ClutterBlockSpec
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const rx = -w / 2;
  const ry = -h / 2;
  const radius = 8;

  // Hard brutalist offset shadow
  ctx.fillStyle = "#121212";
  roundRectPath(ctx, rx + 3, ry + 3, w, h, radius);
  ctx.fill();

  // Main pill body
  ctx.fillStyle = spec.bg;
  roundRectPath(ctx, rx, ry, w, h, radius);
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = "#121212";
  ctx.stroke();

  // Label text
  ctx.fillStyle = spec.fg;
  ctx.font = "700 11.5px 'Space Grotesk', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(spec.label, 0, 0.5, w - 14);

  ctx.restore();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
