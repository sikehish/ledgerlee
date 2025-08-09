import { useState, useMemo } from "react";
import type { Transaction } from "@/lib/parseExcel";

type Props = {
  data: Transaction[];
};

export default function TransactionsTable({ data }: Props) {
  const [sortBy, setSortBy] = useState<keyof Transaction>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [filterText, setFilterText] = useState("");

  function formatDate(date: Date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  function formatNumber(num: number) {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function handleSort(column: keyof Transaction) {
    if (column === sortBy) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortDirection("asc");
    }
  }

  const filteredAndSorted = useMemo(() => {
    return [...data]
      .filter((t) =>
        t.description.toLowerCase().includes(filterText.toLowerCase())
      )
      .sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (valA instanceof Date && valB instanceof Date) {
          return sortDirection === "asc"
            ? valA.getTime() - valB.getTime()
            : valB.getTime() - valA.getTime();
        }
        if (typeof valA === "string" && typeof valB === "string") {
          return sortDirection === "asc"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }
        if (typeof valA === "number" && typeof valB === "number") {
          return sortDirection === "asc" ? valA - valB : valB - valA;
        }
        return 0;
      });
  }, [data, filterText, sortBy, sortDirection]);

  const totals = useMemo(() => {
    let deposits = 0;
    let withdrawals = 0;
    for (const t of filteredAndSorted) {
      if (t.amount > 0) deposits += t.amount;
      else withdrawals += t.amount;
    }
    return {
      deposits,
      withdrawals,
      net: deposits + withdrawals,
    };
  }, [filteredAndSorted]);

  const balances = useMemo(() => {
    if (filteredAndSorted.length === 0) {
      return { opening: 0, closing: 0 };
    }
    const opening = filteredAndSorted[0].closingBalance - filteredAndSorted[0].amount;
    const closing = filteredAndSorted[filteredAndSorted.length - 1].closingBalance;
    return { opening, closing };
  }, [filteredAndSorted]);

  const renderSortArrow = (column: keyof Transaction) => {
    if (sortBy !== column) return null;
    return sortDirection === "asc" ? " ▲" : " ▼";
  };

  return (
    <div className="space-y-2">
      <input
        type="text"
        placeholder="Filter by description..."
        className="border px-2 py-1 text-sm w-full"
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
      />

      <table className="w-full border-collapse border border-gray-300 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">No.</th>
            <th
              className="border p-2 cursor-pointer"
              onClick={() => handleSort("date")}
            >
              Date{renderSortArrow("date")}
            </th>
            <th
              className="border p-2 cursor-pointer"
              onClick={() => handleSort("description")}
            >
              Description{renderSortArrow("description")}
            </th>
            <th
              className="border p-2 cursor-pointer text-right"
              onClick={() => handleSort("amount")}
            >
              Amount{renderSortArrow("amount")}
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredAndSorted.map((t, i) => (
            <tr key={i}>
              <td className="border p-2 text-center">{i + 1}</td>
              <td className="border p-2">{formatDate(t.date)}</td>
              <td className="border p-2">{t.description}</td>
              <td
                className={`border p-2 text-right ${
                  t.amount < 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                {formatNumber(t.amount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-50 font-bold">
          <tr>
            <td colSpan={3} className="border p-2 text-right">
              Total Deposits
            </td>
            <td className="border p-2 text-right text-green-600">
              {formatNumber(totals.deposits)}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border p-2 text-right">
              Total Withdrawals
            </td>
            <td className="border p-2 text-right text-red-600">
              {formatNumber(totals.withdrawals)}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border p-2 text-right">
              Net Balance
            </td>
            <td
              className={`border p-2 text-right ${
                totals.net < 0 ? "text-red-600" : "text-green-600"
              }`}
            >
              {formatNumber(totals.net)}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border p-2 text-right">
              Opening Balance
            </td>
            <td className="border p-2 text-right">
              {formatNumber(balances.opening)}
            </td>
          </tr>
          <tr>
            <td colSpan={3} className="border p-2 text-right">
              Closing Balance
            </td>
            <td className="border p-2 text-right">
              {formatNumber(balances.closing)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
