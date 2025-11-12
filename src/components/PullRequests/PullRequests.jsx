import {
  GitPullRequest,
  GitPullRequestArrow,
  Loader,
  MoveRight,
  Sparkles,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGamificationStore } from '../../store/gamification';
import { useModalStore } from '../../store/modal';
import PRAIPromptsModal from '../Modals/PRAIPromptsModal';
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
  isLoading = false,
}) => {
  let { setPrSummary, handlePrSummaryModal, handlePrReportModal, setPrReport } =
    useModalStore();
  const { incrementPRCount } = useGamificationStore();

  let navigate = useNavigate();
  const [localLoading, setLocalLoading] = useState(false);

  // AI Prompts modal state
  const [showPRAIPrompts, setShowPRAIPrompts] = useState(false);
  const [selectedPullRequest, setSelectedPullRequest] = useState(null);

  // Track PR creation
  useEffect(() => {
    if (data.length > 0) {
      // Increment PR count for each new PR
      data.forEach(() => {
        incrementPRCount();
      });
    }
  }, [data]);

  let handlePRSummary = (data) => {
    setPrSummary(data);
    handlePrSummaryModal(true);
  };

  let handlePRReport = (data) => {
    setLocalLoading(true);
    navigate(`/repository/report/${data.id}`);
    // setPrReport(data);
    // handlePrReportModal(true);
  };

  let handleAIPrompts = (prData) => {
    setSelectedPullRequest(prData);
    setShowPRAIPrompts(true);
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
            ({row.original.head} <MoveRight className="mx-1 h-3 w-3" />{' '}
            {row.original.base})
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
          className="text-whatsapp-primaryGreen hover:underline cursor-pointer transition-colors"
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
              className="text-whatsapp-primaryGreen hover:underline cursor-pointer transition-colors"
            >
              Report
            </div>
          ) : (
            <span className="text-gray-500">-</span>
          )}
        </>
      ),
    },
    {
      header: 'AI Prompts',
      accessorKey: 'aiPrompts',
      cell: ({ row }) => (
        <>
          {row.original.contextualPrompt ? (
            <button
              onClick={() => handleAIPrompts(row.original)}
              className="flex items-center space-x-2 px-3 py-1 bg-gradient-to-r from-whatsapp-primaryGreen/20 to-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:from-whatsapp-primaryGreen/30 hover:to-whatsapp-primaryGreen/20 transition-all border border-whatsapp-primaryGreen/30 hover:border-whatsapp-primaryGreen/50 text-sm shadow-sm"
              title="View AI Improvement Prompts"
            >
              <Sparkles className="h-4 w-4" />
              <span>View Prompts</span>
            </button>
          ) : (
            <span className="text-gray-500">-</span>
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
    tableWrapper:
      'overflow-x-auto bg-whatsapp-gray rounded-md overflow-hidden shadow-lg border border-gray-800',
    tableStyle: 'min-w-full divide-y divide-whatsapp-secondaryGreen',
    headerStyle: 'bg-whatsapp-secondaryGreen/30 text-left',
    bodyStyle:
      'bg-whatsapp-gray divide-y divide-gray-700 font-normal text-[14px]',
    rowStyle: 'hover:bg-whatsapp-inputField transition-colors duration-150',
    cellStyle: 'px-6 py-4 whitespace-nowrap text-gray-300',
  };

  // Table skeleton loader for pull requests
  const TableSkeleton = () => (
    <div className="animate-pulse">
      {/* Table header skeleton */}
      <div className="overflow-x-auto bg-whatsapp-gray rounded-md overflow-hidden shadow-lg border border-gray-800">
        <table className="min-w-full divide-y divide-whatsapp-secondaryGreen">
          <thead className="bg-whatsapp-secondaryGreen/30">
            <tr>
              {columns.map((column, index) => (
                <th key={index} className="px-6 py-3 text-left">
                  <div className="h-4 bg-whatsapp-secondaryGreen rounded w-20"></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-whatsapp-gray divide-y divide-gray-700">
            {[...Array(5)].map((_, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-whatsapp-inputField">
                {columns.map((_, colIndex) => (
                  <td key={colIndex} className="px-6 py-4 whitespace-nowrap">
                    <div className="h-4 bg-whatsapp-secondaryGreen/40 rounded w-full"></div>
                    {colIndex === 3 && (
                      <div className="h-3 bg-whatsapp-secondaryGreen/30 rounded w-3/4 mt-2"></div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer pagination skeleton */}
      {footer && (
        <div className="flex justify-between items-center pt-4 px-2">
          <div className="h-8 bg-whatsapp-secondaryGreen/40 rounded w-24"></div>
          <div className="h-8 bg-whatsapp-secondaryGreen/40 rounded w-24"></div>
        </div>
      )}
    </div>
  );

  // Title skeleton
  const TitleSkeleton = () => (
    <div className="h-10 bg-whatsapp-secondaryGreen/40 rounded w-48 mb-8 animate-pulse"></div>
  );

  return (
    <div className="w-[calc(100vw-366px)]">
      {isLoading ? (
        <>
          <TitleSkeleton />
          <TableSkeleton />
        </>
      ) : data.length ? (
        <>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
            <div className="flex items-center mb-3 sm:mb-0">
              <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg mr-3">
                <GitPullRequestArrow className="h-5 w-5 text-whatsapp-primaryGreen" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-white">
                  Pull Requests
                </h2>
                <p className="text-sm text-gray-400 mt-1 hidden sm:block">
                  Analyze pull requests and their impact on the codebase
                </p>
              </div>
            </div>
            {/* <div className="bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-gray px-3 py-1 rounded-full text-xs sm:text-sm text-white border border-whatsapp-secondaryGreen/30 shadow-sm">
              Find potential code breakages before they happen
            </div> */}
          </div>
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

      {localLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-whatsapp-gray p-6 rounded-lg shadow-xl flex items-center space-x-4">
            <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
            <p className="text-white font-medium">Loading report data...</p>
          </div>
        </div>
      )}

      {/* PR AI Prompts Modal */}
      <PRAIPromptsModal
        isOpen={showPRAIPrompts}
        onClose={() => setShowPRAIPrompts(false)}
        pullRequest={selectedPullRequest}
      />
    </div>
  );
};

PullRequests.propTypes = {};

export { PullRequests };
