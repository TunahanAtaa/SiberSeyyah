/**
 * utils/graphEngine.js
 * --------------------
 * Force-directed attack graph fizik motoru.
 * Pure JS modülü — React bileşeninden çağrılır.
 */

// ── Sabitler ──
const NODE_R = 22;
const ROOT_R = 28;
const REPULSE = 800; // kullanılmıyor, gelecekte çakışma önleme için gerekirse
const SPRING_K = 0.08; // kullanılmıyor, gelecekte çakışma önleme için gerekirse
const SPRING_L = 90; // kullanılmıyor, gelecekte çakışma önleme için gerekirse
const RING_SPACING = 90;
const DAMP = 0.82; // kullanılmıyor, gelecekte çakışma önleme için gerekirse
const MAX_V = 6; // kullanılmıyor, gelecekte çakışma önleme için gerekirse

const PALETTE = {
  root: { fill: "#0284C7", stroke: "#00C2FF", text: "#E5EEF9" },
  dir: { fill: "#1e2a3a", stroke: "#334155", text: "#94a3b8" },
  get: { fill: "#1e293b", stroke: "#3b82f6", text: "#93c5fd" },
  post: { fill: "#1a2e1e", stroke: "#22c55e", text: "#86efac" },
  put: { fill: "#2a1f0e", stroke: "#f59e0b", text: "#fcd34d" },
  ws: { fill: "#1e1b3a", stroke: "#8b5cf6", text: "#c4b5fd" },
  vuln: { fill: "#2d0a0a", stroke: "#ef4444", text: "#fca5a5" },
};

/**
 * Factory fonksiyonu — yeni bir graph engine instance oluşturur.
 * @returns {Object} { init, reset, resize, addEndpoint, markVuln, tick }
 */
