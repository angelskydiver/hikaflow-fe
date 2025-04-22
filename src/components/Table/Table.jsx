import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useState } from 'react';

const Table = ({
  columns,
  data,
  theme,
  footer = false,
  totalPages,
  currentPage,
  handleNextPage = () => {},
  handlePreviousPage = () => {},
  searchable = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter data if searchable
  const filteredData =
    searchable && searchTerm
      ? data.filter((item) =>
          Object.values(item).some((val) =>
            String(val).toLowerCase().includes(searchTerm.toLowerCase())
          )
        )
      : data;

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const {
    tableWrapper,
    tableStyle,
    headerStyle,
    bodyStyle,
    rowStyle,
    cellStyle,
  } = theme;

  // Variant styling for tag states
  const getTagStyle = (status) => {
    const baseStyle = 'px-2.5 py-1 text-xs font-medium rounded-full';

    switch (status?.toLowerCase?.()) {
      case 'open':
        return `${baseStyle} bg-emerald-900/20 text-emerald-400 border border-emerald-700/30`;
      case 'closed':
        return `${baseStyle} bg-red-900/20 text-red-400 border border-red-700/30`;
      case 'pending':
        return `${baseStyle} bg-amber-900/20 text-amber-400 border border-amber-700/30`;
      case 'in progress':
      case 'in_progress':
        return `${baseStyle} bg-blue-900/20 text-blue-400 border border-blue-700/30`;
      case 'completed':
        return `${baseStyle} bg-purple-900/20 text-purple-400 border border-purple-700/30`;
      default:
        return `${baseStyle} bg-gray-800 text-gray-300`;
    }
  };

  // For rendering tags if cell contains status-like text
  const renderCellContent = (content) => {
    if (typeof content !== 'string') return content;

    const statusWords = [
      'open',
      'closed',
      'pending',
      'in progress',
      'completed',
      'in_progress',
    ];
    if (statusWords.includes(content.toLowerCase())) {
      return <span className={getTagStyle(content)}>{content}</span>;
    }

    return content;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${tableWrapper} bg-gradient-to-b from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/40 rounded-lg border border-whatsapp-gray/20 shadow-lg`}
    >
      {searchable && (
        <div className="p-4 border-b border-whatsapp-gray/20">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 bg-whatsapp-gray/30 border border-whatsapp-gray/20 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-transparent"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="max-h-[65vh] overflow-y-auto scroll-bar p-1">
        <table className={`${tableStyle} border-collapse`}>
          <thead className={`${headerStyle} sticky top-0 z-10`}>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-secondaryGreen/90"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`${cellStyle} font-semibold text-whatsapp-primaryGreen/90 text-sm tracking-wider uppercase border-b border-whatsapp-gray/20`}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className={`${bodyStyle} divide-y divide-whatsapp-gray/10`}>
            {table.getRowModel().rows.map((row, i) => (
              <motion.tr
                key={row.id}
                className={`${rowStyle} hover:bg-whatsapp-gray/10 transition-colors duration-150`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.03 }}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`${cellStyle} border-b border-whatsapp-gray/10`}
                  >
                    {renderCellContent(
                      flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
                  </td>
                ))}
              </motion.tr>
            ))}

            {table.getRowModel().rows.length === 0 && (
              <tr className="text-center">
                <td
                  colSpan={columns.length}
                  className="py-10 text-gray-400 bg-whatsapp-gray/10"
                >
                  {searchTerm ? 'No results found' : 'No data available'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {footer && (
        <div className="border-t border-whatsapp-gray/20 bg-whatsapp-secondaryGreen/50">
          <div className="px-4 py-3 flex justify-between items-center">
            <span className="text-sm text-gray-400">
              Showing{' '}
              <span className="font-medium text-white">
                {filteredData.length}
              </span>{' '}
              results
            </span>

            <div className="flex items-center gap-3">
              <button
                onClick={() => (currentPage > 1 ? handlePreviousPage() : null)}
                disabled={currentPage <= 1}
                className={`flex items-center justify-center w-8 h-8 rounded-md transition-all ${
                  currentPage > 1
                    ? 'bg-whatsapp-gray/20 hover:bg-whatsapp-gray/30 text-white'
                    : 'bg-whatsapp-gray/10 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <div className="flex items-center gap-1 text-sm">
                <span className="font-medium text-white">{currentPage}</span>
                <span className="text-gray-500">/</span>
                <span className="text-gray-400">{totalPages}</span>
              </div>

              <button
                onClick={() =>
                  currentPage < totalPages ? handleNextPage() : null
                }
                disabled={currentPage >= totalPages}
                className={`flex items-center justify-center w-8 h-8 rounded-md transition-all ${
                  currentPage < totalPages
                    ? 'bg-whatsapp-gray/20 hover:bg-whatsapp-gray/30 text-white'
                    : 'bg-whatsapp-gray/10 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

Table.propTypes = {
  columns: PropTypes.array.isRequired,
  data: PropTypes.array.isRequired,
  theme: PropTypes.shape({
    tableWrapper: PropTypes.string,
    tableStyle: PropTypes.string,
    headerStyle: PropTypes.string,
    bodyStyle: PropTypes.string,
    rowStyle: PropTypes.string,
    cellStyle: PropTypes.string,
  }),
  footer: PropTypes.bool,
  totalPages: PropTypes.number,
  currentPage: PropTypes.number,
  handleNextPage: PropTypes.func,
  handlePreviousPage: PropTypes.func,
  searchable: PropTypes.bool,
};

Table.defaultProps = {
  theme: {
    tableWrapper: '',
    tableStyle: 'min-w-full',
    headerStyle: '',
    bodyStyle: '',
    rowStyle: '',
    cellStyle: 'px-6 py-4 whitespace-nowrap text-sm text-white',
  },
  searchable: false,
};

export default Table;
