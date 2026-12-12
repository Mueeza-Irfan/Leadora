import { Lead } from "./types";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLeadsToCsv(leads: Lead[]): void {
  const headers = [
    "Company Name",
    "Domain",
    "Industry",
    "Location",
    "Employees",
    "Lead Score",
    "Match Summary",
    "Buying Signals",
    "Evidence Source URLs",
    "Outreach Subject",
    "Outreach Body",
  ];

  const rows = leads.map((lead) => [
    lead.companyName,
    lead.domain,
    lead.industry,
    lead.location,
    lead.employeeRange,
    lead.score,
    lead.matchSummary,
    lead.signals.map((s) => `[${s.category}] ${s.title}`).join(" | "),
    lead.evidence.map((e) => e.url).join(" | "),
    lead.outreach.subject,
    lead.outreach.body.replace(/\n+/g, " "),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute("download", `leadora-leads-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
