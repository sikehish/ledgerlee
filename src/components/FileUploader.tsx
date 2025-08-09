import React from "react";
import { parseExcel, type Transaction } from "@/lib/parseExcel";

type Props = {
  onData: (data: Transaction[]) => void;
};

export default function FileUploader({ onData }: Props) {
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const transactions = await parseExcel(file);
      onData(transactions);
    } catch (err) {
      console.error("Failed to parse file", err);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <input
        type="file"
        accept=".xls,.xlsx"
        onChange={handleFile}
        className="block w-full text-sm text-gray-500"
      />
    </div>
  );
}
