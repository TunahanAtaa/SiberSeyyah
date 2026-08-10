/**
 * components/landing/SwarmCanvas.jsx
 * -----------------------------------
 * Generative particle swarm Canvas animasyonu.
 * 240Hz uyumlu delta-time fizik motoru.
 */

import React, { useRef, useEffect } from "react";

const PARTICLE_COUNT = 150;
const CONNECTION_DISTANCE = 85;
const TARGET_DT = 1000 / 60; // ~16.67ms referans kare

function lerp(a, b, t) {
  return a + (b - a) * t;
}

class Particle {
  constructor(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.vx = (Math.random() - 0.5) * 1.6;
    this.vy = (Math.random() - 0.5) * 1.6;
    this.tvx = this.vx;
    this.tvy = this.vy;
    this.size = Math.random() * 2 + 0.8;
    this.alpha = Math.random() * 0.5 + 0.4;
  }

  update(dt, mouse, dissolving, w, h) {
    const nd = dt / TARGET_DT;

    if (dissolving) {
      const cx = w / 2;
      const cy = h / 2;
      const dx = this.x - cx;
      const dy = this.y - cy;
      this.vx += dx * 0.015 * nd;
      this.vy += dy * 0.015 * nd;
      this.x += this.vx * nd;
      this.y += this.vy * nd;
      this.alpha *= Math.pow(0.85, nd);
      return;
    }

    // Mouse çekimi
    if (mouse.active && mouse.x !== null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const maxDist = 350;
      if (dist < maxDist) {
        const force = (maxDist - dist) / maxDist;
        this.tvx += (dx / dist) * force * 0.6 * nd;
        this.tvy += (dy / dist) * force * 0.6 * nd;
      }
    }

    // Rastgele drift
    this.tvx += (Math.random() - 0.5) * 0.15 * nd;
    this.tvy += (Math.random() - 0.5) * 0.15 * nd;

    // Lerp
    const lerpFactor = Math.min(1, 0.18 * nd);
    this.vx = lerp(this.vx, this.tvx, lerpFactor);
    this.vy = lerp(this.vy, this.tvy, lerpFactor);

    // Sürtünme
    const friction = Math.pow(0.94, nd);
    this.tvx *= friction;
    this.tvy *= friction;

    // Hız sınırı
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const maxSpeed = 5.0;
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }

    // Jitter + hareket
    this.x += this.vx * nd + (Math.random() - 0.5) * 1.5 * nd;
    this.y += this.vy * nd + (Math.random() - 0.5) * 1.5 * nd;

    // Sınırdan sekme
    if (this.x < 0 || this.x > w) { this.vx *= -1; this.tvx *= -1; }
    if (this.y < 0 || this.y > h) { this.vy *= -1; this.tvy *= -1; }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(224, 242, 254, ${this.alpha})`;
    ctx.fill();
  }
}

export default function SwarmCanvas({ dissolving = false }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: null, y: null, active: false });
  const lastTsRef = useRef(null);
  const rafRef = useRef(null);
  const dissolvingRef = useRef(dissolving);

  // dissolving prop değişikliğini ref'e yansıt (animasyon loop'u içinde erişmek için)
  useEffect(() => {
    dissolvingRef.current = dissolving;
  }, [dissolving]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // GPU hints
    canvas.style.willChange = "transform, opacity";
    canvas.style.transform = "translateZ(0)";
    canvas.style.backfaceVisibility = "hidden";

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Parçacıkları oluştur
    const pts = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pts.push(new Particle(canvas.width, canvas.height));
    }
    particlesRef.current = pts;

    // Mouse tracking
    function onMouseMove(e) {
      mouseRef.current = { x: e.clientX, y: e.clientY, active: true };
    }
    function onMouseLeave() {
      mouseRef.current = { x: null, y: null, active: false };
    }
    // Landing'in parent'ı dinleyecek; burada canvas'ın kendi parent'ını dinliyoruz
    const parent = canvas.parentElement;
    parent.addEventListener("mousemove", onMouseMove);
    parent.addEventListener("mouseleave", onMouseLeave);

    // Animasyon loop
    function animate(timestamp) {
      if (lastTsRef.current === null) lastTsRef.current = timestamp;
      const dt = Math.min(timestamp - lastTsRef.current, 100);
      lastTsRef.current = timestamp;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pts = particlesRef.current;
      const mouse = mouseRef.current;
      const isDiss = dissolvingRef.current;

      pts.forEach((p) => p.update(dt, mouse, isDiss, canvas.width, canvas.height));

      // Bağlantı çizgileri
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < CONNECTION_DISTANCE) {
            ctx.beginPath();
            let lineAlpha = 1 - distance / CONNECTION_DISTANCE;
            if (isDiss) lineAlpha *= Math.pow(pts[i].alpha, 2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
        pts[i].draw(ctx);
      }

      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      parent.removeEventListener("mousemove", onMouseMove);
      parent.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="swarm-canvas"
    />
  );
}
