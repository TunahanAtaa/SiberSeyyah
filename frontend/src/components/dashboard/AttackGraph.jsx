/**
 * components/dashboard/AttackGraph.jsx
 * --------------------------------------
 * Force-directed saldırı grafiği canvas bileşeni.
 */

import { useRef, useEffect } from "react";
import { Network } from "lucide-react";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import { createGraphEngine } from "../../utils/graphEngine";

export default function AttackGraph({ endpoints, rootUrl, visible, onShowList, t }) {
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

    const handlePointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = "grabbing";
    };

    const handlePointerMove = (e) => {
      if (!isDragging || !engineRef.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      engineRef.current.panBy(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
      canvas.style.cursor = "grab";
    };

    // Varsayılan imleç stili
    canvas.style.cursor = "grab";

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      canvas.removeEventListener("wheel", handleWheel);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  return (
    <div className="grid-backdrop relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} role="img" aria-label={t("graphAlt")} className="absolute inset-0 h-full w-full touch-none" />
      {/* Haritanın metin karşılığı liste görünümüdür; bağlantı klavye odağında görünür */}
      <Button size="sm" onClick={onShowList} className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10 focus:px-3 focus:py-1">
        {t("graphShowList")}
      </Button>
      {endpoints.length === 0 && (
        <div className="pointer-events-none absolute inset-0">
          <EmptyState icon={Network}>{t("graphEmptyHint")}</EmptyState>
        </div>
      )}
    </div>
  );
}
