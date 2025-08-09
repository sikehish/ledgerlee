import * as XLSX from "xlsx";

export type Transaction = {
  date: Date;
  description: string;
  amount: number;
};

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

        // 1️⃣ Find header row
        const headerRowIndex = rows.findIndex(
          (row) => row[0]?.toString().trim().toLowerCase() === "date"
        );
        if (headerRowIndex === -1) throw new Error("No 'Date' header found.");

        const headers = rows[headerRowIndex];
        const dateIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "date");
        const narrationIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "narration");
        const withdrawalIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "withdrawal amt.");
        const depositIndex = headers.findIndex((h) => h?.toString().trim().toLowerCase() === "deposit amt.");

        // 2️⃣ Find summary start
        const summaryRowIndex = rows.findIndex(
          (row) => row[0]?.toString().trim().toLowerCase().startsWith("statement summary")
        );

        // If no summary row, just go till the end
        const lastRowIndex = summaryRowIndex !== -1 ? summaryRowIndex : rows.length;

        // 3️⃣ Process valid transactions
        const transactions: Transaction[] = rows
          .slice(headerRowIndex + 1, lastRowIndex) // between header & summary
          .filter((row) => {
            const dateValue = row[dateIndex];
            return dateValue && !isNaN(new Date(dateValue).getTime());
          })
          .map((row) => {
            const withdrawal = parseFloat(row[withdrawalIndex] ?? "0") || 0;
            const deposit = parseFloat(row[depositIndex] ?? "0") || 0;
            const amount = deposit > 0 ? deposit : -withdrawal;

            return {
              date: new Date(row[dateIndex]),
              description: row[narrationIndex] ?? "",
              amount,
            };
          });

        resolve(transactions);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
