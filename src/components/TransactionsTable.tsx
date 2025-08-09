import type { Transaction } from "@/lib/parseExcel";

type Props = {
  data: Transaction[];
};

export default function TransactionsTable({ data }: Props) {
  function formatDate(date: Date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  return (
    <table className="w-full border-collapse border border-gray-300 text-sm">
      <thead className="bg-gray-100">
        <tr>
          <th className="border p-2">No.</th>
          <th className="border p-2">Date</th>
          <th className="border p-2">Description</th>
          <th className="border p-2">Amount</th>
        </tr>
      </thead>
      <tbody>
        {data.map((t, i) => (
          <tr key={i}>
            <td className="border p-2 text-center">{i + 1}</td>
            <td className="border p-2">{formatDate(t.date)}</td>
            <td className="border p-2">{t.description}</td>
            <td className="border p-2">{t.amount.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
