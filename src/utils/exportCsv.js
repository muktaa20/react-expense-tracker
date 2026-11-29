// Turns a list of transactions into a .csv file and downloads it
export function exportToCsv(list) {
  const header = ["Type", "Title", "Category", "Date", "Amount", "Tax", "Original Amount", "Original Currency", "Exchange Rate", "Km", "Rate per Km", "Note", "Tags"];

  const rows = list.map((item) => [
    item.type === "income" ? "Income" : "Expense",
    item.title,
    item.category,
    item.date,
    item.amount,
    item.tax || "",
    item.original ? item.original.amount : "",
    item.original ? item.original.currency : "",
    item.original ? item.original.rate : "",
    item.mileage ? item.mileage.km : "",
    item.mileage ? item.mileage.rate : "",
    item.note || "",
    (item.tags || []).join("; "),
  ]);

  // Wrap every value in quotes so commas inside titles don't break the file
  const csv = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  // Create a temporary download link and click it
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "transactions.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
