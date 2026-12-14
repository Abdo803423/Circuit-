import { PROJECT_IMAGES, SLIDE_CONTENT, SLIDE_LIST } from '../data/slidesData';
import { dataUrlToBlob, renderFuturisticBackgroundDataUrl } from './backgroundGenerator';

export class AuthExpiredError extends Error {
  constructor(message = 'Your Google session expired. Please sign in again.') {
    super(message);
    this.name = 'AuthExpiredError';
  }
}

export interface DrivePresentationFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

const SLIDES_API = 'https://slides.googleapis.com/v1/presentations';
const DRIVE_API = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

// Convert 13.333" x 7.5" coordinates to Google Slides default 720pt x 405pt (10" x 5.625")
const SCALE_PT = 54;
const pt = (inches: number) => Math.round(inches * SCALE_PT * 100) / 100;
const fs = (pptxPt: number) => Math.max(7, Math.round(pptxPt * 0.75 * 10) / 10);

const RGB = {
  bg: { red: 0.016, green: 0.035, blue: 0.09 },
  panel: { red: 0.039, green: 0.094, blue: 0.212 },
  panelAlert: { red: 0.173, green: 0.063, blue: 0.102 },
  eqBox: { red: 0.012, green: 0.035, blue: 0.086 },
  cyan: { red: 0, green: 0.898, blue: 1 },
  cyanSoft: { red: 0.404, green: 0.91, blue: 0.976 },
  cyanBorder: { red: 0.031, green: 0.569, blue: 0.698 },
  white: { red: 1, green: 1, blue: 1 },
  slateLight: { red: 0.886, green: 0.91, blue: 0.941 },
  slateMuted: { red: 0.796, green: 0.835, blue: 0.882 },
  rose: { red: 0.984, green: 0.443, blue: 0.522 },
  roseLight: { red: 1, green: 0.894, blue: 0.902 },
  nodeNavy: { red: 0.035, green: 0.106, blue: 0.227 },
  nodeTeal: { red: 0.031, green: 0.2, blue: 0.267 },
  skyBorder: { red: 0.22, green: 0.741, blue: 0.973 },
};

async function apiFetch(url: string, accessToken: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    throw new AuthExpiredError();
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Google API error (${res.status}): ${errText || res.statusText}`);
  }
  return res;
}

export async function listAppPresentations(accessToken: string): Promise<DrivePresentationFile[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.presentation' and trashed=false"
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const res = await apiFetch(
    `${DRIVE_API}?q=${q}&fields=${fields}&orderBy=modifiedTime desc&pageSize=20`,
    accessToken
  );
  const data = await res.json();
  return (data.files ?? []) as DrivePresentationFile[];
}

export async function deleteDrivePresentation(accessToken: string, fileId: string): Promise<void> {
  await apiFetch(`${DRIVE_API}/${encodeURIComponent(fileId)}`, accessToken, {
    method: 'DELETE',
  });
}

async function uploadPublicAssetToDrive(
  accessToken: string,
  name: string,
  blob: Blob
): Promise<string> {
  const metadata = {
    name,
    mimeType: 'image/png',
  };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', blob, name);

  const uploadRes = await apiFetch(DRIVE_UPLOAD_API, accessToken, {
    method: 'POST',
    body: form,
  });
  const file = await uploadRes.json();
  const fileId = file.id as string;

  // Grant reader permission so Google Slides backend can fetch the image URL during createImage
  await apiFetch(`${DRIVE_API}/${encodeURIComponent(fileId)}/permissions`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'reader', type: 'anyone' }),
  });

  return `https://drive.google.com/uc?export=view&id=${fileId}`;
}

