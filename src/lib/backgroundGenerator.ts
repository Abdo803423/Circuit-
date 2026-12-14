/**
 * Generates high-resolution (1920x1080) futuristic deep-navy & electric-cyan
 * background PNGs matching the Black Blue Futuristic Technology Presentation reference.
 */

export interface BackgroundOptions {
  withCenterOrb?: boolean;
  withTopChrome?: boolean;
  activeNav?: 'Overview' | 'Theory' | 'Hardware' | 'Results';
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function renderFuturisticBackgroundDataUrl(options: BackgroundOptions = {}): string {
  const width = 1920;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Deep navy / almost-black gradient base
  const baseGrad = ctx.createLinearGradient(0, 0, width, height);
  baseGrad.addColorStop(0, '#040917');
  baseGrad.addColorStop(0.45, '#07122B');
  baseGrad.addColorStop(1, '#041428');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Ambient cyan & teal glows (matching bottom-right & upper-left soft lighting in reference)
  const glowBR = ctx.createRadialGradient(width * 0.92, height * 0.92, 20, width * 0.92, height * 0.92, 680);
  glowBR.addColorStop(0, 'rgba(0, 229, 255, 0.24)');
  glowBR.addColorStop(0.45, 'rgba(6, 148, 162, 0.10)');
  glowBR.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowBR;
  ctx.fillRect(0, 0, width, height);

  const glowTL = ctx.createRadialGradient(width * 0.15, height * 0.2, 10, width * 0.15, height * 0.2, 560);
  glowTL.addColorStop(0, 'rgba(14, 165, 233, 0.14)');
  glowTL.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowTL;
  ctx.fillRect(0, 0, width, height);

  // 3. Optional subtle glowing center energy orb (for Cover / Closing slide)
  if (options.withCenterOrb) {
    const cx = width * 0.37;
    const cy = height * 0.51;
    const orbOuter = ctx.createRadialGradient(cx, cy, 30, cx, cy, 390);
    orbOuter.addColorStop(0, 'rgba(0, 229, 255, 0.28)');
    orbOuter.addColorStop(0.42, 'rgba(2, 132, 199, 0.18)');
    orbOuter.addColorStop(0.75, 'rgba(3, 105, 161, 0.06)');
    orbOuter.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = orbOuter;
    ctx.beginPath();
    ctx.arc(cx, cy, 390, 0, Math.PI * 2);
    ctx.fill();

    // Subtle energy ring arcs
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 220, 0.2, Math.PI * 1.45);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 248, Math.PI * 0.85, Math.PI * 2.1);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Connected digital network mesh (polygonal nodes + glowing dots)
  const rand = seededRandom(4217);
  const nodes: { x: number; y: number; r: number; glow: boolean }[] = [];
  for (let i = 0; i < 68; i++) {
    nodes.push({
      x: rand() * width,
      y: rand() * height,
      r: 1.8 + rand() * 3.2,
      glow: rand() > 0.65,
    });
  }

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < 300) {
        const alpha = (1 - dist / 300) * 0.22;
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  for (const n of nodes) {
    if (n.glow) {
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5.5);
      g.addColorStop(0, 'rgba(0, 229, 255, 0.55)');
      g.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = n.glow ? 'rgba(103, 232, 249, 0.85)' : 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Subtle technological micro-grid lines
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 6. Bottom glowing cyan electronic circuit brackets (left & right symmetric signature)
  const drawBottomCircuit = (mirror: boolean) => {
    ctx.save();
    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.shadowColor = 'rgba(0, 229, 255, 0.75)';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#00E5FF';
    ctx.fillStyle = '#00E5FF';

    // Upper rail
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, height - 66);
    ctx.lineTo(156, height - 66);
    ctx.lineTo(186, height - 48);
    ctx.lineTo(710, height - 48);
    ctx.stroke();

    // Terminal dot upper
    ctx.beginPath();
    ctx.arc(714, height - 48, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Lower parallel rail
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, height - 34);
    ctx.lineTo(146, height - 34);
    ctx.lineTo(174, height - 56);
    ctx.lineTo(646, height - 56);
    ctx.stroke();

    // Terminal dot lower
    ctx.beginPath();
    ctx.arc(650, height - 56, 6, 0, Math.PI * 2);
    ctx.fill();

    // Diagonal hatch notches inside bracket
    for (let x = 8; x < 142; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, height - 40);
      ctx.lineTo(x + 12, height - 60);
      ctx.lineTo(x + 21, height - 60);
      ctx.lineTo(x + 9, height - 40);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  };

  drawBottomCircuit(false);
  drawBottomCircuit(true);

  // 7. Subtle top-left corner circuit accent
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(40, 28);
  ctx.lineTo(40, 52);
  ctx.moveTo(40, 28);
  ctx.lineTo(64, 28);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(width - 40, 28);
  ctx.lineTo(width - 40, 52);
  ctx.moveTo(width - 40, 28);
  ctx.lineTo(width - 64, 28);
  ctx.stroke();
  ctx.restore();

  return canvas.toDataURL('image/png');
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}
