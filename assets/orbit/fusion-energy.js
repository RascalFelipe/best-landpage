// Subtle trails follow the rendered icons into the portrait during the merge.
import { projectOrbit } from './professor-loop.js?v=4fe77213518b';
export const TRAIL_LIFETIME = 520;
const trailTones = [[255,189,89], [255,213,147], [242,165,112], [255,229,181], [240,191,125]];
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
// A finite spray travelling along Z: projection, length and width grow together.
// Stable seeds prevent flicker, and the renderer reuses the existing canvas.
const cameraStreaks = Array.from({ length: 24 }, (_, index) => {
  const angle = index * 2.399963 + Math.sin(index * 1.7) * .13;
  return {
    x: Math.cos(angle), y: Math.sin(angle),
    distance: .78 + (index * .371 % 1) * .35,
    delay: (index % 6) * .018,
    duration: .7 + (index % 5) * .045,
    width: .6 + (index % 4) * .16,
    tone: trailTones[index % trailTones.length]
  };
});

function drawCameraBurst(context, { width, height, x, y, radius, release }) {
  if (release < 0 || release > 1.05) return;
  context.shadowBlur = 0;
  for (const streak of cameraStreaks) {
    const t = (release - streak.delay) / streak.duration;
    if (t <= 0 || t >= 1) continue;
    const scale = 1 / (1 - .89 * t);
    const previousScale = 1 / (1 - .89 * Math.max(0, t - .065 - .08 * t));
    const head = radius * streak.distance * scale;
    const tail = radius * streak.distance * previousScale;
    // Fade before the canvas edge, so no ray ends at a rectangular crop.
    const edgeX = (streak.x > 0 ? width - x : x) / Math.max(.001, Math.abs(streak.x));
    const edgeY = (streak.y > 0 ? height - y : y) / Math.max(.001, Math.abs(streak.y));
    const edge = Math.min(edgeX, edgeY) - 8;
    const alpha = smooth(t / .12) * (1 - smooth((t - .72) / .28)) * (1 - smooth((head - edge * .68) / (edge * .32)));
    if (alpha <= .002) continue;
    const hx = streak.x * head, hy = streak.y * head;
    const tx = streak.x * tail, ty = streak.y * tail;
    const halfWidth = streak.width * (.55 + scale * .24);
    const gradient = context.createLinearGradient(tx, ty, hx, hy);
    gradient.addColorStop(0, `rgba(${streak.tone.join(',')},0)`);
    gradient.addColorStop(.4, `rgba(${streak.tone.join(',')},.55)`);
    gradient.addColorStop(1, '#fff9e6');
    // A soft outer stroke and a tapered core replace expensive live blur filters.
    context.globalAlpha = alpha * .13;
    context.strokeStyle = gradient;
    context.lineWidth = halfWidth * 5;
    context.beginPath(); context.moveTo(tx, ty); context.lineTo(hx, hy); context.stroke();
    context.globalAlpha = alpha * .9;
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(tx, ty);
    context.lineTo(hx - streak.y * halfWidth, hy + streak.x * halfWidth);
    context.quadraticCurveTo(hx + streak.x * halfWidth, hy + streak.y * halfWidth, hx + streak.y * halfWidth, hy - streak.x * halfWidth);
    context.closePath(); context.fill();
  }
}
export function createFusionEnergy(diagram) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fusion-energy';
  canvas.setAttribute('aria-hidden', 'true');
  diagram.append(canvas);
  const context = canvas.getContext('2d');
  const tips = trailTones.map(tone => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const ctx = sprite.getContext('2d');
    if (!ctx) return sprite;
    const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, '#fff9eb');
    glow.addColorStop(.12, `rgba(${tone.join(',')},.85)`);
    glow.addColorStop(.4, `rgba(${tone.join(',')},.2)`);
    glow.addColorStop(1, `rgba(${tone.join(',')},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 32, 32);
    return sprite;
  });
  let previousWidth = 0;
  let previousHeight = 0;
  let previousElapsed = 0;
  let rotation = 0;

  function draw({ width, height, x, y, radius, elapsed, now, dots, charge, release }) {
    if (!context) return;
    const density = Math.min(devicePixelRatio || 1, 1.5);
    if (width !== previousWidth || height !== previousHeight) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      previousWidth = width;
      previousHeight = height;
    }
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);
    const fade = release < 0 ? 1 : Math.max(0, 1 - release / 1.35);
    const intensity = Math.min(1, Math.max(0, (elapsed - .15) / .7)) * fade;
    context.save();
    context.translate(x, y);
    context.globalCompositeOperation = 'lighter';
    context.globalAlpha = intensity;

    // A soft atmosphere lets the thin bright edges read as luminous ribbons.
    const haze = context.createRadialGradient(0, 0, radius * .6, 0, 0, radius * 3.2);
    haze.addColorStop(0, '#ffdf7c00');
    haze.addColorStop(.3, `rgba(255,190,74,${.08 + charge * .1})`);
    haze.addColorStop(.6, '#ffb64a09');
    haze.addColorStop(1, '#ffb64a00');
    context.fillStyle = haze;
    context.fillRect(-width, -height, width * 2, height * 2);

    const reach = Math.min(width, height) * .47;
    // Integrate forward motion: fading charge must never rewind the angle.
    rotation += Math.max(0, elapsed - previousElapsed) * (1.4 + charge * .6);
    previousElapsed = elapsed;
    // One continuous cubic curve per trail: no blurred per-frame line segments.
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.shadowBlur = 0;
    for (const dot of dots) {
      const samples = dot.history;
      if (samples.length < 2 || dot.opacity <= 0) continue;
      const tone = trailTones[dot.rank % trailTones.length];
      const first = samples[0], tip = samples.at(-1);
      const path = new Path2D();
      path.moveTo(first.x * width, first.y * width);
      for (let i = 0; i < samples.length - 1; i++) {
        const a = samples[Math.max(0, i - 1)], b = samples[i];
        const c = samples[i + 1], d = samples[Math.min(samples.length - 1, i + 2)];
        path.bezierCurveTo(
          (b.x + (c.x - a.x) / 6) * width, (b.y + (c.y - a.y) / 6) * width,
          (c.x - (d.x - b.x) / 6) * width, (c.y - (d.y - b.y) / 6) * width,
          c.x * width, c.y * width
        );
      }
      const gradient = context.createLinearGradient(first.x * width, first.y * width, tip.x * width, tip.y * width);
      gradient.addColorStop(0, `rgba(${tone.join(',')},0)`);
      gradient.addColorStop(.35, `rgba(${tone.join(',')},.25)`);
      gradient.addColorStop(.75, `rgba(${tone.join(',')},.7)`);
      gradient.addColorStop(1, `rgb(${tone.map(channel => Math.round(channel + (255-channel)*.6)).join(',')})`);
      context.strokeStyle = gradient;
      context.globalAlpha = intensity * dot.opacity * .14;
      context.lineWidth = 3;
      context.stroke(path);
      context.globalAlpha = intensity * dot.opacity * .72;
      context.lineWidth = .85;
      context.stroke(path);
      // Pre-rendered soft tip replaces a shadow-blur operation on every sample.
      context.globalAlpha = intensity * dot.opacity * .8;
      context.drawImage(tips[dot.rank % tips.length], tip.x * width - 10, tip.y * width - 10, 20, 20);
    }

    // Uneven rotating arcs build the energized rim around the portrait.
    context.globalAlpha = intensity * (.12 + charge * .38);
    for (let ring = 0; ring < 2; ring++) {
      context.beginPath();
      const start = rotation + ring * 2.1;
      for (let step = 0; step <= 90; step++) {
        const angle = start + step / 90 * Math.PI * 1.65;
        const ripple = Math.sin(angle * 13 + elapsed * 7) * 1.2;
        const distance = radius * (1.06 + ring * .055) + ripple;
        const px = Math.cos(angle) * distance, py = Math.sin(angle) * distance;
        if (step === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.strokeStyle = ring === 0 ? '#fff9dc' : '#ffd57d';
      context.lineWidth = ring === 0 ? 1.2 : .6;
      context.shadowColor = '#ffbf59';
      context.shadowBlur = 12;
      context.stroke();
    }
    context.shadowBlur = 0;

    for (let spark = 0; spark < 26; spark++) {
      const life = (elapsed * (.24 + spark % 4 * .03) + spark * .618) % 1;
      const angle = spark * 2.4 + rotation * .55 + life * 1.8;
      const distance = radius + (reach - radius) * (1 - life);
      const { x: px, y: py } = projectOrbit(distance, angle);
      context.globalAlpha = intensity * Math.sin(life * Math.PI) * (.18 + charge * .3);
      context.save();
      context.translate(px, py);
      context.rotate(angle + Math.PI / 3);
      context.fillStyle = spark % 3 === 0 ? '#fff9e6' : '#ffd17a';
      context.fillRect(-1, -2, 1.4, spark % 5 === 0 ? 5 : 2.5);
      context.restore();
    }

    if (release >= 0) {
      const wave = Math.min(1, release / .9);
      context.globalAlpha = (1 - wave) ** 2 * .55;
      context.beginPath();
      context.arc(0, 0, radius * (1.1 + wave * 2.8), 0, Math.PI * 2);
      context.lineWidth = 1 + 2 * (1 - wave);
      context.strokeStyle = '#fff0b8';
      context.shadowColor = '#ffbd59';
      context.shadowBlur = 22;
      context.stroke();
    }
    drawCameraBurst(context, { width, height, x, y, radius, release });
    context.restore();
  }

  function clear() {
    context?.clearRect(0, 0, canvas.width, canvas.height);
    previousElapsed = 0;
    rotation = 0;
  }
  return { draw, clear };
}
