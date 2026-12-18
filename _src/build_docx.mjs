// Builds legal/CIM_Beta_NDA_and_Terms_of_Use.docx from legal/content.mjs.
// Needs the `docx` package:  npm i docx   (or set NODE_PATH to a folder that has it)
import { createRequire } from "node:module";
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { VERSION, TITLE, KEY_POINTS, SECTIONS } from "../legal/content.mjs";
const require = createRequire(process.env.DOCX_FROM || import.meta.url);
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType, HeadingLevel, LevelFormat, Footer, PageNumber } = require("docx");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const G = "14513A", G2 = "1F7A55", TXT = "1B2B24", FONT = "Calibri";
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const thin = { style: BorderStyle.SINGLE, size: 4, color: "B7D9C6" };

const P = (t, o = {}) => new Paragraph({ spacing: { after: o.after ?? 120, line: 288 }, alignment: o.align, indent: o.indent, keepNext: o.keepNext, children: [new TextRun({ text: t, size: o.size ?? 22, bold: o.bold, italics: o.it, color: o.color ?? TXT, font: FONT })] });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const bullet = (t) => new Paragraph({ numbering: { reference: "b", level: 0 }, spacing: { after: 80, line: 276 }, children: [new TextRun({ text: t, size: 22, color: TXT, font: FONT })] });

function box(title, lines, fill = G, titleColor = "4CD982", textColor = "FFFFFF") {
  return new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [9360], rows: [new TableRow({ children: [new TableCell({
    width: { size: 9360, type: WidthType.DXA }, margins: { top: 140, bottom: 140, left: 240, right: 240 },
    borders: { top: none, bottom: none, right: none, left: { style: BorderStyle.SINGLE, size: 36, color: "4CD982" } },
    shading: { type: ShadingType.CLEAR, fill, color: "auto" },
    children: [new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: title, bold: true, size: 24, color: titleColor, font: FONT })] }),
      ...lines.map((l) => new Paragraph({ spacing: { after: 50 }, children: [new TextRun({ text: l, size: 21, color: textColor, font: FONT })] }))] })] })] });
}
function grid(rows, widths) {
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({ children: r.map((c, j) => new TableCell({ width: { size: widths[j], type: WidthType.DXA }, margins: { top: 90, bottom: 90, left: 120, right: 120 },
      borders: { top: thin, bottom: thin, left: thin, right: thin },
      shading: { type: ShadingType.CLEAR, fill: j === 0 ? "E8F5EE" : "FFFFFF", color: "auto" },
      children: [new Paragraph({ children: [new TextRun({ text: c, size: 21, bold: j === 0, color: j === 0 ? G : TXT, font: FONT })] })] })) })) });
}
const sp = () => new Paragraph({ spacing: { after: 120 }, children: [] });

const c = [];
c.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "CIM TECHNOLOGIES INC.", bold: true, size: 22, color: "4CD982", font: FONT })] }));
c.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: TITLE, bold: true, size: 44, color: G, font: FONT })] }));
c.push(P("CIM Revit Plugin, FusionEdge palette and beta website", { size: 26, color: G2 }));
c.push(P(`Version ${VERSION}`, { color: "5B6F65" }));
c.push(box("Draft for legal review", [
  "This document is a working draft prepared to protect CIM's product, ideas and know-how during the beta. It is not legal advice.",
  "Have Philippine counsel review it before use, in particular the sections marked in the review notes on the last page.",
  "The same text is shown on the invitation-only website, where invited companies accept it electronically. This Word version is for counsel review and for companies that prefer to sign a paper or PDF copy.",
]));
c.push(sp());
c.push(H2("The parties"));
c.push(grid([
  ["Disclosing party", "CIM Technologies Inc., a corporation organized under the laws of the Republic of the Philippines, with its principal office at [registered address] (\"CIM\")"],
  ["Participant", "[Company name], a [type of entity] organized under the laws of [country], with its principal office at [address] (the \"Participant\")"],
  ["Effective date", "[Date], or the date of electronic acceptance on the invitation-only website, whichever applies"],
], [2400, 6960]));
c.push(sp());
c.push(H2("In short"));
KEY_POINTS.forEach((k) => c.push(bullet(k)));
c.push(H1("Agreement"));
SECTIONS.forEach(([h, ps]) => { c.push(H2(h)); ps.forEach((p) => c.push(P(p, { indent: /^\([a-z]\)/.test(p) ? { left: 360 } : undefined }))); });

c.push(H1("Signatures"));
c.push(P("Signed by the authorized representatives of the parties. Electronic acceptance on the website has the same effect as signing below."));
c.push(grid([
  ["For CIM Technologies Inc.", "For the Participant"],
  ["Name:\n", "Name:\n"],
  ["Position:\n", "Position:\n"],
  ["Signature:\n\n", "Signature:\n\n"],
  ["Date:", "Date:"],
], [4680, 4680]));
c.push(sp());
c.push(H1("Review notes for counsel"));
c.push(P("Items to confirm or adjust before use. These notes are not part of the agreement.", { it: true, color: "5B6F65" }));
[
  "Parties: CIM's exact corporate name, entity type and registered address; whether FusionEdge is a separate legal entity that should be a party or a named beneficiary.",
  "Section 10: the five-year confidentiality tail and the trade secret carve-out. Confirm the length is enforceable and appropriate.",
  "Section 11: injunctive relief wording, waiver of bond and recovery of legal fees. Confirm these are enforceable and customary under Philippine law and procedure.",
  "Section 12: Philippine governing law and exclusive venue in Makati City. Consider arbitration (for example under the Philippine Dispute Resolution Center rules) as an alternative.",
  "Section 7: perpetual, irrevocable license to Feedback; consider whether an assignment is preferable.",
  "Section 8: limitation of liability and disclaimer wording.",
  "Section 9: Data Privacy Act of 2012 (RA 10173) notice. Confirm it matches CIM's privacy notice, and whether a separate consent or privacy notice link is needed on the login and acceptance pages.",
  "Section 13(b): electronic acceptance. Confirm it satisfies the Electronic Commerce Act (RA 8792) and the Rules on Electronic Evidence for your purposes, and whether a signed copy should also be required from key participants.",
  "Non-solicitation and non-competition are intentionally not included. The agreement only restricts using the Confidential Information. Decide whether you want more.",
  "Consider a short standalone mutual NDA for companies that will share their own project data with CIM.",
].forEach((t) => c.push(bullet(t)));

const doc = new Document({
  creator: "CIM Technologies Inc.", title: TITLE,
  styles: { default: { document: { run: { font: FONT, size: 22 } } }, paragraphStyles: [
    { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 36, bold: true, color: G }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: "4CD982", space: 4 } } } },
    { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true, color: G2 }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } } ] },
  numbering: { config: [{ reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u25A0", alignment: AlignmentType.LEFT, style: { run: { color: "4CD982", size: 18 }, paragraph: { indent: { left: 540, hanging: 300 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1200, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `CIM Beta Confidentiality Agreement  |  Version ${VERSION}  |  Page `, size: 18, color: "5B6F65", font: FONT }), new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "5B6F65", font: FONT })] })] }) },
    children: c }],
});
const out = join(root, "legal", "CIM_Beta_NDA_and_Terms_of_Use.docx");
writeFileSync(out, await Packer.toBuffer(doc));
console.log("wrote", out);