export function createGraphEngine() {
  let canvas = null;
  let ctx = null;
  let nodes = [];
  let edges = [];
  let nodeMap = {};
  let rafId = null;
  let rootUrl = null;
  let W = 0;
  let H = 0;
  let camX = 0, camY = 0, camZoom = 1;
  const MIN_ZOOM = 0.3, MAX_ZOOM = 3;
  let userInteracted = false;
  let baseZoom = 1; // fitToView'ın son ayarladığı referans zoom seviyesi

  // ── Dahili node ekleme ──
  function _addNode(key, label, x, y, depth, method) {
    if (nodeMap[key] !== undefined) return nodeMap[key];
    const idx = nodes.length;
    nodes.push({
      id: key,
      label,
      x: x,
      y: y,
      targetX: x,
      targetY: y,
      vx: 0,
      vy: 0,
      depth,
      method,
      vuln: false,
      pulseT: 0,
      childCount: 0,
      baseAngle: 0,
    });
    nodeMap[key] = idx;
    return idx;
  }

  // ── Fizik adımı ──
  function _physics() {
    for (const n of nodes) {
      if (n.id === "root") {
        n.x = W / 2;
        n.y = H / 2;
        continue;
      }
      // Hedef pozisyona yumuşak geçiş (lerp)
      n.x += (n.targetX - n.x) * 0.12;
      n.y += (n.targetY - n.y) * 0.12;
      if (n.vuln) n.pulseT = (n.pulseT + 0.05) % (Math.PI * 2);
    }
  }

  // ── Render ──
  function _draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-W / 2 + camX, -H / 2 + camY);

    // Kenarlar
    for (const e of edges) {
      const a = nodes[e.from],
        b = nodes[e.to];
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = b.vuln
        ? "rgba(239,68,68,0.35)"
        : "rgba(99,102,241,0.25)";
      ctx.lineWidth = 1.5 / baseZoom;
      ctx.setLineDash(b.depth > 1 ? [4, 3] : []);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Node'lar
    for (const n of nodes) {
      const r = (n.id === "root" ? ROOT_R : NODE_R) / baseZoom;
      const pal = n.vuln
        ? PALETTE.vuln
        : n.id === "root"
          ? PALETTE.root
          : n.method === "DIR"
            ? PALETTE.dir
            : n.method === "GET"
              ? PALETTE.get
              : n.method === "POST"
                ? PALETTE.post
                : n.method === "PUT"
                  ? PALETTE.put
                  : n.method === "WS"
                    ? PALETTE.ws
                    : PALETTE.dir;

      // Vuln pulse
      if (n.vuln) {
        const glowR = r + 8 + Math.sin(n.pulseT) * 5;
        const grd = ctx.createRadialGradient(
          n.x,
          n.y,
          r * 0.5,
          n.x,
          n.y,
          glowR
        );
        grd.addColorStop(0, "rgba(239,68,68,0.35)");
        grd.addColorStop(1, "rgba(239,68,68,0)");
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      }

      // Node daire
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = pal.fill;
      ctx.fill();
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = (n.id === "root" ? 2.5 : 1.5) / baseZoom;
      ctx.stroke();

      // Method etiketi
      if (n.id !== "root" && n.method !== "DIR") {
        ctx.font = `bold ${7 / baseZoom}px JetBrains Mono, monospace`;
        ctx.fillStyle = pal.stroke;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(n.method, n.x, n.y - r + 4);
      }

      // Altındaki etiket
      ctx.font =
        n.id === "root"
          ? `bold ${10 / baseZoom}px Inter, sans-serif`
          : `${9 / baseZoom}px JetBrains Mono, monospace`;
      ctx.fillStyle = pal.text;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const maxW = 80;
      let lbl = n.label;
      if (ctx.measureText(lbl).width > maxW) lbl = lbl.slice(0, 10) + "…";
      ctx.fillText(lbl, n.x, n.y + r + 4);
    }

    ctx.restore();
  }

  // ── Animasyon tick ──
  function _tick() {
    _physics();
    _draw();
    rafId = requestAnimationFrame(_tick);
  }

  // ── Public API ──

  function init(canvasEl, targetUrl) {
    canvas = canvasEl;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    nodes = [];
    edges = [];
    nodeMap = {};
    rootUrl = targetUrl;
    baseZoom = 1;

    resize();

    const rootLabel = (() => {
      try {
        return new URL(targetUrl).host;
      } catch {
        return targetUrl;
      }
    })();
    _addNode("root", rootLabel, W / 2, H / 2, 0, "ROOT");

    if (rafId) cancelAnimationFrame(rafId);
    _tick();
  }

  function reset() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    nodes = [];
    edges = [];
    nodeMap = {};
    rootUrl = null;
    userInteracted = false;
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const oldW = W;
    const oldH = H;
    W = rect.width || canvas.offsetWidth || 400;
    H = rect.height || canvas.offsetHeight || 300;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); // önceki scale'i sıfırla
      ctx.scale(dpr, dpr);
    }
    if (nodes[0]) {
      nodes[0].x = W / 2;
      nodes[0].y = H / 2;
      nodes[0].targetX = W / 2;
      nodes[0].targetY = H / 2;
    }
    
    if (oldW > 0 && oldH > 0 && (oldW !== W || oldH !== H)) {
      for (let i = 1; i < nodes.length; i++) {
        nodes[i].targetX = (nodes[i].targetX / oldW) * W;
        nodes[i].targetY = (nodes[i].targetY / oldH) * H;
      }
    }
  }

  function addEndpoint(ep) {
    if (!canvas || nodes.length === 0) return;

    let pathname;
    try {
      pathname = new URL(ep.url).pathname;
    } catch {
      pathname = ep.url;
    }

    const parts = pathname
      .replace(/^\//, "")
      .split("/")
      .filter(Boolean);

    let parentKey = "root";
    let parentNode = nodes[0];
    let depth = 1;

    // Yol segmentlerini yürü / oluştur
    for (let i = 0; i < parts.length - 1; i++) {
      const segKey = parts.slice(0, i + 1).join("/");
      const segLabel = "/" + parts[i];
      if (nodeMap[segKey] === undefined) {
        const childIndex = parentNode.childCount;
        parentNode.childCount++;

        let angle;
        if (depth === 1) {
          const totalChildrenAtDepth1 = 8;
          angle = (childIndex / totalChildrenAtDepth1) * 2 * Math.PI;
        } else {
          const angleStep = Math.PI / 6;
          const toplamAci = Math.PI / 1.5;
          angle = parentNode.baseAngle + (childIndex * angleStep) - (toplamAci / 2);
        }

        const radius = depth * RING_SPACING;
        const px = (W / 2) + radius * Math.cos(angle);
        const py = (H / 2) + radius * Math.sin(angle);

        const idx = _addNode(segKey, segLabel, px, py, depth, "DIR");
        nodes[idx].baseAngle = angle;
        edges.push({ from: nodeMap[parentKey], to: idx });
      }
      parentKey = segKey;
      parentNode = nodes[nodeMap[segKey]];
      depth++;
    }

    // Yaprak node
    const leafSegment = parts[parts.length - 1];
    const leafKey =
      parts.length > 0
        ? parts.join("/") + "::" + ep.method
        : "root::" + ep.method;
    const leafLabel = parts.length > 0 ? "/" + leafSegment : "/";

    if (nodeMap[leafKey] === undefined) {
      const childIndex = parentNode.childCount;
      parentNode.childCount++;

      let angle;
      if (depth === 1) {
        const totalChildrenAtDepth1 = 8;
        angle = (childIndex / totalChildrenAtDepth1) * 2 * Math.PI;
      } else {
        const angleStep = Math.PI / 6;
        const toplamAci = Math.PI / 1.5;
        angle = parentNode.baseAngle + (childIndex * angleStep) - (toplamAci / 2);
      }

      const radius = depth * RING_SPACING;
      const px = (W / 2) + radius * Math.cos(angle);
      const py = (H / 2) + radius * Math.sin(angle);

      const idx = _addNode(leafKey, leafLabel, px, py, depth, ep.method);
      nodes[idx].baseAngle = angle;
      edges.push({ from: nodeMap[parentKey], to: idx });
    }

    // Risk boyama
    const targetNode = nodes[nodeMap[leafKey]];
    if (
      targetNode &&
      (ep.risk_level === "high" ||
        ep.risk_level === "critical" ||
        ep.status === "vulnerable")
    ) {
      targetNode.vuln = true;
    }
  }

  function markVuln(url) {
    let pathname;
    try {
      pathname = new URL(url).pathname;
    } catch {
      pathname = url;
    }
    const parts = pathname
      .replace(/^\//, "")
      .split("/")
      .filter(Boolean);
    const key = parts.join("/");
    Object.keys(nodeMap).forEach((k) => {
      if (k.startsWith(key)) nodes[nodeMap[k]].vuln = true;
    });
  }

  function zoomBy(delta, centerX, centerY) {
    userInteracted = true;
    const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, camZoom * (1 - delta * 0.001)));
    camZoom = newZoom;
  }

  function panBy(dx, dy) {
    userInteracted = true;
    camX += dx / camZoom;
    camY += dy / camZoom;
  }

  function fitToView() {
    if (userInteracted) return;
    // Tüm node'ları kapsayacak bounding box hesapla
    if (nodes.length === 0) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    }
    const graphW = maxX - minX + 100; // padding
    const graphH = maxY - minY + 100;
    const zoomX = W / graphW;
    const zoomY = H / graphH;
    camZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.min(zoomX, zoomY) * 0.85));
    baseZoom = camZoom;
    camX = (W / 2) - (minX + maxX) / 2;
    camY = (H / 2) - (minY + maxY) / 2;
  }

  return { init, reset, resize, addEndpoint, markVuln, zoomBy, panBy, fitToView };
}
