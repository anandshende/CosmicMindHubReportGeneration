import jsPDF from "jspdf";
import type { Report } from "./store";

const LINES = [
  "This report is generated through the C-O-S-M-I-C Transformation Method\u2122, a",
  "framework that reads identity, subconscious conditioning and timing together",
  "rather than in isolation.",
  "",
  "1. Core identity signature",
  "Your chart points to a builder-communicator pattern: you gather meaning quickly,",
  "but you hold decisions longer than you need to. The delay is not indecision, it is",
  "an inherited safety strategy.",
  "",
  "2. Subconscious drivers",
  "Approval and competence sit at the centre of your motivation loop. When these",
  "feel threatened, effort increases while clarity decreases. Naming the loop is the",
  "first release point.",
  "",
  "3. Patterns to release",
  "- Over-preparing before acting",
  "- Taking responsibility for other people's emotional weather",
  "- Measuring rest against output",
  "",
  "4. Timing map (next 12 months)",
  "Months 1-3: consolidation. Months 4-7: a visible opening for a new direction.",
  "Months 8-12: partnership and negotiation cycles strengthen.",
  "",
  "5. Reprogramming practice",
  "A short daily identity statement, paired with one decision made inside 24 hours,",
  "retrains the delay pattern faster than analysis will.",
  "",
  "This is a demonstration report generated for preview purposes.",
];

export function downloadReportPdf(report: Report) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth();

  doc.setFillColor(21, 32, 66);
  doc.rect(0, 0, width, 130, "F");
  doc.setTextColor(232, 196, 122);
  doc.setFont("times", "bold");
  doc.setFontSize(11);
  doc.text("COSMIC MIND HUB", 48, 52);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text(report.title, 48, 84);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Prepared for ${report.subject} by Amit Narang`, 48, 106);

  doc.setTextColor(30, 30, 40);
  doc.setFontSize(10);
  let y = 168;
  const d = report.details;
  [
    `Name: ${d.name}`,
    `Date of birth: ${d.dob}    Time: ${d.tob}`,
    `Place of birth: ${d.pob}`,
    `Gender: ${d.gender}`,
    d.focus ? `Focus: ${d.focus}` : "",
  ]
    .filter(Boolean)
    .forEach((line) => {
      doc.text(line, 48, y);
      y += 16;
    });

  y += 14;
  doc.setDrawColor(232, 196, 122);
  doc.line(48, y, width - 48, y);
  y += 26;

  LINES.forEach((line) => {
    if (y > 780) {
      doc.addPage();
      y = 64;
    }
    if (/^\d\./.test(line)) {
      doc.setFont("helvetica", "bold");
    } else {
      doc.setFont("helvetica", "normal");
    }
    doc.text(line, 48, y);
    y += line === "" ? 8 : 16;
  });

  doc.save(`${report.title.replace(/\s+/g, "-").toLowerCase()}-${report.subject || "report"}.pdf`);
}
