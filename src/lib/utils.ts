import type { Point } from './types';

export const WORLD_WIDTH = 1400;
export const WORLD_HEIGHT = 900;
export const MIN_WORLD_WIDTH = 800;
export const MIN_WORLD_HEIGHT = 600;
export const DEFAULT_VIEWPORT = {
  x: 80,
  y: 90,
  zoom: 1
};

export function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function midpoint(a: Point, b: Point): Point {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2
  };
}

export function getSmoothPath(points: Point[], closed = false): string {
  if (points.length === 0) {
    return '';
  }

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  const basePoints = closed ? [...points, points[0], points[1]] : points;
  let path = `M ${basePoints[0].x} ${basePoints[0].y}`;

  for (let index = 0; index < basePoints.length - 2; index += 1) {
    const current = basePoints[index];
    const next = basePoints[index + 1];
    const nextNext = basePoints[index + 2];
    const control = next;
    const target = midpoint(next, nextNext);

    if (index === 0 && !closed) {
      path += ` Q ${control.x} ${control.y} ${target.x} ${target.y}`;
    } else {
      path += ` T ${target.x} ${target.y}`;
    }

    if (!closed && index === basePoints.length - 3) {
      path += ` T ${nextNext.x} ${nextNext.y}`;
    }

    current;
  }

  if (closed) {
    path += ' Z';
  }

  return path;
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function toHexWithAlpha(hex: string, opacity: number): string {
  const normalized = hex.replace('#', '');

  if (normalized.length !== 6) {
    return hex;
  }

  const alpha = Math.round(clamp(opacity, 0, 1) * 255)
    .toString(16)
    .padStart(2, '0');

  return `#${normalized}${alpha}`;
}

export function deepClone<T>(value: T): T {
  return structuredClone(value);
}

export function getPolygonPath(points: Point[], closed = false): string {
  if (points.length === 0) {
    return '';
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 1; index < points.length; index += 1) {
    path += ` L ${points[index].x} ${points[index].y}`;
  }

  if (closed) {
    path += ' Z';
  }

  return path;
}

export function buildRectanglePoints(start: Point, end: Point): Point[] {
  return [
    { x: start.x, y: start.y },
    { x: end.x, y: start.y },
    { x: end.x, y: end.y },
    { x: start.x, y: end.y }
  ];
}

export function buildCirclePoints(center: Point, edge: Point, segments = 28): Point[] {
  const radius = Math.max(12, distance(center, edge));

  return Array.from({ length: segments }, (_, index) => {
    const angle = (Math.PI * 2 * index) / segments;

    return {
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius
    };
  });
}

export function rgbFromHex(hex: string): { r: number; g: number; b: number } {
  const normalized = hex.replace('#', '');
  const int = Number.parseInt(normalized, 16);

  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255
  };
}

export function rgba(hex: string, opacity: number): string {
  const { r, g, b } = rgbFromHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(opacity, 0, 1)})`;
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function exportSvgAsPng(svg: SVGSVGElement, filename: string): Promise<void> {
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svg);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const nextImage = new Image();
      nextImage.onload = () => resolve(nextImage);
      nextImage.onerror = () => reject(new Error('Unable to load map SVG'));
      nextImage.src = url;
    });

    const { width, height } = svg.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * 2));
    canvas.height = Math.max(1, Math.round(height * 2));

    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas context unavailable');
    }

    context.scale(2, 2);
    context.drawImage(image, 0, 0, width, height);

    const pngUrl = canvas.toDataURL('image/png');
    const anchor = document.createElement('a');
    anchor.href = pngUrl;
    anchor.download = filename;
    anchor.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
