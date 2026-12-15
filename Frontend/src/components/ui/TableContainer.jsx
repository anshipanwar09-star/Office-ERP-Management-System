import React from 'react';

const TableContainer = ({ children, title, subtitle, action, className = '' }) => {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          {children}
        </table>
      </div>
    </div>
  );
};

const TableHead = ({ children }) => {
  return (
    <thead className="bg-gray-50 border-b border-gray-200">
      {children}
    </thead>
  );
};

const TableHeaderCell = ({ children, className = '' }) => {
  return (
    <th className={`px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${className}`}>
      {children}
    </th>
  );
};

const TableRow = ({ children, className = '', onClick }) => {
  return (
    <tr 
      className={`border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 transition-colors ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
};

const TableCell = ({ children, className = '' }) => {
  return (
    <td className={`px-6 py-4 text-sm text-gray-700 ${className}`}>
      {children}
    </td>
  );
};

const TableBody = ({ children }) => {
  return (
    <tbody className="divide-y divide-gray-100">
      {children}
    </tbody>
  );
};

export { TableContainer, TableHead, TableHeaderCell, TableRow, TableCell, TableBody };
export default TableContainer;