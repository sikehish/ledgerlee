import { useState } from "react";
import FileUploader from "@/components/FileUploader";
import TransactionsTable from "@/components/TransactionsTable";
import type { Transaction } from "@/lib/parseExcel";

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Ledgerlee</h1>
      <FileUploader onData={setTransactions} />
      {transactions.length > 0 && (
        <TransactionsTable data={transactions} />
      )}
    </div>
  );
}
