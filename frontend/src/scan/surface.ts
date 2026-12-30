/** Keşfedilen sayfa ve API adreslerinden ağaç ve düz liste üretir. */

import type { FindingItem } from "./findings.ts";
import type { Endpoint } from "./protocol.ts";

export interface SurfaceRow {
  id: string;
  /** null: gezilen sayfa */
  method: string | null;
  url: string;
  items: FindingItem[];
}

export interface SurfaceNode {
  id: string;
  label: string;
  methods: string[];
  isPage: boolean;
  items: FindingItem[];
  children: SurfaceNode[];
}

interface Location {
  origin: string;
  segments: string[];
}

/** "#/login" gibi hash yolları da segment sayılır; sorgu ve "#status=" sayılmaz. */
function locate(url: string): Location | null {
  try {
    const { host, pathname, hash } = new URL(url);
    const segments = pathname.split("/").filter(Boolean);
    if (hash.startsWith("#/")) segments.push("#", ...hash.slice(2).split("?")[0]!.split("/").filter(Boolean));
    return { origin: host, segments };
  } catch {
    return null;
  }
}

/** Sorgudan bağımsız adres; bulguyu bulunduğu uç noktayla eşleştirir. */
export function getPlace(url: string): string {
  const location = locate(url);
  return location ? [location.origin, ...location.segments].join("/") : url;
}

const isConfirmed = (item: FindingItem) => item.level !== "untested";

export function buildSurfaceRows(pages: string[], endpoints: Endpoint[], items: FindingItem[]): SurfaceRow[] {
  const byPlace = Map.groupBy(items.filter(isConfirmed), (item) => getPlace(item.result.target.url));
  const toRow = (method: string | null, url: string): SurfaceRow => ({
    id: `${method ?? "PAGE"} ${url}`,
    method,
    url,
    items: byPlace.get(getPlace(url)) ?? [],
  });
  const rows = [...pages.map((url) => toRow(null, url)), ...endpoints.map(({ method, url }) => toRow(method, url))];
  return [...new Map(rows.map((row) => [row.id, row])).values()];
}

/** Tek çocuklu ara yollar birleşir: api → private → report yerine api/private/report. */
function compress(node: SurfaceNode, isRoot = false): SurfaceNode {
  const children = node.children.map((child) => compress(child));
  const only = children[0];
  const isEmpty = !node.isPage && node.methods.length === 0 && node.items.length === 0;
  if (!isRoot && isEmpty && children.length === 1 && only) {
    return { ...only, label: `${node.label}/${only.label}` };
  }
  return { ...node, children };
}

export function buildSurfaceTree(rows: SurfaceRow[]): SurfaceNode[] {
  const roots: SurfaceNode[] = [];

  function child(siblings: SurfaceNode[], id: string, label: string): SurfaceNode {
    let node = siblings.find((entry) => entry.id === id);
    if (!node) {
      node = { id, label, methods: [], isPage: false, items: [], children: [] };
      siblings.push(node);
    }
    return node;
  }

  for (const { method, url, items } of rows) {
    const location = locate(url);
    if (!location) continue;
    let node = child(roots, location.origin, location.origin);
    for (const segment of location.segments) node = child(node.children, `${node.id}/${segment}`, segment);
    if (method === null) node.isPage = true;
    else if (!node.methods.includes(method)) node.methods.push(method);
    node.items = items;
  }
  return roots.map((root) => compress(root, true));
}