async function fetchPublicAssetBlob(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Unable to fetch local asset: ${url}`);
  return res.blob();
}

let uidCounter = 0;
function uid(prefix: string) {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

export async function exportToGoogleSlides(
  accessToken: string,
  onProgress?: (pct: number, label: string) => void,
  existingPresentationId?: string
): Promise<{ presentationId: string; url: string; title: string }> {
  uidCounter = 0;
  const presentationTitle = 'Digital Power Factor Meter — Circuits II (Futuristic Redesign)';

  onProgress?.(10, 'Preparing futuristic slide backgrounds...');
  const bgStandardUrl = renderFuturisticBackgroundDataUrl({ withCenterOrb: false });
  const bgCoverUrl = renderFuturisticBackgroundDataUrl({ withCenterOrb: true });
  const [bgStdBlob, bgCovBlob, frontBlob, topBlob, voltBlob, schemBlob, demoBlob] =
    await Promise.all([
      dataUrlToBlob(bgStandardUrl),
      dataUrlToBlob(bgCoverUrl),
      fetchPublicAssetBlob(PROJECT_IMAGES.prototypeFront),
      fetchPublicAssetBlob(PROJECT_IMAGES.prototypeTopClean),
      fetchPublicAssetBlob(PROJECT_IMAGES.voltageCircuit),
      fetchPublicAssetBlob(PROJECT_IMAGES.completeSchematic),
      fetchPublicAssetBlob(PROJECT_IMAGES.prototypeDemoLcd),
    ]);

  onProgress?.(28, 'Uploading backgrounds & original circuit assets to Drive...');
  const [bgStdDrive, bgCovDrive, frontDrive, topDrive, voltDrive, schemDrive, demoDrive] =
    await Promise.all([
      uploadPublicAssetToDrive(accessToken, 'dpfm-bg-standard.png', bgStdBlob),
      uploadPublicAssetToDrive(accessToken, 'dpfm-bg-cover.png', bgCovBlob),
      uploadPublicAssetToDrive(accessToken, 'dpfm-prototype-front.png', frontBlob),
      uploadPublicAssetToDrive(accessToken, 'dpfm-prototype-top.png', topBlob),
      uploadPublicAssetToDrive(accessToken, 'dpfm-voltage-circuit.png', voltBlob),
      uploadPublicAssetToDrive(accessToken, 'dpfm-complete-schematic.png', schemBlob),
      uploadPublicAssetToDrive(accessToken, 'dpfm-prototype-demo.png', demoBlob),
    ]);

  onProgress?.(52, existingPresentationId ? 'Updating Google Slides deck...' : 'Creating Google Slides presentation...');

  let presentationId = existingPresentationId;
  let initialSlideIds: string[] = [];

  if (presentationId) {
    const getRes = await apiFetch(`${SLIDES_API}/${encodeURIComponent(presentationId)}`, accessToken);
    const existing = await getRes.json();
    initialSlideIds = (existing.slides ?? []).map((s: { objectId: string }) => s.objectId);
  } else {
    const createRes = await apiFetch(SLIDES_API, accessToken, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: presentationTitle }),
    });
    const created = await createRes.json();
    presentationId = created.presentationId as string;
    initialSlideIds = (created.slides ?? []).map((s: { objectId: string }) => s.objectId);
  }

  onProgress?.(68, 'Composing all 10 editable slides...');
  const requests: Record<string, unknown>[] = [];

  const slideIds = Array.from({ length: 10 }, (_, idx) => uid(`slide_${idx + 1}`));
  slideIds.forEach((slideId, idx) => {
    requests.push({
      createSlide: {
        objectId: slideId,
        insertionIndex: idx,
        slideLayoutReference: { predefinedLayout: 'BLANK' },
      },
    });
    requests.push({
      updatePageProperties: {
        objectId: slideId,
        pageProperties: {
          pageBackgroundFill: {
            stretchedPictureFill: {
              contentUrl: idx === 0 ? bgCovDrive : bgStdDrive,
            },
          },
        },
        fields: 'pageBackgroundFill.stretchedPictureFill.contentUrl',
      },
    });
  });

  // Remove starter / old slides after creating new ones
  for (const oldId of initialSlideIds) {
    requests.push({ deleteObject: { objectId: oldId } });
  }

  // Helper builders
  const addShapeBox = (
    pageObjectId: string,
    shapeType: 'ROUND_RECTANGLE' | 'RECTANGLE' | 'ELLIPSE',
    xIn: number,
    yIn: number,
    wIn: number,
    hIn: number,
    fillRgb: { red: number; green: number; blue: number },
    alpha: number,
    borderRgb?: { red: number; green: number; blue: number },
    borderAlpha = 0.45,
    borderPt = 1
  ) => {
    const id = uid('shp');
    requests.push({
      createShape: {
        objectId: id,
        shapeType,
        elementProperties: {
          pageObjectId,
          size: {
            width: { magnitude: pt(wIn), unit: 'PT' },
            height: { magnitude: pt(hIn), unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: pt(xIn),
            translateY: pt(yIn),
            unit: 'PT',
          },
        },
      },
    });
    requests.push({
      updateShapeProperties: {
        objectId: id,
        shapeProperties: {
          shapeBackgroundFill: {
            solidFill: { color: { rgbColor: fillRgb }, alpha },
          },
          outline: borderRgb
            ? {
                outlineFill: { solidFill: { color: { rgbColor: borderRgb }, alpha: borderAlpha } },
                weight: { magnitude: borderPt, unit: 'PT' },
              }
            : { propertyState: 'NOT_RENDERED' },
        },
        fields: 'shapeBackgroundFill,outline',
      },
    });
    return id;
  };

  const addTextBox = (
    pageObjectId: string,
    text: string,
    xIn: number,
    yIn: number,
    wIn: number,
    hIn: number,
    opts: {
      fontFamily?: string;
      fontSize?: number;
      bold?: boolean;
      italic?: boolean;
      color?: { red: number; green: number; blue: number };
      align?: 'START' | 'CENTER' | 'END';
      valign?: 'TOP' | 'MIDDLE' | 'BOTTOM';
    } = {}
  ) => {
    const id = uid('txt');
    requests.push({
      createShape: {
        objectId: id,
        shapeType: 'TEXT_BOX',
        elementProperties: {
          pageObjectId,
          size: {
            width: { magnitude: pt(wIn), unit: 'PT' },
            height: { magnitude: pt(hIn), unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: pt(xIn),
            translateY: pt(yIn),
            unit: 'PT',
          },
        },
      },
    });
    requests.push({
      insertText: {
        objectId: id,
        insertionIndex: 0,
        text,
      },
    });
    requests.push({
      updateTextStyle: {
        objectId: id,
        textRange: { type: 'ALL' },
        style: {
          fontFamily: opts.fontFamily ?? 'Exo 2',
          fontSize: { magnitude: fs(opts.fontSize ?? 13), unit: 'PT' },
          bold: opts.bold ?? false,
          italic: opts.italic ?? false,
          foregroundColor: { opaqueColor: { rgbColor: opts.color ?? RGB.white } },
        },
        fields: 'fontFamily,fontSize,bold,italic,foregroundColor',
      },
    });
    requests.push({
      updateParagraphStyle: {
        objectId: id,
        textRange: { type: 'ALL' },
        style: {
          alignment: opts.align ?? 'START',
        },
        fields: 'alignment',
      },
    });
    if (opts.valign) {
      requests.push({
        updateShapeProperties: {
          objectId: id,
          shapeProperties: {
            contentAlignment: opts.valign,
          },
          fields: 'contentAlignment',
        },
      });
    }
    return id;
  };

  const addImage = (
    pageObjectId: string,
    url: string,
    xIn: number,
    yIn: number,
    wIn: number,
    hIn: number
  ) => {
    requests.push({
      createImage: {
        objectId: uid('img'),
        url,
        elementProperties: {
          pageObjectId,
          size: {
            width: { magnitude: pt(wIn), unit: 'PT' },
            height: { magnitude: pt(hIn), unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: pt(xIn),
            translateY: pt(yIn),
            unit: 'PT',
          },
        },
      },
    });
  };

  const addHeaderChrome = (
    pageId: string,
    slideNum: number,
    activeSection: 'Overview' | 'Theory' | 'Hardware' | 'Results'
  ) => {
    addTextBox(pageId, 'CIRCUITS II · EEE', 0.56, 0.22, 3.2, 0.35, {
      fontFamily: 'Orbitron',
      fontSize: 11.5,
      bold: true,
      color: RGB.white,
    });
    const sections: ('Overview' | 'Theory' | 'Hardware' | 'Results')[] = [
      'Overview',
      'Theory',
      'Hardware',
      'Results',
    ];
    sections.forEach((sec, i) => {
      const x = 8.35 + i * 0.96;
      const isActive = sec === activeSection;
      if (isActive) {
        addShapeBox(pageId, 'RECTANGLE', x, 0.28, 0.9, 0.16, RGB.cyan, 0.42);
      }
      addTextBox(pageId, sec, x, 0.21, 0.9, 0.3, {
        fontFamily: 'Exo 2',
        fontSize: 10.5,
        bold: isActive,
        color: isActive ? RGB.white : RGB.slateMuted,
        align: 'CENTER',
      });
    });
    addTextBox(pageId, `${String(slideNum).padStart(2, '0')} / 10`, 12.18, 0.21, 0.7, 0.3, {
      fontFamily: 'JetBrains Mono',
      fontSize: 10,
      color: RGB.cyanSoft,
      align: 'END',
    });
  };

  const addTitle = (pageId: string, title: string, fontSize = 23) => {
    addTextBox(pageId, title, 0.56, 0.68, 12.2, 0.5, {
      fontFamily: 'Orbitron',
      fontSize,
      bold: true,
      color: RGB.white,
    });
    addShapeBox(pageId, 'RECTANGLE', 0.56, 1.2, 12.2, 0.02, RGB.cyan, 0.4);
  };

  const addPanel = (pageId: string, x: number, y: number, w: number, h: number, alert = false) =>
    addShapeBox(
      pageId,
      'ROUND_RECTANGLE',
      x,
      y,
      w,
      h,
      alert ? RGB.panelAlert : RGB.panel,
      0.86,
      alert ? RGB.rose : RGB.cyan,
      alert ? 0.55 : 0.35,
      1
    );

  const addEqBox = (
    pageId: string,
    x: number,
    y: number,
    w: number,
    h: number,
    eq: string,
    fontSize = 13.5
  ) => {
    addShapeBox(pageId, 'ROUND_RECTANGLE', x, y, w, h, RGB.eqBox, 0.9, RGB.cyan, 0.3, 0.75);
    addTextBox(pageId, eq, x + 0.1, y, w - 0.2, h, {
      fontFamily: 'STIX Two Text',
      fontSize,
      color: RGB.white,
      align: 'CENTER',
      valign: 'MIDDLE',
    });
  };

  // ---- SLIDE 1 ----
  {
    const pid = slideIds[0];
    const c = SLIDE_CONTENT.slide1;
    addHeaderChrome(pid, 1, SLIDE_LIST[0].navSection);
    addTextBox(pid, c.course.toUpperCase(), 0.56, 1.2, 6.8, 0.35, {
      fontFamily: 'Orbitron',
      fontSize: 10.5,
      bold: true,
      color: RGB.cyanSoft,
    });
    addShapeBox(pid, 'RECTANGLE', 0.56, 1.56, 4.9, 0.02, RGB.cyan, 0.6);
    addTextBox(pid, `${c.titleLine1}\n${c.titleLine2}`, 0.56, 1.72, 6.9, 1.75, {
      fontFamily: 'Orbitron',
      fontSize: 36,
      bold: true,
      color: RGB.white,
    });
    addTextBox(pid, c.subtitle, 0.56, 3.58, 6.4, 0.68, {
      fontFamily: 'Exo 2',
      fontSize: 15,
      color: RGB.slateLight,
    });
    addPanel(pid, 0.56, 4.42, 5.8, 1.9);
    addTextBox(pid, c.teamHeading, 0.78, 4.56, 5.4, 0.32, {
      fontFamily: 'Orbitron',
      fontSize: 10.5,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(
      pid,
      c.team.slice(0, 3).map((m) => `◆  ${m}`).join('\n'),
      0.78,
      4.94,
      2.75,
      1.2,
      { fontSize: 12, color: RGB.white }
    );
    addTextBox(
      pid,
      c.team.slice(3).map((m) => `◆  ${m}`).join('\n'),
      3.55,
      4.94,
      2.65,
      1.2,
      { fontSize: 12, color: RGB.white }
    );
    addPanel(pid, 7.55, 1.48, 5.2, 4.7);
    addImage(pid, frontDrive, 7.73, 1.66, 4.84, 3.62);
    addTextBox(pid, c.imageCaption, 7.73, 5.45, 3.8, 0.45, {
      fontSize: 11.5,
      italic: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, '16×2 LCD', 11.6, 5.45, 0.97, 0.45, {
      fontFamily: 'JetBrains Mono',
      fontSize: 10.5,
      color: RGB.cyan,
      align: 'END',
    });
  }

  // ---- SLIDE 2 ----
  {
    const pid = slideIds[1];
    const c = SLIDE_CONTENT.slide2;
    addHeaderChrome(pid, 2, SLIDE_LIST[1].navSection);
    addTitle(pid, c.title);

    addPanel(pid, 0.56, 1.42, 7.1, 3.05);
    addTextBox(pid, c.whatIsTitle, 0.8, 1.58, 6.6, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 13,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.whatIsText, 0.8, 1.98, 6.62, 2.32, {
      fontSize: 13,
      color: RGB.slateLight,
    });

    addPanel(pid, 0.56, 4.66, 7.1, 2.02);
    addTextBox(pid, c.objectivesTitle, 0.8, 4.8, 6.6, 0.32, {
      fontFamily: 'Orbitron',
      fontSize: 13,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.objectives.map((o) => `◆  ${o}`).join('\n'), 0.8, 5.18, 6.6, 1.38, {
      fontSize: 12.5,
      color: RGB.white,
    });

    addPanel(pid, 7.9, 1.42, 4.86, 2.55);
    addTextBox(pid, c.linkTitle, 8.14, 1.58, 4.4, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 13,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.linkItems.map((o) => `◆  ${o}`).join('\n'), 8.14, 2.04, 4.4, 1.75, {
      fontSize: 13,
      color: RGB.white,
    });

    addPanel(pid, 7.9, 4.18, 4.86, 2.5);
    addTextBox(pid, c.whyTitle, 8.14, 4.34, 4.4, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 13,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.whyText, 8.14, 4.78, 4.4, 1.7, {
      fontSize: 13,
      color: RGB.slateLight,
    });
  }

  // ---- SLIDE 3 ----
  {
    const pid = slideIds[2];
    const c = SLIDE_CONTENT.slide3;
    addHeaderChrome(pid, 3, SLIDE_LIST[2].navSection);
    addTitle(pid, c.title);

    const coords = [
      { x: 0.56, y: 1.44 },
      { x: 6.78, y: 1.44 },
      { x: 0.56, y: 4.18 },
      { x: 6.78, y: 4.18 },
    ];
    c.cards.forEach((card, i) => {
      const { x, y } = coords[i];
      addPanel(pid, x, y, 5.98, 2.5);
      addTextBox(pid, `${card.num} ${card.heading}`, x + 0.24, y + 0.18, 5.5, 0.36, {
        fontFamily: 'Orbitron',
        fontSize: 13,
        bold: true,
        color: RGB.cyanSoft,
      });
      addTextBox(pid, card.body, x + 0.24, y + 0.58, 5.5, 0.72, {
        fontSize: 12.5,
        color: RGB.slateLight,
      });
      addEqBox(pid, x + 0.24, y + 1.42, 5.5, 0.86, card.plainEq, 13.5);
    });
  }

  // ---- SLIDE 4 ----
  {
    const pid = slideIds[3];
    const c = SLIDE_CONTENT.slide4;
    addHeaderChrome(pid, 4, SLIDE_LIST[3].navSection);
    addTitle(pid, c.title, 21.5);

    c.leftItems.forEach((item, idx) => {
      const y = 1.42 + idx * 1.33;
      addPanel(pid, 0.56, y, 4.15, 1.2);
      addShapeBox(pid, 'ELLIPSE', 0.72, y + 0.14, 0.28, 0.28, RGB.cyan, 1, RGB.white, 1, 0.75);
      addTextBox(pid, String(item.num), 0.72, y + 0.14, 0.28, 0.28, {
        fontFamily: 'Orbitron',
        fontSize: 9.5,
        bold: true,
        color: RGB.bg,
        align: 'CENTER',
        valign: 'MIDDLE',
      });
      addTextBox(pid, item.name, 1.08, y + 0.12, 3.45, 0.3, {
        fontSize: 12.5,
        bold: true,
        color: RGB.cyanSoft,
      });
      addTextBox(pid, item.desc, 1.08, y + 0.44, 3.45, 0.68, {
        fontSize: 10.5,
        color: RGB.slateLight,
      });
    });

    addPanel(pid, 4.92, 1.42, 3.5, 5.2);
    const imgX = 5.04;
    const imgY = 1.54;
    const imgW = 3.26;
    const imgH = 4.96;
    addImage(pid, topDrive, imgX, imgY, imgW, imgH);
    [...c.leftItems, ...c.rightItems].forEach((item) => {
      const px = imgX + (item.pin.x / 100) * imgW - 0.15;
      const py = imgY + (item.pin.y / 100) * imgH - 0.15;
      addShapeBox(pid, 'ELLIPSE', px, py, 0.3, 0.3, RGB.cyanBorder, 1, RGB.white, 1, 1.2);
      addTextBox(pid, String(item.num), px, py, 0.3, 0.3, {
        fontFamily: 'Orbitron',
        fontSize: 10,
        bold: true,
        color: RGB.white,
        align: 'CENTER',
        valign: 'MIDDLE',
      });
    });

    c.rightItems.forEach((item, idx) => {
      const y = 1.42 + idx * 1.78;
      addPanel(pid, 8.62, y, 4.15, 1.62);
      addShapeBox(pid, 'ELLIPSE', 8.78, y + 0.18, 0.28, 0.28, RGB.cyan, 1, RGB.white, 1, 0.75);
      addTextBox(pid, String(item.num), 8.78, y + 0.18, 0.28, 0.28, {
        fontFamily: 'Orbitron',
        fontSize: 9.5,
        bold: true,
        color: RGB.bg,
        align: 'CENTER',
        valign: 'MIDDLE',
      });
      addTextBox(pid, item.name, 9.14, y + 0.16, 3.45, 0.32, {
        fontSize: 13,
        bold: true,
        color: RGB.cyanSoft,
      });
      addTextBox(pid, item.desc, 9.14, y + 0.54, 3.45, 0.96, {
        fontSize: 11.5,
        color: RGB.slateLight,
      });
    });
  }

  // ---- SLIDE 5 ----
  {
    const pid = slideIds[4];
    const c = SLIDE_CONTENT.slide5;
    addHeaderChrome(pid, 5, SLIDE_LIST[4].navSection);
    addTitle(pid, c.title, 21.5);

    addPanel(pid, 0.56, 1.46, 12.2, 3.25);
    const nodes = [
      { x: 0.76, y: 2.52, w: 1.85, h: 1.12, text: c.blocks.mains, fill: RGB.nodeNavy, border: RGB.skyBorder },
      { x: 2.98, y: 2.52, w: 2.08, h: 1.12, text: c.blocks.transformer, fill: RGB.nodeNavy, border: RGB.skyBorder },
      { x: 5.56, y: 1.72, w: 2.6, h: 1.02, text: c.blocks.voltageCond, fill: RGB.nodeTeal, border: RGB.cyan },
      { x: 5.56, y: 3.44, w: 2.6, h: 1.02, text: c.blocks.currentSensor, fill: RGB.nodeTeal, border: RGB.cyan },
      { x: 8.66, y: 2.52, w: 1.9, h: 1.12, text: c.blocks.arduino, fill: RGB.nodeNavy, border: RGB.skyBorder },
      { x: 10.92, y: 2.52, w: 1.65, h: 1.12, text: c.blocks.lcd, fill: RGB.nodeNavy, border: RGB.cyan },
    ];
    nodes.forEach((n) => {
      addShapeBox(pid, 'ROUND_RECTANGLE', n.x, n.y, n.w, n.h, n.fill, 0.96, n.border, 0.9, 1.4);
      addTextBox(pid, n.text, n.x + 0.08, n.y + 0.08, n.w - 0.16, n.h - 0.16, {
        fontSize: 12,
        bold: true,
        color: RGB.white,
        align: 'CENTER',
        valign: 'MIDDLE',
      });
    });

    // Horizontal & angled line connectors
    const lines: [number, number, number, number][] = [
      [2.61, 3.08, 0.37, 0.02],
      [5.06, 2.23, 0.5, 0.02],
      [5.06, 3.95, 0.5, 0.02],
      [8.16, 2.23, 0.5, 0.02],
      [8.16, 3.95, 0.5, 0.02],
      [10.56, 3.08, 0.36, 0.02],
    ];
    lines.forEach(([x, y, w, h]) => {
      addShapeBox(pid, 'RECTANGLE', x, y, w, h, RGB.cyan, 0.95);
    });
    // Vertical bus bars at branch split & merge
    addShapeBox(pid, 'RECTANGLE', 5.06, 2.23, 0.03, 1.74, RGB.cyan, 0.95);
    addShapeBox(pid, 'RECTANGLE', 8.63, 2.23, 0.03, 1.74, RGB.cyan, 0.95);

    addPanel(pid, 0.56, 4.92, 12.2, 1.72);
    const p1 = `1. ${c.steps[0].text}  2. ${c.steps[1].text}`;
    const p2 = `3. ${c.steps[2].text}  4. ${c.steps[3].text}  5. ${c.steps[4].text}`;
    addTextBox(pid, `${p1}\n${p2}`, 0.82, 5.08, 11.7, 1.42, {
      fontSize: 12.5,
      color: RGB.slateLight,
      valign: 'MIDDLE',
    });
  }

  // ---- SLIDE 6 ----
  {
    const pid = slideIds[5];
    const c = SLIDE_CONTENT.slide6;
    addHeaderChrome(pid, 6, SLIDE_LIST[5].navSection);
    addTitle(pid, c.title);

    addPanel(pid, 0.56, 1.42, 6.0, 3.16);
    addShapeBox(pid, 'RECTANGLE', 0.72, 1.56, 5.68, 2.54, RGB.white, 1);
    addImage(pid, voltDrive, 0.86, 1.66, 5.4, 2.34);
    addTextBox(pid, c.caption, 0.72, 4.18, 5.68, 0.3, {
      fontSize: 11,
      italic: true,
      color: RGB.cyanSoft,
    });

    addPanel(pid, 0.56, 4.74, 6.0, 1.94);
    addTextBox(pid, c.keyIdeaTitle, 0.78, 4.88, 5.56, 0.3, {
      fontFamily: 'Orbitron',
      fontSize: 12,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.keyIdeaText, 0.78, 5.2, 5.56, 0.68, {
      fontSize: 12,
      color: RGB.slateLight,
    });
    addEqBox(pid, 0.78, 5.94, 5.56, 0.58, c.keyIdeaEq, 13);

    addPanel(pid, 6.78, 1.42, 5.98, 1.46);
    addTextBox(pid, c.blocks[0].title, 7.0, 1.56, 5.54, 0.3, {
      fontFamily: 'Orbitron',
      fontSize: 12,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.blocks[0].desc, 7.0, 1.92, 5.54, 0.8, {
      fontSize: 12.5,
      color: RGB.slateLight,
    });

    addPanel(pid, 6.78, 3.04, 5.98, 1.54);
    addTextBox(pid, c.blocks[1].title, 7.0, 3.18, 5.54, 0.3, {
      fontFamily: 'Orbitron',
      fontSize: 12,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.blocks[1].desc, 7.0, 3.54, 5.54, 0.9, {
      fontSize: 12.5,
      color: RGB.slateLight,
    });

    addPanel(pid, 6.78, 4.74, 5.98, 1.94);
    addTextBox(pid, c.blocks[2].title, 7.0, 4.88, 5.54, 0.3, {
      fontFamily: 'Orbitron',
      fontSize: 12,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.blocks[2].desc, 7.0, 5.2, 5.54, 0.64, {
      fontSize: 12,
      color: RGB.slateLight,
    });
    addEqBox(pid, 7.0, 5.94, 5.54, 0.58, c.blocks[2].eq, 13.5);
  }

  // ---- SLIDE 7 ----
  {
    const pid = slideIds[6];
    const c = SLIDE_CONTENT.slide7;
    addHeaderChrome(pid, 7, SLIDE_LIST[6].navSection);
    addTitle(pid, c.title, 21);

    addPanel(pid, 0.56, 1.42, 7.1, 5.24);
    addImage(pid, schemDrive, 0.74, 1.58, 6.74, 4.56);
    addTextBox(pid, c.caption, 0.74, 6.22, 4.5, 0.32, {
      fontSize: 11.5,
      italic: true,
      color: RGB.cyanSoft,
    });

    addPanel(pid, 7.88, 1.42, 4.88, 2.75);
    addTextBox(pid, c.sensorTitle, 8.12, 1.6, 4.4, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 13.5,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.sensorBullets.map((b) => `◆  ${b}`).join('\n'), 8.12, 2.02, 4.4, 1.15, {
      fontSize: 13,
      color: RGB.slateLight,
    });
    addEqBox(pid, 8.12, 3.3, 4.4, 0.68, c.sensorEq, 13);

    addPanel(pid, 7.88, 4.35, 4.88, 2.31);
    addTextBox(pid, c.loadTitle, 8.12, 4.53, 4.4, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 13.5,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.loadBullets.map((b) => `◆  ${b}`).join('\n'), 8.12, 4.98, 4.4, 1.45, {
      fontSize: 13,
      color: RGB.slateLight,
    });
  }

  // ---- SLIDE 8 ----
  {
    const pid = slideIds[7];
    const c = SLIDE_CONTENT.slide8;
    addHeaderChrome(pid, 8, SLIDE_LIST[7].navSection);
    addTitle(pid, c.title, 22);

    addPanel(pid, 0.56, 1.44, 4.18, 5.2);
    addImage(pid, topDrive, 0.72, 1.6, 3.86, 4.88);

    c.stages.forEach((st, idx) => {
      const y = 1.44 + idx * 0.88;
      addPanel(pid, 5.02, y, 7.74, 0.78);
      addTextBox(pid, st.num, 5.14, y + 0.08, 0.78, 0.62, {
        fontFamily: 'Orbitron',
        fontSize: 19,
        bold: true,
        color: RGB.white,
        align: 'CENTER',
        valign: 'MIDDLE',
      });
      addShapeBox(pid, 'RECTANGLE', 5.98, y + 0.16, 0.02, 0.46, RGB.cyan, 0.45);
      addTextBox(pid, `${st.title} ${st.desc}`, 6.14, y + 0.08, 6.46, 0.62, {
        fontSize: 12,
        color: RGB.slateLight,
        valign: 'MIDDLE',
      });
    });
  }

  // ---- SLIDE 9 ----
  {
    const pid = slideIds[8];
    const c = SLIDE_CONTENT.slide9;
    addHeaderChrome(pid, 9, SLIDE_LIST[8].navSection);
    addTitle(pid, c.title, 21);

    addPanel(pid, 0.56, 1.42, 6.0, 5.26);
    addTextBox(pid, c.algoTitle, 0.8, 1.6, 5.52, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 12,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.algoBullets.map((b) => `◆  ${b}`).join('\n'), 0.8, 2.02, 5.52, 1.65, {
      fontSize: 12.5,
      color: RGB.slateLight,
    });
    addEqBox(
      pid,
      0.8,
      3.82,
      5.52,
      1.92,
      `${c.algoEquationsPlain[0]}\n\n${c.algoEquationsPlain[1]}`,
      12
    );
    addTextBox(pid, c.algoFooter, 0.8, 5.96, 5.52, 0.45, {
      fontSize: 13,
      bold: true,
      color: RGB.cyanSoft,
    });

    addPanel(pid, 6.78, 1.42, 5.98, 3.4);
    addTextBox(pid, c.operateTitle, 7.02, 1.6, 5.5, 0.34, {
      fontFamily: 'Orbitron',
      fontSize: 12.5,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.operateSteps.map((step) => `◆  ${step}`).join('\n'), 7.02, 2.04, 5.5, 2.55, {
      fontSize: 12.5,
      color: RGB.slateLight,
    });

    addPanel(pid, 6.78, 5.0, 5.98, 1.68, true);
    addTextBox(pid, c.safetyTitle, 7.02, 5.16, 5.5, 0.32, {
      fontFamily: 'Orbitron',
      fontSize: 13,
      bold: true,
      color: RGB.rose,
    });
    addTextBox(pid, c.safetyText, 7.02, 5.54, 5.5, 0.96, {
      fontSize: 13,
      color: RGB.roseLight,
    });
  }

  // ---- SLIDE 10 ----
  {
    const pid = slideIds[9];
    const c = SLIDE_CONTENT.slide10;
    addHeaderChrome(pid, 10, SLIDE_LIST[9].navSection);
    addTitle(pid, c.title, 21.5);

    addPanel(pid, 0.56, 1.42, 6.0, 3.24);
    addImage(pid, demoDrive, 0.72, 1.56, 5.68, 2.66);
    addTextBox(pid, c.demoCaption, 0.72, 4.28, 5.68, 0.3, {
      fontSize: 11,
      italic: true,
      color: RGB.cyanSoft,
    });

    addPanel(pid, 0.56, 4.82, 6.0, 1.86);
    addTextBox(pid, c.sampleTitle, 0.78, 4.96, 5.56, 0.3, {
      fontFamily: 'Orbitron',
      fontSize: 12,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.sampleReading, 0.78, 5.3, 5.56, 0.38, {
      fontFamily: 'JetBrains Mono',
      fontSize: 13,
      bold: true,
      color: RGB.white,
    });
    addEqBox(pid, 0.78, 5.76, 5.56, 0.72, c.sampleEq, 13);

    addPanel(pid, 6.78, 1.42, 5.98, 5.26);
    addTextBox(pid, c.conclusionTitle, 7.04, 1.64, 5.46, 0.38, {
      fontFamily: 'Orbitron',
      fontSize: 15,
      bold: true,
      color: RGB.cyanSoft,
    });
    addTextBox(pid, c.conclusionBullets.map((b) => `◆  ${b}`).join('\n\n'), 7.04, 2.18, 5.46, 4.25, {
      fontSize: 13.5,
      color: RGB.slateLight,
    });
  }

  onProgress?.(85, 'Sending 10-slide layout batchUpdate to Google Slides...');
  await apiFetch(`${SLIDES_API}/${encodeURIComponent(presentationId!)}:batchUpdate`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests }),
  });

  onProgress?.(100, 'Google Slides presentation ready!');
  return {
    presentationId: presentationId!,
    url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    title: presentationTitle,
  };
}
