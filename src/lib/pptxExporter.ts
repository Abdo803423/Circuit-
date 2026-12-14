import PptxGenJS from 'pptxgenjs';
import { PROJECT_IMAGES, SLIDE_CONTENT, SLIDE_LIST } from '../data/slidesData';
import { renderFuturisticBackgroundDataUrl } from './backgroundGenerator';

async function fetchImageAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load project image: ${url}`);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const COLORS = {
  bg: '040917',
  panelFill: '0A1836',
  panelAlertFill: '2C101A',
  eqBoxFill: '030916',
  cyan: '00E5FF',
  cyanSoft: '67E8F9',
  cyanBorder: '0891B2',
  white: 'FFFFFF',
  slateLight: 'E2E8F0',
  slateMuted: '94A3B8',
  rose: 'FB7185',
  roseLight: 'FFE4E6',
  nodeNavy: '091B3A',
  nodeTeal: '083344',
};

const DISPLAY_FONT = 'Orbitron';
const BODY_FONT = 'Exo 2';
const MATH_FONT = 'Cambria Math';
const MONO_FONT = 'Consolas';

function addHeaderChrome(
  slide: PptxGenJS.Slide,
  slideNumber: number,
  activeSection: 'Overview' | 'Theory' | 'Hardware' | 'Results'
) {
  slide.addText('CIRCUITS II · EEE', {
    x: 0.56,
    y: 0.22,
    w: 3.2,
    h: 0.35,
    fontFace: DISPLAY_FONT,
    fontSize: 11.5,
    bold: true,
    color: COLORS.white,
    glow: { size: 6, opacity: 0.6, color: COLORS.cyan },
  });

  const sections: ('Overview' | 'Theory' | 'Hardware' | 'Results')[] = [
    'Overview',
    'Theory',
    'Hardware',
    'Results',
  ];

  sections.forEach((sec, idx) => {
    const xPos = 8.35 + idx * 0.96;
    const isActive = sec === activeSection;
    if (isActive) {
      slide.addShape('rect', {
        x: xPos,
        y: 0.28,
        w: 0.9,
        h: 0.16,
        fill: { color: COLORS.cyan, transparency: 55 },
        line: { color: COLORS.cyan, width: 0 },
      });
    }
    slide.addText(sec, {
      x: xPos,
      y: 0.21,
      w: 0.9,
      h: 0.3,
      align: 'center',
      fontFace: BODY_FONT,
      fontSize: 10.5,
      bold: isActive,
      color: isActive ? COLORS.white : 'CBD5E1',
    });
  });

  slide.addText(`${String(slideNumber).padStart(2, '0')} / 10`, {
    x: 12.22,
    y: 0.21,
    w: 0.65,
    h: 0.3,
    align: 'right',
    fontFace: MONO_FONT,
    fontSize: 10,
    color: COLORS.cyanSoft,
  });
}

function addSlideTitle(slide: PptxGenJS.Slide, title: string, fontSize = 23) {
  slide.addText(title, {
    x: 0.56,
    y: 0.68,
    w: 12.2,
    h: 0.5,
    fontFace: DISPLAY_FONT,
    fontSize,
    bold: true,
    color: COLORS.white,
    glow: { size: 7, opacity: 0.55, color: COLORS.cyan },
  });
  slide.addShape('line', {
    x: 0.56,
    y: 1.2,
    w: 12.2,
    h: 0,
    line: { color: COLORS.cyan, width: 1, transparency: 65 },
  });
}

function addPanel(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  alert = false
) {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: alert ? COLORS.panelAlertFill : COLORS.panelFill, transparency: 14 },
    line: { color: alert ? COLORS.rose : COLORS.cyan, width: 1, transparency: alert ? 45 : 65 },
  });
}

function addEquationBox(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  eqText: string,
  fontSize = 14
) {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.05,
    fill: { color: COLORS.eqBoxFill, transparency: 10 },
    line: { color: COLORS.cyan, width: 0.75, transparency: 70 },
  });
  slide.addText(eqText, {
    x: x + 0.1,
    y,
    w: w - 0.2,
    h,
    align: 'center',
    valign: 'middle',
    fontFace: MATH_FONT,
    fontSize,
    color: COLORS.white,
  });
}

export async function exportEditablePptx(onProgress?: (pct: number, label: string) => void): Promise<void> {
  onProgress?.(10, 'Generating futuristic canvas backgrounds...');
  const bgStandard = renderFuturisticBackgroundDataUrl({ withCenterOrb: false });
  const bgCover = renderFuturisticBackgroundDataUrl({ withCenterOrb: true });

  onProgress?.(25, 'Loading original project photographs and schematics...');
  const [imgFront, imgTopClean, imgVoltage, imgSchematic, imgDemo] = await Promise.all([
    fetchImageAsBase64(PROJECT_IMAGES.prototypeFront),
    fetchImageAsBase64(PROJECT_IMAGES.prototypeTopClean),
    fetchImageAsBase64(PROJECT_IMAGES.voltageCircuit),
    fetchImageAsBase64(PROJECT_IMAGES.completeSchematic),
    fetchImageAsBase64(PROJECT_IMAGES.prototypeDemoLcd),
  ]);

  onProgress?.(45, 'Building 10 editable PowerPoint slides...');
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
  pptx.author = 'Digital Power Factor Meter Team — Circuits II';
  pptx.subject = 'Circuits II (Electrical Circuits) - Course Project';
  pptx.title = 'Digital Power Factor Meter';

  // ---------------- SLIDE 1: COVER ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgCover };
    addHeaderChrome(s, 1, SLIDE_LIST[0].navSection);
    const c = SLIDE_CONTENT.slide1;

    s.addText(c.course.toUpperCase(), {
      x: 0.56,
      y: 1.2,
      w: 6.8,
      h: 0.35,
      fontFace: DISPLAY_FONT,
      fontSize: 10.5,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addShape('line', {
      x: 0.56,
      y: 1.56,
      w: 4.9,
      h: 0,
      line: { color: COLORS.cyan, width: 1.2, transparency: 40 },
    });

    s.addText(`${c.titleLine1}\n${c.titleLine2}`, {
      x: 0.56,
      y: 1.72,
      w: 6.9,
      h: 1.75,
      fontFace: DISPLAY_FONT,
      fontSize: 38,
      bold: true,
      color: COLORS.white,
      glow: { size: 9, opacity: 0.65, color: COLORS.cyan },
    });

    s.addText(c.subtitle, {
      x: 0.56,
      y: 3.58,
      w: 6.4,
      h: 0.68,
      fontFace: BODY_FONT,
      fontSize: 15,
      color: COLORS.slateLight,
    });

    addPanel(s, 0.56, 4.42, 5.8, 1.9);
    s.addText(c.teamHeading, {
      x: 0.78,
      y: 4.56,
      w: 5.4,
      h: 0.32,
      fontFace: DISPLAY_FONT,
      fontSize: 10.5,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(
      c.team.slice(0, 3).map((m) => `◆  ${m}`).join('\n'),
      {
        x: 0.78,
        y: 4.94,
        w: 2.75,
        h: 1.2,
        fontFace: BODY_FONT,
        fontSize: 12,
        color: COLORS.white,
        valign: 'top',
      }
    );
    s.addText(
      c.team.slice(3).map((m) => `◆  ${m}`).join('\n'),
      {
        x: 3.55,
        y: 4.94,
        w: 2.65,
        h: 1.2,
        fontFace: BODY_FONT,
        fontSize: 12,
        color: COLORS.white,
        valign: 'top',
      }
    );

    addPanel(s, 7.55, 1.48, 5.2, 4.7);
    s.addImage({
      data: imgFront,
      x: 7.73,
      y: 1.66,
      w: 4.84,
      h: 3.62,
      sizing: { type: 'cover', w: 4.84, h: 3.62 },
    });
    s.addText(c.imageCaption, {
      x: 7.73,
      y: 5.45,
      w: 3.8,
      h: 0.45,
      fontFace: BODY_FONT,
      fontSize: 11.5,
      italic: true,
      color: COLORS.cyanSoft,
    });
    s.addText('16×2 LCD', {
      x: 11.6,
      y: 5.45,
      w: 0.97,
      h: 0.45,
      align: 'right',
      fontFace: MONO_FONT,
      fontSize: 10.5,
      color: COLORS.cyan,
    });
  }

  // ---------------- SLIDE 2: PROJECT IDEA & OBJECTIVES ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 2, SLIDE_LIST[1].navSection);
    const c = SLIDE_CONTENT.slide2;
    addSlideTitle(s, c.title);

    // Left top: What is the project
    addPanel(s, 0.56, 1.42, 7.1, 3.05);
    s.addText(c.whatIsTitle, {
      x: 0.8,
      y: 1.58,
      w: 6.6,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.whatIsText, {
      x: 0.8,
      y: 1.98,
      w: 6.62,
      h: 2.32,
      fontFace: BODY_FONT,
      fontSize: 13,
      color: COLORS.slateLight,
      valign: 'top',
    });

    // Left bottom: Objectives
    addPanel(s, 0.56, 4.66, 7.1, 2.02);
    s.addText(c.objectivesTitle, {
      x: 0.8,
      y: 4.8,
      w: 6.6,
      h: 0.32,
      fontFace: DISPLAY_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(
      c.objectives.map((o) => `◆  ${o}`).join('\n'),
      {
        x: 0.8,
        y: 5.18,
        w: 6.6,
        h: 1.38,
        fontFace: BODY_FONT,
        fontSize: 12.5,
        color: COLORS.white,
        valign: 'top',
      }
    );

    // Right top: Link to Circuits II
    addPanel(s, 7.9, 1.42, 4.86, 2.55);
    s.addText(c.linkTitle, {
      x: 8.14,
      y: 1.58,
      w: 4.4,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(
      c.linkItems.map((o) => `◆  ${o}`).join('\n'),
      {
        x: 8.14,
        y: 2.04,
        w: 4.4,
        h: 1.75,
        fontFace: BODY_FONT,
        fontSize: 13,
        color: COLORS.white,
        valign: 'top',
      }
    );

    // Right bottom: Why measure PF?
    addPanel(s, 7.9, 4.18, 4.86, 2.5);
    s.addText(c.whyTitle, {
      x: 8.14,
      y: 4.34,
      w: 4.4,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.whyText, {
      x: 8.14,
      y: 4.78,
      w: 4.4,
      h: 1.7,
      fontFace: BODY_FONT,
      fontSize: 13,
      color: COLORS.slateLight,
      valign: 'top',
    });
  }

  // ---------------- SLIDE 3: THEORETICAL BACKGROUND ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 3, SLIDE_LIST[2].navSection);
    const c = SLIDE_CONTENT.slide3;
    addSlideTitle(s, c.title);

    const coords = [
      { x: 0.56, y: 1.44 },
      { x: 6.78, y: 1.44 },
      { x: 0.56, y: 4.18 },
      { x: 6.78, y: 4.18 },
    ];
    c.cards.forEach((card, i) => {
      const { x, y } = coords[i];
      addPanel(s, x, y, 5.98, 2.5);
      s.addText(`${card.num} ${card.heading}`, {
        x: x + 0.24,
        y: y + 0.18,
        w: 5.5,
        h: 0.36,
        fontFace: DISPLAY_FONT,
        fontSize: 13,
        bold: true,
        color: COLORS.cyanSoft,
      });
      s.addText(card.body, {
        x: x + 0.24,
        y: y + 0.58,
        w: 5.5,
        h: 0.72,
        fontFace: BODY_FONT,
        fontSize: 12.5,
        color: COLORS.slateLight,
        valign: 'top',
      });
      addEquationBox(s, x + 0.24, y + 1.42, 5.5, 0.86, card.plainEq, 13.5);
    });
  }

  // ---------------- SLIDE 4: COMPONENTS & THEIR FUNCTION ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 4, SLIDE_LIST[3].navSection);
    const c = SLIDE_CONTENT.slide4;
    addSlideTitle(s, c.title, 21.5);

    // Left 4 cards
    c.leftItems.forEach((item, idx) => {
      const y = 1.42 + idx * 1.33;
      addPanel(s, 0.56, y, 4.15, 1.2);
      s.addShape('ellipse', {
        x: 0.72,
        y: y + 0.14,
        w: 0.28,
        h: 0.28,
        fill: { color: COLORS.cyan },
        line: { color: COLORS.white, width: 0.75 },
      });
      s.addText(String(item.num), {
        x: 0.72,
        y: y + 0.14,
        w: 0.28,
        h: 0.28,
        align: 'center',
        valign: 'middle',
        fontFace: DISPLAY_FONT,
        fontSize: 9.5,
        bold: true,
        color: COLORS.bg,
      });
      s.addText(item.name, {
        x: 1.08,
        y: y + 0.12,
        w: 3.45,
        h: 0.3,
        fontFace: BODY_FONT,
        fontSize: 12.5,
        bold: true,
        color: COLORS.cyanSoft,
      });
      s.addText(item.desc, {
        x: 1.08,
        y: y + 0.44,
        w: 3.45,
        h: 0.68,
        fontFace: BODY_FONT,
        fontSize: 10.5,
        color: COLORS.slateLight,
        valign: 'top',
      });
    });

    // Center prototype photo + numbered markers
    addPanel(s, 4.92, 1.42, 3.5, 5.2);
    const imgX = 5.04;
    const imgY = 1.54;
    const imgW = 3.26;
    const imgH = 4.96;
    s.addImage({
      data: imgTopClean,
      x: imgX,
      y: imgY,
      w: imgW,
      h: imgH,
      sizing: { type: 'cover', w: imgW, h: imgH },
    });

    [...c.leftItems, ...c.rightItems].forEach((item) => {
      const px = imgX + (item.pin.x / 100) * imgW - 0.15;
      const py = imgY + (item.pin.y / 100) * imgH - 0.15;
      s.addShape('ellipse', {
        x: px,
        y: py,
        w: 0.3,
        h: 0.3,
        fill: { color: '0891B2' },
        line: { color: COLORS.white, width: 1.2 },
      });
      s.addText(String(item.num), {
        x: px,
        y: py,
        w: 0.3,
        h: 0.3,
        align: 'center',
        valign: 'middle',
        fontFace: DISPLAY_FONT,
        fontSize: 10,
        bold: true,
        color: COLORS.white,
      });
    });

    // Right 3 cards
    c.rightItems.forEach((item, idx) => {
      const y = 1.42 + idx * 1.78;
      addPanel(s, 8.62, y, 4.15, 1.62);
      s.addShape('ellipse', {
        x: 8.78,
        y: y + 0.18,
        w: 0.28,
        h: 0.28,
        fill: { color: COLORS.cyan },
        line: { color: COLORS.white, width: 0.75 },
      });
      s.addText(String(item.num), {
        x: 8.78,
        y: y + 0.18,
        w: 0.28,
        h: 0.28,
        align: 'center',
        valign: 'middle',
        fontFace: DISPLAY_FONT,
        fontSize: 9.5,
        bold: true,
        color: COLORS.bg,
      });
      s.addText(item.name, {
        x: 9.14,
        y: y + 0.16,
        w: 3.45,
        h: 0.32,
        fontFace: BODY_FONT,
        fontSize: 13,
        bold: true,
        color: COLORS.cyanSoft,
      });
      s.addText(item.desc, {
        x: 9.14,
        y: y + 0.54,
        w: 3.45,
        h: 0.96,
        fontFace: BODY_FONT,
        fontSize: 11.5,
        color: COLORS.slateLight,
        valign: 'top',
      });
    });
  }

  // ---------------- SLIDE 5: SYSTEM BLOCK DIAGRAM ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 5, SLIDE_LIST[4].navSection);
    const c = SLIDE_CONTENT.slide5;
    addSlideTitle(s, c.title, 21.5);

    addPanel(s, 0.56, 1.46, 12.2, 3.25);

    // Block diagram nodes
    const nodes = [
      { x: 0.76, y: 2.52, w: 1.85, h: 1.12, text: c.blocks.mains, fill: COLORS.nodeNavy, border: '38BDF8' },
      { x: 2.98, y: 2.52, w: 2.08, h: 1.12, text: c.blocks.transformer, fill: COLORS.nodeNavy, border: '38BDF8' },
      { x: 5.56, y: 1.72, w: 2.6, h: 1.02, text: c.blocks.voltageCond, fill: COLORS.nodeTeal, border: COLORS.cyan },
      { x: 5.56, y: 3.44, w: 2.6, h: 1.02, text: c.blocks.currentSensor, fill: COLORS.nodeTeal, border: COLORS.cyan },
      { x: 8.66, y: 2.52, w: 1.9, h: 1.12, text: c.blocks.arduino, fill: COLORS.nodeNavy, border: '38BDF8' },
      { x: 10.92, y: 2.52, w: 1.65, h: 1.12, text: c.blocks.lcd, fill: COLORS.nodeNavy, border: COLORS.cyan },
    ];
    nodes.forEach((n) => {
      s.addShape('roundRect', {
        x: n.x,
        y: n.y,
        w: n.w,
        h: n.h,
        rectRadius: 0.08,
        fill: { color: n.fill },
        line: { color: n.border, width: 1.5 },
      });
      s.addText(n.text, {
        x: n.x + 0.08,
        y: n.y + 0.08,
        w: n.w - 0.16,
        h: n.h - 0.16,
        align: 'center',
        valign: 'middle',
        fontFace: BODY_FONT,
        fontSize: 12,
        bold: true,
        color: COLORS.white,
      });
    });

    // Connectors
    const connectors: [number, number, number, number][] = [
      [2.61, 3.08, 0.37, 0],
      [5.06, 2.86, 0.5, -0.63],
      [5.06, 3.3, 0.5, 0.65],
      [8.16, 2.23, 0.5, 0.63],
      [8.16, 3.95, 0.5, -0.65],
      [10.56, 3.08, 0.36, 0],
    ];
    connectors.forEach(([x, y, w, h]) => {
      s.addShape('line', {
        x,
        y,
        w,
        h,
        line: { color: COLORS.cyan, width: 1.8, endArrowType: 'triangle' },
      });
    });

    // Bottom working principle panel
    addPanel(s, 0.56, 4.92, 12.2, 1.72);
    const p1 = `1. ${c.steps[0].text}  2. ${c.steps[1].text}`;
    const p2 = `3. ${c.steps[2].text}  4. ${c.steps[3].text}  5. ${c.steps[4].text}`;
    s.addText(`${p1}\n${p2}`, {
      x: 0.82,
      y: 5.08,
      w: 11.7,
      h: 1.42,
      fontFace: BODY_FONT,
      fontSize: 12.5,
      color: COLORS.slateLight,
      valign: 'middle',
    });
  }

  // ---------------- SLIDE 6: VOLTAGE MEASUREMENT STAGE ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 6, SLIDE_LIST[5].navSection);
    const c = SLIDE_CONTENT.slide6;
    addSlideTitle(s, c.title);

    // Top-left schematic card
    addPanel(s, 0.56, 1.42, 6.0, 3.16);
    s.addShape('rect', {
      x: 0.72,
      y: 1.56,
      w: 5.68,
      h: 2.54,
      fill: { color: COLORS.white },
    });
    s.addImage({
      data: imgVoltage,
      x: 0.86,
      y: 1.66,
      w: 5.4,
      h: 2.34,
      sizing: { type: 'contain', w: 5.4, h: 2.34 },
    });
    s.addText(c.caption, {
      x: 0.72,
      y: 4.18,
      w: 5.68,
      h: 0.3,
      fontFace: BODY_FONT,
      fontSize: 11,
      italic: true,
      color: COLORS.cyanSoft,
    });

    // Bottom-left Key Idea
    addPanel(s, 0.56, 4.74, 6.0, 1.94);
    s.addText(c.keyIdeaTitle, {
      x: 0.78,
      y: 4.88,
      w: 5.56,
      h: 0.3,
      fontFace: DISPLAY_FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.keyIdeaText, {
      x: 0.78,
      y: 5.2,
      w: 5.56,
      h: 0.68,
      fontFace: BODY_FONT,
      fontSize: 12,
      color: COLORS.slateLight,
    });
    addEquationBox(s, 0.78, 5.94, 5.56, 0.58, c.keyIdeaEq, 13);

    // Right 3 blocks
    addPanel(s, 6.78, 1.42, 5.98, 1.46);
    s.addText(c.blocks[0].title, {
      x: 7.0,
      y: 1.56,
      w: 5.54,
      h: 0.3,
      fontFace: DISPLAY_FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.blocks[0].desc, {
      x: 7.0,
      y: 1.92,
      w: 5.54,
      h: 0.8,
      fontFace: BODY_FONT,
      fontSize: 12.5,
      color: COLORS.slateLight,
    });

    addPanel(s, 6.78, 3.04, 5.98, 1.54);
    s.addText(c.blocks[1].title, {
      x: 7.0,
      y: 3.18,
      w: 5.54,
      h: 0.3,
      fontFace: DISPLAY_FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.blocks[1].desc, {
      x: 7.0,
      y: 3.54,
      w: 5.54,
      h: 0.9,
      fontFace: BODY_FONT,
      fontSize: 12.5,
      color: COLORS.slateLight,
    });

    addPanel(s, 6.78, 4.74, 5.98, 1.94);
    s.addText(c.blocks[2].title, {
      x: 7.0,
      y: 4.88,
      w: 5.54,
      h: 0.3,
      fontFace: DISPLAY_FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.blocks[2].desc, {
      x: 7.0,
      y: 5.2,
      w: 5.54,
      h: 0.64,
      fontFace: BODY_FONT,
      fontSize: 12,
      color: COLORS.slateLight,
    });
    addEquationBox(s, 7.0, 5.94, 5.54, 0.58, c.blocks[2].eq, 13.5);
  }

  // ---------------- SLIDE 7: COMPLETE SCHEMATIC & CURRENT MEASUREMENT ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 7, SLIDE_LIST[6].navSection);
    const c = SLIDE_CONTENT.slide7;
    addSlideTitle(s, c.title, 21);

    addPanel(s, 0.56, 1.42, 7.1, 5.24);
    s.addImage({
      data: imgSchematic,
      x: 0.74,
      y: 1.58,
      w: 6.74,
      h: 4.56,
      sizing: { type: 'contain', w: 6.74, h: 4.56 },
    });
    s.addText(c.caption, {
      x: 0.74,
      y: 6.22,
      w: 4.2,
      h: 0.32,
      fontFace: BODY_FONT,
      fontSize: 11.5,
      italic: true,
      color: COLORS.cyanSoft,
    });

    addPanel(s, 7.88, 1.42, 4.88, 2.75);
    s.addText(c.sensorTitle, {
      x: 8.12,
      y: 1.6,
      w: 4.4,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 13.5,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.sensorBullets.map((b) => `◆  ${b}`).join('\n'), {
      x: 8.12,
      y: 2.02,
      w: 4.4,
      h: 1.15,
      fontFace: BODY_FONT,
      fontSize: 13,
      color: COLORS.slateLight,
      valign: 'top',
    });
    addEquationBox(s, 8.12, 3.3, 4.4, 0.68, c.sensorEq, 13);

    addPanel(s, 7.88, 4.35, 4.88, 2.31);
    s.addText(c.loadTitle, {
      x: 8.12,
      y: 4.53,
      w: 4.4,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 13.5,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.loadBullets.map((b) => `◆  ${b}`).join('\n'), {
      x: 8.12,
      y: 4.98,
      w: 4.4,
      h: 1.45,
      fontFace: BODY_FONT,
      fontSize: 13,
      color: COLORS.slateLight,
      valign: 'top',
    });
  }

  // ---------------- SLIDE 8: HOW THE PROTOTYPE WAS ASSEMBLED ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 8, SLIDE_LIST[7].navSection);
    const c = SLIDE_CONTENT.slide8;
    addSlideTitle(s, c.title, 22);

    addPanel(s, 0.56, 1.44, 4.18, 5.2);
    s.addImage({
      data: imgTopClean,
      x: 0.72,
      y: 1.6,
      w: 3.86,
      h: 4.88,
      sizing: { type: 'cover', w: 3.86, h: 4.88 },
    });

    c.stages.forEach((st, idx) => {
      const y = 1.44 + idx * 0.88;
      addPanel(s, 5.02, y, 7.74, 0.78);
      s.addText(st.num, {
        x: 5.14,
        y: y + 0.08,
        w: 0.78,
        h: 0.62,
        align: 'center',
        valign: 'middle',
        fontFace: DISPLAY_FONT,
        fontSize: 19,
        bold: true,
        color: COLORS.white,
        glow: { size: 6, opacity: 0.6, color: COLORS.cyan },
      });
      s.addShape('line', {
        x: 5.98,
        y: y + 0.16,
        w: 0,
        h: 0.46,
        line: { color: COLORS.cyan, width: 1, transparency: 60 },
      });
      s.addText(
        [
          { text: `${st.title} `, options: { bold: true, color: COLORS.cyanSoft } },
          { text: st.desc, options: { color: COLORS.slateLight } },
        ],
        {
          x: 6.14,
          y: y + 0.08,
          w: 6.46,
          h: 0.62,
          valign: 'middle',
          fontFace: BODY_FONT,
          fontSize: 12,
        }
      );
    });
  }

  // ---------------- SLIDE 9: SOFTWARE ALGORITHM & OPERATING PROCEDURE ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 9, SLIDE_LIST[8].navSection);
    const c = SLIDE_CONTENT.slide9;
    addSlideTitle(s, c.title, 21);

    // Left: Arduino Algorithm
    addPanel(s, 0.56, 1.42, 6.0, 5.26);
    s.addText(c.algoTitle, {
      x: 0.8,
      y: 1.6,
      w: 5.52,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.algoBullets.map((b) => `◆  ${b}`).join('\n'), {
      x: 0.8,
      y: 2.02,
      w: 5.52,
      h: 1.65,
      fontFace: BODY_FONT,
      fontSize: 12.5,
      color: COLORS.slateLight,
      valign: 'top',
    });
    addEquationBox(
      s,
      0.8,
      3.82,
      5.52,
      1.92,
      `${c.algoEquationsPlain[0]}\n\n${c.algoEquationsPlain[1]}`,
      12.5
    );
    s.addText(c.algoFooter, {
      x: 0.8,
      y: 5.96,
      w: 5.52,
      h: 0.45,
      fontFace: BODY_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.cyanSoft,
    });

    // Right top: How to operate
    addPanel(s, 6.78, 1.42, 5.98, 3.4);
    s.addText(c.operateTitle, {
      x: 7.02,
      y: 1.6,
      w: 5.5,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 12.5,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.operateSteps.map((step) => `◆  ${step}`).join('\n'), {
      x: 7.02,
      y: 2.04,
      w: 5.5,
      h: 2.55,
      fontFace: BODY_FONT,
      fontSize: 12.5,
      color: COLORS.slateLight,
      valign: 'top',
    });

    // Right bottom: Safety Note
    addPanel(s, 6.78, 5.0, 5.98, 1.68, true);
    s.addText(c.safetyTitle, {
      x: 7.02,
      y: 5.16,
      w: 5.5,
      h: 0.32,
      fontFace: DISPLAY_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.rose,
    });
    s.addText(c.safetyText, {
      x: 7.02,
      y: 5.54,
      w: 5.5,
      h: 0.96,
      fontFace: BODY_FONT,
      fontSize: 13,
      color: COLORS.roseLight,
      valign: 'top',
    });
  }

  // ---------------- SLIDE 10: DEMONSTRATION, RESULTS & CONCLUSION ----------------
  {
    const s = pptx.addSlide();
    s.background = { data: bgStandard };
    addHeaderChrome(s, 10, SLIDE_LIST[9].navSection);
    const c = SLIDE_CONTENT.slide10;
    addSlideTitle(s, c.title, 21.5);

    // Top-left photo
    addPanel(s, 0.56, 1.42, 6.0, 3.24);
    s.addImage({
      data: imgDemo,
      x: 0.72,
      y: 1.56,
      w: 5.68,
      h: 2.66,
      sizing: { type: 'cover', w: 5.68, h: 2.66 },
    });
    s.addText(c.demoCaption, {
      x: 0.72,
      y: 4.28,
      w: 5.68,
      h: 0.3,
      fontFace: BODY_FONT,
      fontSize: 11,
      italic: true,
      color: COLORS.cyanSoft,
    });

    // Bottom-left sample LCD reading
    addPanel(s, 0.56, 4.82, 6.0, 1.86);
    s.addText(c.sampleTitle, {
      x: 0.78,
      y: 4.96,
      w: 5.56,
      h: 0.3,
      fontFace: DISPLAY_FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.sampleReading, {
      x: 0.78,
      y: 5.3,
      w: 5.56,
      h: 0.38,
      fontFace: MONO_FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.white,
    });
    addEquationBox(s, 0.78, 5.76, 5.56, 0.72, c.sampleEq, 13);

    // Right: Conclusion
    addPanel(s, 6.78, 1.42, 5.98, 5.26);
    s.addText(c.conclusionTitle, {
      x: 7.04,
      y: 1.64,
      w: 5.46,
      h: 0.38,
      fontFace: DISPLAY_FONT,
      fontSize: 15,
      bold: true,
      color: COLORS.cyanSoft,
    });
    s.addText(c.conclusionBullets.map((b) => `◆  ${b}`).join('\n\n'), {
      x: 7.04,
      y: 2.18,
      w: 5.46,
      h: 4.25,
      fontFace: BODY_FONT,
      fontSize: 13.5,
      color: COLORS.slateLight,
      valign: 'top',
    });
  }

  onProgress?.(88, 'Writing PowerPoint (.pptx) file...');
  await pptx.writeFile({ fileName: 'Digital_Power_Factor_Meter_Redesigned.pptx' });
  onProgress?.(100, 'Downloaded Digital_Power_Factor_Meter_Redesigned.pptx');
}
