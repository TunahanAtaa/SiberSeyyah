/**
 * components/dashboard/AttackGraph.jsx
 * --------------------------------------
 * Force-directed saldırı grafiği canvas bileşeni.
 */

import React, { useRef, useEffect } from "react";
import { createGraphEngine } from "../../utils/graphEngine";

export default function AttackGraph({ endpoints, rootUrl, visible }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const processedCountRef = useRef(0);

  // Engine'i başlat / sıfırla
  useEffect(() => {
    if (!rootUrl) return;

    const engine = createGraphEngine();
    engineRef.current = engine;
    processedCountRef.current = 0;

    if (canvasRef.current) {
      engine.init(canvasRef.current, rootUrl);
    }

    // Kapsayıcının boyutu HER değiştiğinde (panel büyütme dahil) resize çağır
    let resizeObserver;
    if (canvasRef.current?.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        engine.resize();
      });
      resizeObserver.observe(canvasRef.current.parentElement);
    }

    return () => {
      engine.reset();
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [rootUrl]);

  // Yeni endpoint'ler geldiğinde ekle
  useEffect(() => {
    if (!engineRef.current) return;
    const engine = engineRef.current;
    const alreadyProcessed = processedCountRef.current;

    for (let i = alreadyProcessed; i < endpoints.length; i++) {
      engine.addEndpoint(endpoints[i]);
    }
    processedCountRef.current = endpoints.length;
    
    // Auto-fit to view when new endpoints arrive
    engine.fitToView();
  }, [endpoints]);

  // Görünürlük değiştiğinde otomatik sığdır
  useEffect(() => {
    if (visible && engineRef.current) {
      engineRef.current.resize();
      engineRef.current.fitToView();
    }
  }, [visible]);

  // Zoom ve Pan etkileşimleri
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const handleWheel = (e) => {
      e.preventDefault();
      if (engineRef.current) {
        engineRef.current.zoomBy(e.deltaY, e.offsetX, e.offsetY);
      }
    };

    const handleMouseDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = "grabbing";
    };

    const handleMouseMove = (e) => {
      if (!isDragging || !engineRef.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      engineRef.current.panBy(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handleMouseUp = () => {
      isDragging = false;
      canvas.style.cursor = "grab";
    };

    // Varsayılan imleç stili
    canvas.style.cursor = "grab";

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    canvas.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      canvas.removeEventListener("wheel", handleWheel);
      canvas.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  return (
    <div className="attack-graph-container">
      <canvas ref={canvasRef} className="attack-graph-canvas" />
      {endpoints.length === 0 && (
        <div className="graph-empty-hint">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.2"
          >
            <circle cx="12" cy="5" r="2" />
            <circle cx="5" cy="19" r="2" />
            <circle cx="19" cy="19" r="2" />
            <line x1="12" y1="7" x2="5" y2="17" />
            <line x1="12" y1="7" x2="19" y2="17" />
          </svg>
          <span>Tarama başlatıldığında harita oluşur</span>
        </div>
      )}
    </div>
  );
}
