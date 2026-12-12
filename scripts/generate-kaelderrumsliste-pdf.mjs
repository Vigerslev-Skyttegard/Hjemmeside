import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const outputPath = path.join(rootDir, "public", "kaelderrumsliste", "kaelderrumsliste-opslag.pdf");

const TARGET_URL = "https://skyttegaardvej.dk/kaelderrumsliste/";

const FONT_SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
const FONT_SANS_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
const FONT_SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf";
const FONT_MONO_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf";

const COLORS = {
  accent: "#f56a6a",
  warnBg: "#fff5f5",
  warnBorder: "#f5b5b5",
  warnAccent: "#b91c1c",
  ink: "#3d4449",
  body: "#4b5563",
  muted: "#6b7280",
  border: "#d2d7d9",
  surface: "#f8fafc",
  white: "#ffffff",
  black: "#111827"
};

function drawVectorQr(doc, text, x, y, size) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "H" });
  const moduleCount = qr.modules.size;
  const quietModules = 4;
  const totalModules = moduleCount + quietModules * 2;
  const cellSize = size / totalModules;

  doc.save().rect(x, y, size, size).fillColor(COLORS.white).fill();
  doc.fillColor(COLORS.black);

  for (let row = 0; row < moduleCount; row += 1) {
    for (let col = 0; col < moduleCount; col += 1) {
      if (qr.modules.get(row, col)) {
        const px = x + (col + quietModules) * cellSize;
        const py = y + (row + quietModules) * cellSize;
        doc.rect(px, py, cellSize + 0.05, cellSize + 0.05).fill();
      }
    }
  }
  doc.restore();
}

function drawRoundedRect(doc, x, y, w, h, r = 5) {
  doc.roundedRect(x, y, w, h, r);
}

function drawLanguageColumn(doc, opts) {
  const {
    x,
    width,
    langTag,
    tagColor,
    whyTitle,
    whyP1,
    whyP2,
    warnTitle,
    warnP1,
    warnP2Bold,
    warnP3,
    stepsTitle,
    steps,
    helpText
  } = opts;

  let y = 105;

  // Language badge bar
  doc.save();
  drawRoundedRect(doc, x, y, 64, 17, 3);
  doc.fillColor(tagColor).fill();
  doc.restore();

  doc
    .font(FONT_SANS_BOLD)
    .fontSize(8)
    .fillColor(COLORS.white)
    .text(langTag, x, y + 4, { width: 64, align: "center", lineBreak: false });

  y += 24;

  // Section 1: Why
  doc
    .font(FONT_SANS_BOLD)
    .fontSize(10.2)
    .fillColor(COLORS.ink)
    .text(whyTitle, x, y, { width });

  y += 15;

  const whyBoxH = 112;
  doc.save();
  drawRoundedRect(doc, x, y, width, whyBoxH, 4);
  doc.lineWidth(0.9).fillAndStroke(COLORS.surface, COLORS.border);
  drawRoundedRect(doc, x, y, width, whyBoxH, 4);
  doc.clip();
  doc.rect(x, y, 4, whyBoxH).fillColor(COLORS.ink).fill();
  doc.restore();

  const innerX = x + 13;
  const innerW = width - 22;

  doc
    .font(FONT_SANS)
    .fontSize(8.6)
    .fillColor(COLORS.body)
    .text(whyP1, innerX, y + 9, { width: innerW, lineGap: 1.6 });

  doc
    .font(FONT_SANS_BOLD)
    .fontSize(8.6)
    .fillColor(COLORS.ink)
    .text(whyP2, innerX, y + 66, { width: innerW, lineGap: 1.6 });

  y += whyBoxH + 12;

  // Section 2: Deadline & Consequence
  doc
    .font(FONT_SANS_BOLD)
    .fontSize(10.2)
    .fillColor(COLORS.warnAccent)
    .text(warnTitle, x, y, { width });

  y += 15;

  const warnBoxH = 138;
  doc.save();
  drawRoundedRect(doc, x, y, width, warnBoxH, 4);
  doc.lineWidth(0.9).fillAndStroke(COLORS.warnBg, COLORS.warnBorder);
  drawRoundedRect(doc, x, y, width, warnBoxH, 4);
  doc.clip();
  doc.rect(x, y, 4, warnBoxH).fillColor(COLORS.accent).fill();
  doc.restore();

  doc
    .font(FONT_SANS)
    .fontSize(8.5)
    .fillColor(COLORS.body)
    .text(warnP1, innerX, y + 9, { width: innerW, lineGap: 1.5 });

  doc
    .font(FONT_SANS_BOLD)
    .fontSize(8.5)
    .fillColor(COLORS.ink)
    .text(warnP2Bold, innerX, y + 40, { width: innerW, lineGap: 1.5 });

  doc
    .font(FONT_SANS)
    .fontSize(8.5)
    .fillColor(COLORS.body)
    .text(warnP3, innerX, y + 90, { width: innerW, lineGap: 1.5 });

  y += warnBoxH + 12;

  // Section 3: 3 Steps
  doc
    .font(FONT_SANS_BOLD)
    .fontSize(10.2)
    .fillColor(COLORS.ink)
    .text(stepsTitle, x, y, { width });

  y += 16;

  steps.forEach((step, idx) => {
    doc.save();
    drawRoundedRect(doc, x, y + 1, 16, 16, 3);
    doc.fillColor(COLORS.accent).fill();
    doc.restore();

    doc
      .font(FONT_SANS_BOLD)
      .fontSize(8.5)
      .fillColor(COLORS.white)
      .text(String(idx + 1), x, y + 4, { width: 16, align: "center", lineBreak: false });

    doc
      .font(FONT_SANS)
      .fontSize(8.6)
      .fillColor(COLORS.body)
      .text(step, x + 23, y + 1.5, { width: width - 23, lineGap: 1.4 });

    y += 27;
  });

  // Contact note
  doc
    .font(FONT_SANS)
    .fontSize(8.1)
    .fillColor(COLORS.muted)
    .text(helpText, x, y + 3, { width, lineGap: 1.4 });
}

