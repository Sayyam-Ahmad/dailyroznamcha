import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, ArrowDown, ArrowUp, CalendarIcon, Download, Inbox, X } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  getAll,
  formatCurrency,
  toISODate,
  type Entry,
  type EntryType,
} from "@/lib/roznamcha-storage";

type TypeFilter = EntryType | "All";

export const Route = createFileRoute("/view")({
  head: () => ({
    meta: [
      { title: "View Roznamcha — Digital Roznamcha" },
      { name: "description", content: "Search Wasooli and Adagi entries by date and view totals." },
    ],
  }),
  component: ViewPage,
});

function ViewPage() {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [allEntries, setAllEntries] = useState<Entry[]>([]);

  useEffect(() => {
    setAllEntries(getAll());
  }, []);

  const results = useMemo(() => {
    const iso = date ? toISODate(date) : null;
    return allEntries
      .filter((e) => (iso ? e.date === iso : true))
      .filter((e) => (typeFilter === "All" ? true : e.type === typeFilter))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [allEntries, date, typeFilter]);

  const total = results.reduce((s, e) => s + e.amount, 0);
  const wasooliTotal = results
    .filter((e) => e.type === "Wasooli")
    .reduce((s, e) => s + e.amount, 0);
  const adagiTotal = results
    .filter((e) => e.type === "Adagi")
    .reduce((s, e) => s + e.amount, 0);

  function handleDownload() {
    const doc = new jsPDF();
    const stamp = date ? toISODate(date) : "all";
    const title = "Digital Roznamcha Report";
    const subtitle = date ? `Date: ${format(date, "PPP")}` : "All dates";

    doc.setFontSize(16);
    doc.text(title, 14, 16);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(subtitle, 14, 23);
    if (typeFilter !== "All") doc.text(`Type: ${typeFilter}`, 14, 29);

    autoTable(doc, {
      startY: typeFilter !== "All" ? 34 : 28,
      head: [["Date", "Name", "Type", "Amount (Rs.)", "Details"]],
      body: results.map((e) => [
        e.date,
        e.name,
        e.type,
        e.amount.toLocaleString("en-PK"),
        e.details ?? "",
      ]),
      headStyles: { fillColor: [34, 139, 87] },
      styles: { fontSize: 10 },
    });

    // @ts-expect-error - lastAutoTable is added by autoTable
    const endY = doc.lastAutoTable.finalY + 8;
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text(`Wasooli (Received): Rs. ${wasooliTotal.toLocaleString("en-PK")}`, 14, endY);
    doc.text(`Adagi (Given): Rs. ${adagiTotal.toLocaleString("en-PK")}`, 14, endY + 6);
    doc.setFont("helvetica", "bold");
    doc.text(`Grand Total: Rs. ${total.toLocaleString("en-PK")}`, 14, endY + 14);

    doc.save(`roznamcha-${stamp}.pdf`);
  }

  return (
    <main className="min-h-screen bg-background pb-32">
      <div className="mx-auto w-full max-w-md px-5 py-6">
        <header className="flex items-center gap-2 mb-6">
          <Button asChild variant="ghost" size="icon" className="-ml-2">
            <Link to="/" aria-label="Back to home">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold text-foreground">Roznamcha Report</h1>
        </header>

        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex flex-col gap-2">
            <Label>Filter by date (optional)</Label>
            <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "h-12 flex-1 justify-start text-left font-normal text-base",
                    !date && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {date ? format(date, "PPP") : <span>All dates</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            {date && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => setDate(undefined)}
                aria-label="Clear date filter"
              >
                <X className="size-4" />
              </Button>
            )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {(["All", "Wasooli", "Adagi"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={cn(
                    "h-11 rounded-md border text-sm font-medium transition",
                    typeFilter === t
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background text-foreground hover:bg-accent",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleDownload}
            disabled={results.length === 0}
            variant="outline"
            className="h-12 text-base"
          >
            <Download className="mr-2 size-4" />
            Download PDF
          </Button>
        </section>

        <section className="mt-6">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <Inbox className="size-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {allEntries.length === 0
                  ? "No entries yet. Add your first entry from the home page."
                  : "No entries match the selected filters."}
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {results.map((e) => (
                <li
                  key={e.id}
                  className="rounded-xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground truncate">{e.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {format(new Date(e.date + "T00:00:00"), "PPP")}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={cn(
                          "font-semibold",
                          e.type === "Wasooli"
                            ? "text-green-600 dark:text-green-500"
                            : "text-red-600 dark:text-red-500",
                        )}
                      >
                        {formatCurrency(e.amount)}
                      </div>
                      <span
                        className={cn(
                          "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                          e.type === "Wasooli"
                            ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
                        )}
                      >
                        {e.type === "Wasooli" ? (
                          <ArrowDown className="size-3" />
                        ) : (
                          <ArrowUp className="size-3" />
                        )}
                        {e.type}
                      </span>
                    </div>
                  </div>
                  {e.details && (
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap break-words">
                      {e.details}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {results.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-card/95 backdrop-blur">
          <div className="mx-auto w-full max-w-md px-5 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-500">
                <ArrowDown className="size-3" /> Wasooli: {formatCurrency(wasooliTotal)}
              </span>
              <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-500">
                <ArrowUp className="size-3" /> Adagi: {formatCurrency(adagiTotal)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Total</span>
              <span className="text-lg font-bold text-foreground">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}