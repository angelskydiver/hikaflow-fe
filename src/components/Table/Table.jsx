import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PropTypes from 'prop-types';
import React from 'react';

const Table = ({
  columns,
  data,
  theme,
  footer = false,
  totalPages,
  currentPage,
  handleNextPage = () => {},
  handlePreviousPage = () => {},
}) => {
  const table = useReactTable({
    data,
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

  return (
    <div className={tableWrapper}>
      <div className="max-h-[60vh] overflow-y-auto scroll-bar">
        <table className={tableStyle}>
          <thead className={headerStyle}>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className={cellStyle}>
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
          <tbody className={`${bodyStyle}`}>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className={rowStyle}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className={cellStyle}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer ? (
        <div className="relative h-[50px]">
          <div className="fixed scroll-bar right-5 p-3 w-full flex justify-end items-center">
            <ChevronLeft
              onClick={() => (currentPage > 1 ? handlePreviousPage() : null)}
              className={`cursor-pointer`}
              strokeWidth={1.25}
            />
            <div className="">
              <span className="text-white">{currentPage}</span>/
              <span>{totalPages}</span>
            </div>
            <ChevronRight
              onClick={() =>
                currentPage < totalPages ? handleNextPage() : null
              }
              className={`cursor-pointer`}
              strokeWidth={1.25}
            />
          </div>
        </div>
      ) : null}
    </div>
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
};

Table.defaultProps = {
  theme: {
    tableWrapper: 'overflow-x-auto',
    tableStyle: 'min-w-full divide-y divide-gray-200',
    headerStyle: 'bg-gray-50',
    bodyStyle: 'bg-white divide-y divide-gray-200',
    rowStyle: '',
    cellStyle: 'px-6 py-4 whitespace-nowrap',
  },
};

export default Table;
