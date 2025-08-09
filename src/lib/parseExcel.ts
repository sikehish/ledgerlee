import * as XLSX from "xlsx";

export type Transaction = {
  date: Date;
  description: string;
  amount: number;
  closingBalance: number;
};

function parseDateValue(value: any): Date | null {
  if (!value) return null;

  // Excel serial date handling
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (!parsed) return null;
    return new Date(parsed.y, parsed.m - 1, parsed.d);
  }

  if (typeof value === "string") {
    const parts = value.trim().split(/[\/\-]/);
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      let year = parseInt(parts[2], 10);

      if (year < 100) {
        year += 2000;
      }

      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        return new Date(year, month, day);
      }
    }
  }

  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

export function parseExcel(file: File): Promise<Transaction[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        const headerRowIndex = rows.findIndex(
          (row) => row[0]?.toString().trim().toLowerCase() === "date"
        );
        if (headerRowIndex === -1) throw new Error("No 'Date' header found.");

        const headers = rows[headerRowIndex];
        const dateIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "date");
        const narrationIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "narration");
        const withdrawalIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "withdrawal amt.");
        const depositIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "deposit amt.");
        const closingBalanceIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "closing balance"); // NEW

        const summaryRowIndex = rows.findIndex(
          (row) => row[0]?.toString().trim().toLowerCase() === "statement summary  :-"
        );

        const lastRowIndex = summaryRowIndex !== -1 ? summaryRowIndex : rows.length;

        const transactions: Transaction[] = rows
          .slice(headerRowIndex + 1, lastRowIndex)
          .map((row) => {
            const parsedDate = parseDateValue(row[dateIndex]);
            if (!parsedDate) return null; // skip invalid dates

            const withdrawal = parseFloat(row[withdrawalIndex] ?? "0") || 0;
            const deposit = parseFloat(row[depositIndex] ?? "0") || 0;
            const closingBalance =
              closingBalanceIndex !== -1
                ? parseFloat(row[closingBalanceIndex] ?? "0") || 0
                : 0;

            const amount = deposit > 0 ? deposit : -withdrawal;

            return {
              date: parsedDate,
              description: row[narrationIndex] ?? "",
              amount,
              closingBalance, 
            };
          })
          .filter((t): t is Transaction => t !== null);

        resolve(transactions);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