async function generatePdf() {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 24, bottom: 18, left: 36, right: 36 },
    info: {
      Title: "Kælderrumsliste, opslag på dansk og engelsk",
      Author: "Ejerforeningen Skyttegårdvej 1-11 Vigerslevvej 144-148",
      Subject: "Registrering og oprydning i ejendommens kælderrum",
      Keywords: "kælderrum, kælderrumsliste, basement room, QR kode"
    }
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  const pageWidth = doc.page.width;
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;

  // Top coral accent rule
  doc.rect(marginX, 24, contentWidth, 4).fillColor(COLORS.accent).fill();

  // Masthead kicker
  doc
    .font(FONT_SANS_BOLD)
    .fontSize(8)
    .fillColor(COLORS.accent)
    .text("EJERFORENINGEN SKYTTEGÅRDVEJ 1-11, VIGERSLEVVEJ 144-148", marginX, 35, {
      width: contentWidth * 0.72,
      lineBreak: false
    });

  doc
    .font(FONT_SANS_BOLD)
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text("OPSLAG OG NOTICE", marginX, 35, {
      width: contentWidth,
      align: "right",
      lineBreak: false
    });

  // Bilingual Headline
  doc
    .font(FONT_SERIF_BOLD)
    .fontSize(18.5)
    .fillColor(COLORS.ink)
    .text("Oprydning og registrering af kælderrum", marginX, 51, {
      width: contentWidth,
      lineBreak: false
    });

  doc
    .font(FONT_SANS)
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text("Basement Storage Room Cleanup and Registration (Dansk og English)", marginX, 76, {
      width: contentWidth,
      lineBreak: false
    });

  // Header divider
  doc
    .moveTo(marginX, 96)
    .lineTo(marginX + contentWidth, 96)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();

  // Two side-by-side columns
  const colGap = 20;
  const colWidth = (contentWidth - colGap) / 2;
  const leftX = marginX;
  const rightX = marginX + colWidth + colGap;

  // Center vertical divider between columns
  doc
    .moveTo(marginX + colWidth + colGap / 2, 105)
    .lineTo(marginX + colWidth + colGap / 2, 578)
    .lineWidth(0.75)
    .strokeColor(COLORS.border)
    .stroke();

  drawLanguageColumn(doc, {
    x: leftX,
    width: colWidth,
    langTag: "DANSK",
    tagColor: COLORS.accent,
    whyTitle: "Hvorfor modtager I denne besked?",
    whyP1:
      "Igennem mange år har der været rod i kælderrummene i forhold til, hvem der har hvilke rum. Nogle har flere rum, mens andre slet ikke har noget kælderrum.",
    whyP2:
      "Det er af den grund, at vi netop nu begynder at rette op på det, og derfor beder vi alle oplyse deres rum.",
    warnTitle: "Vigtig frist frem til marts måned",
    warnP1:
      "Processen kører frem til marts måned (medmindre alle har meldt ind før da).",
    warnP2Bold:
      "Efter marts bliver låsen klippet på de uoplyste kælderrum, og indholdet bliver sendt til storskrald.",
    warnP3:
      "Ejerforeningen opsætter herefter sin egen lås, så rummene kan tildeles de ejere, der ikke har et kælderrum.",
    stepsTitle: "Sådan melder du ind:",
    steps: [
      "Scan QR-koden nedenfor med mobilens kamera.",
      "Vælg først din adresse og derefter dit kælderrum.",
      "Bekræft dit valg og tryk Send (emne: Kælderrumsliste)."
    ],
    helpText: "Intet kælderrum eller spørgsmål? Skriv til bestyrelsen@skyttegaardvej.dk"
  });

  drawLanguageColumn(doc, {
    x: rightX,
    width: colWidth,
    langTag: "ENGLISH",
    tagColor: COLORS.ink,
    whyTitle: "Why are you receiving this notice?",
    whyP1:
      "For many years there has been confusion regarding which basement storage rooms belong to which apartments. Some have multiple rooms, while others have none.",
    whyP2:
      "For this reason, we are now beginning to fix this, and we ask all apartments to report which room they use.",
    warnTitle: "Important deadline until March",
    warnP1:
      "This process runs until March (unless all apartments have reported in earlier).",
    warnP2Bold:
      "After March, unreported storage rooms will have their locks cut and their contents sent to bulky waste.",
    warnP3:
      "The association will then install its own locks so these rooms can be assigned to owners without a storage room.",
    stepsTitle: "How to report your room:",
    steps: [
      "Scan the QR code below with your phone camera.",
      "Select your address first and then your room number.",
      "Confirm your selection and press Send (subject: Kælderrumsliste)."
    ],
    helpText: "No storage room or questions? Email bestyrelsen@skyttegaardvej.dk"
  });

  // Shared QR Code Hero Card at bottom
  const qrCardY = 594;
  const qrCardH = 184;

  doc.save();
  drawRoundedRect(doc, marginX, qrCardY, contentWidth, qrCardH, 6);
  doc.lineWidth(1.1).fillAndStroke(COLORS.white, COLORS.border);
  doc.restore();

  const qrSize = 158;
  const qrX = marginX + 18;
  const qrY = qrCardY + (qrCardH - qrSize) / 2;
  drawVectorQr(doc, TARGET_URL, qrX, qrY, qrSize);

  const qrRightX = qrX + qrSize + 20;
  const qrRightW = marginX + contentWidth - qrRightX - 18;

  doc
    .font(FONT_SANS_BOLD)
    .fontSize(8.2)
    .fillColor(COLORS.accent)
    .text("DIREKTE LINK TIL FORMULAREN", qrRightX, qrCardY + 18, { width: qrRightW });

  doc
    .font(FONT_SERIF_BOLD)
    .fontSize(14.5)
    .fillColor(COLORS.ink)
    .text("Scan QR-koden (Scan the QR code)", qrRightX, qrCardY + 33, { width: qrRightW });

  doc
    .font(FONT_SANS)
    .fontSize(8.8)
    .fillColor(COLORS.body)
    .text(
      "Åbn kameraet på din telefon og scan koden for at åbne siden direkte. Open your phone camera and scan the code to open the page directly.",
      qrRightX,
      qrCardY + 56,
      { width: qrRightW, lineGap: 2.2 }
    );

  // URL box
  const urlBoxY = qrCardY + 114;
  doc.save();
  drawRoundedRect(doc, qrRightX, urlBoxY, qrRightW, 27, 4);
  doc.lineWidth(0.75).fillAndStroke(COLORS.surface, COLORS.border);
  doc.restore();

  doc
    .font(FONT_MONO_BOLD)
    .fontSize(8.8)
    .fillColor(COLORS.ink)
    .text(TARGET_URL, qrRightX + 8, urlBoxY + 8, {
      width: qrRightW - 16,
      align: "center",
      link: TARGET_URL,
      underline: false
    });

  doc
    .font(FONT_SANS)
    .fontSize(8.2)
    .fillColor(COLORS.muted)
    .text(
      "Emne: Kælderrumsliste, format: kælderrum [nr] - [adresse]",
      qrRightX,
      qrCardY + 151,
      { width: qrRightW }
    );

  // Footer
  doc
    .moveTo(marginX, 792)
    .lineTo(marginX + contentWidth, 792)
    .lineWidth(0.75)
    .strokeColor(COLORS.border)
    .stroke();

  doc
    .font(FONT_SANS)
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text(
      "På forhånd tak (Thank you for your cooperation). Bestyrelsen, Ejerforeningen Skyttegårdvej 1-11, Vigerslevvej 144-148",
      marginX,
      800,
      { width: contentWidth, align: "center", lineBreak: false }
    );

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  console.log(`Generated bilingual 1-page PDF at ${outputPath}`);
}

generatePdf().catch((err) => {
  console.error(err);
  process.exit(1);
});
