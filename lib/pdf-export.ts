import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { CandidateAnalysis } from "@/types";

export function generatePDFReport(candidates: CandidateAnalysis[]) {
  const doc = new jsPDF("landscape");
  
  doc.setFontSize(22);
  doc.text("CVision AI Report", 14, 20);
  
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
  doc.text(`Total Candidates Processed: ${candidates.length}`, 14, 38);

  const tableData = candidates.map((c) => [
    c.rank,
    c.name,
    `${c.overallMatchPercentage}%`,
    c.recommendation,
    c.email,
    c.phone,
    `${c.yearsOfExperience} yrs`,
    c.strengths.slice(0, 2).join(", ")
  ]);

  autoTable(doc, {
    startY: 45,
    head: [["Rank", "Name", "Match Score", "Recommendation", "Email", "Phone", "Exp", "Top Strengths"]],
    body: tableData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    styles: { fontSize: 9 },
  });

  doc.save("CVision_AI_Report.pdf");
}