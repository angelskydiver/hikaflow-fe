import { Loader, MessageCircleCode } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useCommentStore } from '../../store/comment';
import { useModalStore } from '../../store/modal';
import { usePullRequestStore } from '../../store/pullRequests';
import { CodeDetailsModal } from '../Modals/CodeDetailsModal';
import { NoRecordFound } from '../NotFound/NotFound';
import { Select } from '../Select/Select';
import Table from '../Table/Table';

const Comments = ({
  title = 'Recent Comments',
  id,
  prId = null,
  dropDown = false,
  issueType = null,
  icon = null,
  noRecordFoundTitle = '',
  noRecordFoundDescription = '',
}) => {
  const { handleCodeDetailsModal } = useModalStore();
  const showCodeDetailsModal = useModalStore(
    (state) => state.showCodeDetailsModal
  );
  const {
    comments,
    commentCount,
    fetchRepositoryComments,
    loading: commentLoading,
  } = useCommentStore();
  const {
    fetchPullRequests,
    pullRequests,
    loading: prLoading,
  } = usePullRequestStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedPullRequest, setSelectedPullRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await handleComponentMound();
      if (dropDown) {
        await fetchPullRequests({
          repositoryId: id,
          pageNumber: 1,
          pageSize: 10,
        });
      }
      setTimeout(() => setIsLoading(false), 500);
    };

    loadData();
  }, [id]);

  const handleComponentMound = async () => {
    await fetchRepositoryComments({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...(prId && { prId: prId }),
      pageSize: pageSize,
      currentPage: currentPage,
    });
  };

  const moveToNextPage = async () => {
    setIsLoading(true);
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    await fetchRepositoryComments({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...((prId || selectedPullRequest) && {
        prId: prId || selectedPullRequest.value,
      }),
      currentPage: newPage,
      pageSize: pageSize,
    });
    setTimeout(() => setIsLoading(false), 300);
  };

  const moveToPreviousPage = async () => {
    setIsLoading(true);
    const newPage = currentPage - 1;
    setCurrentPage(newPage);
    await fetchRepositoryComments({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...((prId || selectedPullRequest) && {
        prId: prId || selectedPullRequest.value,
      }),
      currentPage: newPage,
      pageSize: pageSize,
    });
    setTimeout(() => setIsLoading(false), 300);
  };

  const filterPullRequests = (inputValue = '') => {
    if (!inputValue.length) {
      return pullRequests.map((data) => ({
        label: data.prTitle,
        value: data.prNumber,
      }));
    }
    return pullRequests
      .filter((data) =>
        data.prTitle.toLowerCase().includes(inputValue.toLowerCase())
      )
      .map((data) => ({ label: data.prTitle, value: data.prNumber }));
  };

  const loadOptions = (inputValue, callback) => {
    callback(filterPullRequests(inputValue));
  };

  const selectRepository = async (selectedPr) => {
    setIsLoading(true);
    setSelectedPullRequest(selectedPr);
    await fetchRepositoryComments({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...(selectedPr.value && { prId: selectedPr.value }),
      pageSize: pageSize,
      currentPage: 1,
    });
    setCurrentPage(1);
    setTimeout(() => setIsLoading(false), 300);
  };

  const formatFilePath = (filePath) => {
    if (!filePath) return '';
    const parts = filePath.split('/');
    if (parts.length <= 1) return filePath;

    const lastThreeParts = parts.slice(-1);
    return `.../${lastThreeParts.join('/')}`;
  };

  const columns = [
    {
      header: 'Issue',
      accessorKey: 'issue',
    },
    {
      header: 'File',
      accessorKey: 'file',
      cell: ({ row }) => (
        <div
          className="text-gray-300 hover:text-whatsapp-primaryGreen transition-colors cursor-default"
          title={row.original.file}
        >
          {formatFilePath(row.original.file)}
        </div>
      ),
    },
    // {
    //   header: 'Content',
    //   accessorKey: 'content',
    //   cell: ({ row }) => {
    //     return (
    //       <div className="text-gray-300" title={row.original.content}>
    //         {row.original.content.length > 50
    //           ? row.original.content.slice(0, 50).trim() + '...'
    //           : row.original.content.trim()}
    //       </div>
    //     );
    //   },
    // },
    {
      header: 'Line',
      accessorKey: 'line',
    },

    {
      header: 'Category',
      accessorKey: 'issueCategory',
    },
    {
      header: 'Severity',
      accessorKey: 'severity',
    },
    {
      header: 'Status',
      accessorKey: 'status',
    },
    {
      header: 'Actions',
      accessorKey: 'actions',
      cell: ({ row }) => {
        // if (!row.original.affectedCodeBlock.startLine)
        //   return <div className="text-gray-300 text-center">-</div>;

        return (
          <button
            onClick={() => {
              handleCodeDetailsModal(true);
              useModalStore.setState({ selectedComment: row.original });
            }}
            className="px-2 py-1 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded hover:bg-whatsapp-primaryGreen/30"
          >
            View Details
          </button>
        );
      },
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

  // Table skeleton loader
  const TableSkeleton = () => (
    <div className="animate-pulse">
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
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Header skeleton
  const HeaderSkeleton = () => (
    <div className="flex items-center justify-between mb-8 animate-pulse">
      <div className="h-10 bg-whatsapp-secondaryGreen/40 rounded w-48"></div>
      {dropDown && (
        <div className="w-[300px] h-10 bg-whatsapp-secondaryGreen/40 rounded"></div>
      )}
    </div>
  );

  return (
    <div className="w-[calc(100vw-366px)]">
      {isLoading ? (
        <>
          <HeaderSkeleton />
          <TableSkeleton />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
              <div className="flex items-center mb-3 sm:mb-0">
                <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg mr-3">
                  <MessageCircleCode className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-white">
                    {title}
                  </h2>
                  <p className="text-sm text-gray-400 mt-1 hidden sm:block">
                    Analyze comments and issues in the codebase
                  </p>
                </div>
              </div>
            </div>
            {dropDown ? (
              <div className="w-[300px]">
                <Select
                  placeholder="Select Pull Request"
                  defaultOptions={filterPullRequests('')}
                  loadOptions={loadOptions}
                  handleAttendees={selectRepository}
                />
              </div>
            ) : null}
          </div>
          {comments.length ? (
            <div>
              <Table
                columns={columns}
                data={comments}
                theme={darkTheme}
                currentPage={currentPage}
                totalPages={Math.ceil(commentCount / pageSize)}
                handleNextPage={moveToNextPage}
                handlePreviousPage={moveToPreviousPage}
                footer={true}
              />
            </div>
          ) : (
            <NoRecordFound
              title={noRecordFoundTitle}
              description={noRecordFoundDescription}
              icon={icon}
            />
          )}
          <CodeDetailsModal
            isOpen={showCodeDetailsModal}
            onRequestClose={() => handleCodeDetailsModal(false)}
          />
        </>
      )}

      {commentLoading && !isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-whatsapp-gray p-6 rounded-lg shadow-xl flex items-center space-x-4">
            <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
            <p className="text-white font-medium">Loading comments...</p>
          </div>
        </div>
      )}
    </div>
  );
};

Comments.propTypes = {};

export { Comments };
