import { GitPullRequest, MoveRight } from 'lucide-react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useModalStore } from '../../store/modal';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

const PullRequests = ({
  title = "Recent PR's",
  data = [],
  footer = false,
  totalPages,
  currentPage,
  handleNextPage = () => {},
  handlePreviousPage = () => {},
}) => {
  let { setPrSummary, handlePrSummaryModal, handlePrReportModal, setPrReport } =
    useModalStore();

  let navigate = useNavigate();

  let handlePRSummary = (data) => {
    setPrSummary(data);
    handlePrSummaryModal(true);
  };

  let handlePRReport = (data) => {
    navigate(`/repository/report/${data.id}`);
    // setPrReport(data);
    // handlePrReportModal(true);
  };

  const columns = [
    {
      header: 'Title',
      accessorKey: 'prTitle',
    },
    {
      header: 'Project',
      accessorKey: 'repositoryTitle',
    },
    {
      header: 'Comments',
      accessorKey: 'commentCount',
    },
    {
      header: 'Origin',
      accessorKey: 'origin',
      cell: ({ row }) => (
        <div>
          <div className="text-white">{row.original.base}</div>
          <div className="flex items-center text-[12px]">
            ({row.original.head} <MoveRight /> {row.original.base})
          </div>
        </div>
      ),
    },
    {
      header: 'Summary',
      accessorKey: 'summary',
      cell: ({ row }) => (
        <div
          onClick={() => handlePRSummary(row.original.summary)}
          className={`text-${
            row.status === 'open' ? 'green' : 'red'
          }-600 hover:underline cursor-pointer`}
        >
          Review PR Summary
        </div>
      ),
    },
    {
      header: 'Report',
      accessorKey: 'report',
      cell: ({ row }) => (
        <>
          {row.original.report ? (
            <div
              onClick={() => handlePRReport(row.original.report)}
              className={`text-${
                row.status === 'open' ? 'green' : 'red'
              }-600 hover:underline cursor-pointer`}
            >
              Report
            </div>
          ) : (
            '-'
          )}
        </>
      ),
    },
    {
      header: 'Updated At',
      accessorKey: 'updatedAt',
      cell: ({ row }) => (
        <div className="text-gray-300">
          {new Date(row.original.updatedAt).toLocaleString()}
        </div>
      ),
    },
  ];
  const darkTheme = {
    tableWrapper: 'overflow-x-auto bg-whatsapp-gray rounded-md overflow-hidden',
    tableStyle: 'min-w-full divide-y divide-whatsapp-secondaryGreen',
    headerStyle: 'bg-whatsapp-gray text-left',
    bodyStyle:
      'bg-whatsapp-gray divide-y divide-gray-700 font-normal text-[14px]',
    rowStyle: 'hover:bg-whatsapp-inputField',
    cellStyle: 'px-6 py-4 whitespace-nowrap text-gray-300',
  };

  return (
    <div className="w-[calc(100vw-366px)]">
      {data.length ? (
        <>
          <h1 className="text-h1 font-bold text-white mb-8">{title}</h1>
          <div className="mb-[50px]">
            <Table
              columns={columns}
              data={data}
              theme={darkTheme}
              currentPage={currentPage}
              totalPages={totalPages}
              footer={footer}
              handleNextPage={handleNextPage}
              handlePreviousPage={handlePreviousPage}
            />
          </div>
        </>
      ) : (
        <>
          <NoRecordFound
            title="Ready for Contributions!"
            description="No open pull requests at the moment. Create a Pull Request for the base branch."
            icon={GitPullRequest}
          />
        </>
      )}
    </div>
  );
};

PullRequests.propTypes = {};

export { PullRequests };
