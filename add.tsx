import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, CalendarIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { addEntry, toISODate, type EntryType } from "@/lib/roznamcha-storage";

export const Route = createFileRoute("/add")({
  head: () => ({
    meta: [
      { title: "Add Entry — Digital Roznamcha" },
      { name: "description", content: "Record a new Wasooli or Adagi transaction." },
    ],
  }),
  component: AddEntryPage,
});

function AddEntryPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<EntryType | "">("");
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please enter a name");
    const amt = Number(amount);
    if (!amount || Number.isNaN(amt) || amt <= 0) return toast.error("Enter a valid amount");
    if (!type) return toast.error("Select a type");
    if (!date) return toast.error("Pick a date");

    setSubmitting(true);
    try {
      addEntry({
        name: name.trim(),
        amount: amt,
        type,
        date: toISODate(date),
        details: details.trim() || undefined,
      });
      toast.success("Entry saved");
      navigate({ to: "/" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-md px-5 py-6">
        <header className="flex items-center gap-2 mb-6">
          <Button asChild variant="ghost" size="icon" className="-ml-2">
            <Link to="/" aria-label="Back to home">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold text-foreground">Add Entry</h1>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Customer name"
              autoComplete="off"
              className="h-12 text-base"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="h-12 text-base"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Type</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType("Wasooli")}
                className={cn(
                  "h-12 rounded-md border text-sm font-medium transition",
                  type === "Wasooli"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background text-foreground hover:bg-accent",
                )}
              >
                Wasooli
              </button>
              <button
                type="button"
                onClick={() => setType("Adagi")}
                className={cn(
                  "h-12 rounded-md border text-sm font-medium transition",
                  type === "Adagi"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background text-foreground hover:bg-accent",
                )}
              >
                Adagi
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "h-12 w-full justify-start text-left font-normal text-base",
                    !date && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 size-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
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
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="details">Details (optional)</Label>
            <Textarea
              id="details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Notes about this entry"
              rows={3}
            />
          </div>

          <Button type="submit" disabled={submitting} className="h-12 text-base mt-2">
            {submitting ? "Saving..." : "Save Entry"}
          </Button>
        </form>
      </div>
    </main>
  );
}