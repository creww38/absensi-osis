import { ChevronUp, ChevronDown } from "lucide-react";
import { useState } from "react";
import LoadingSpinner from "../UI/LoadingSpinner";
import EmptyState from "../UI/EmptyState";

const Table = ({
  columns,
  data,
  loading = false,
  emptyMessage = "Tidak ada data",
  onRowClick,
  sortable = false,
  onSort,
}) => {
  const [sortColumn, setSortColumn] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");

  const handleSort = (columnKey) => {
    if (!sortable || !onSort) return;

    let direction = "asc";
    if (sortColumn === columnKey && sortDirection === "asc") {
      direction = "desc";
    }

    setSortColumn(columnKey);
    setSortDirection(direction);
    onSort(columnKey, direction);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                  column.className || ""
                }`}
                onClick={() => handleSort(column.key)}
                style={{ cursor: sortable ? "pointer" : "default" }}
              >
                <div className="flex items-center space-x-1">
                  <span>{column.header}</span>
                  {sortable && sortColumn === column.key && (
                    <span>
                      {sortDirection === "asc" ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={`hover:bg-gray-50 ${
                onRowClick ? "cursor-pointer" : ""
              }`}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((column) => (
                <td
                  key={`${rowIndex}-${column.key}`}
                  className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${
                    column.cellClassName || ""
                  }`}
                >
                  {column.render
                    ? column.render(row[column.key], row)
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
