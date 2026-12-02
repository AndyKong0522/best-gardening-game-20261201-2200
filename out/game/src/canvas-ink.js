import { SIZE } from './almanac.js';

export const NIGHT_GREEN = '#193c36';
const FULL_TURN = Math.PI * 2;

export class CanvasInk {
  constructor(canvas) {
    this.canvas = canvas;
    this.pen = canvas.getContext('2d');
    this.fit();
  }

  fit() {
    const surface = this.canvas;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(surface.clientWidth * density));
    const pixelHeight = Math.max(1, Math.round(surface.clientHeight * density));
    if (surface.width !== pixelWidth) surface.width = pixelWidth;
    if (surface.height !== pixelHeight) surface.height = pixelHeight;
    this.zoom = Math.min(surface.width / SIZE.w, surface.height / SIZE.h);
    this.insetX = (surface.width - SIZE.w * this.zoom) / 2;
    this.insetY = (surface.height - SIZE.h * this.zoom) / 2;
  }

  project(clientX, clientY) {
    const bounds = this.canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return null;
    const x = (clientX - bounds.left) * this.canvas.width / bounds.width;
    const y = (clientY - bounds.top) * this.canvas.height / bounds.height;
    return [(x - this.insetX) / this.zoom, (y - this.insetY) / this.zoom];
  }

  beginFrame() {
    const pen = this.pen;
    pen.resetTransform();
    pen.fillStyle = NIGHT_GREEN;
    pen.fillRect(0, 0, this.canvas.width, this.canvas.height);
    pen.setTransform(this.zoom, 0, 0, this.zoom, this.insetX, this.insetY);
  }

  box(x, y, w, h, tone, radius = 0, edge, thickness = 1) {
    const pen = this.pen;
    pen.beginPath();
    pen.roundRect(x, y, w, h, radius);
    if (tone) {
      pen.fillStyle = tone;
      pen.fill();
    }
    if (edge) this.stroke(edge, thickness);
  }

  oval(x, y, rx, ry, tone, tilt = 0) {
    const pen = this.pen;
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, tilt, 0, FULL_TURN);
    pen.fillStyle = tone;
    pen.fill();
  }

  trace(points) {
    const pen = this.pen;
    pen.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) pen.moveTo(x, y);
      else pen.lineTo(x, y);
    });
  }

  polygon(tone, points) {
    this.trace(points);
    const pen = this.pen;
    pen.closePath();
    pen.fillStyle = tone;
    pen.fill();
  }

  stroke(tone, thickness) {
    const pen = this.pen;
    pen.strokeStyle = tone;
    pen.lineWidth = thickness;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.stroke();
  }

  line(tone, thickness, points) {
    this.trace(points);
    this.stroke(tone, thickness);
  }

  words(value, x, y, size, tone, align = 'left', face = 'system-ui, sans-serif', maxWidth) {
    const pen = this.pen;
    pen.font = `700 ${size}px ${face}`;
    pen.textBaseline = 'middle';
    pen.textAlign = align;
    pen.fillStyle = tone;
    if (maxWidth === undefined) pen.fillText(String(value), x, y);
    else pen.fillText(String(value), x, y, maxWidth);
  }

  stamp(x, y, scale, detail, tilt = 0) {
    const pen = this.pen;
    pen.save();
    pen.translate(x, y);
    pen.rotate(tilt);
    pen.scale(scale, scale);
    try {
      detail();
    } finally {
      pen.restore();
    }
  }
}
