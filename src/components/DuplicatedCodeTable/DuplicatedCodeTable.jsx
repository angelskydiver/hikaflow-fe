import { CopyIcon, Loader } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useCommentStore } from '../../store/comment';
import { useModalStore } from '../../store/modal';
import { usePullRequestStore } from '../../store/pullRequests';
import { NoRecordFound } from '../NotFound/NotFound';
import { Select } from '../Select/Select';
import Table from '../Table/Table';

const DuplicatedCode = ({
  title = 'Duplicated Code',
  id,
  prId = null,
  dropDown = false,
  issueType = null,
  icon = null,
  noRecordFoundTitle = '',
  noRecordFoundDescription = '',
}) => {
  let { handleShowDuplicateCodeModal } = useModalStore();

  const [isLoading, setIsLoading] = useState(true);

  function handleShowReference(data) {
    handleShowDuplicateCodeModal(true, data);
  }

  const columns = [
    {
      header: 'Content',
      accessorKey: 'content',
      cell: ({ row }) => (
        <div>
          <div
            className="text-white cursor-pointer transition-colors hover:text-whatsapp-primaryGreen"
            title={row.original.content.length > 30 ? row.original.content : ''}
          >
            {row.original.content.length > 30
              ? `${row.original.content.slice(0, 30)}...`
              : row.original.content}
          </div>
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'type',
    },
    {
      header: 'Line',
      accessorKey: 'line',
    },
    {
      header: 'File',
      accessorKey: 'file',
      cell: ({ row }) => (
        <div>
          <div
            className="text-white cursor-pointer transition-colors hover:text-whatsapp-primaryGreen"
            title={row.original.file.length > 30 ? row.original.file : ''}
          >
            {row.original.file.length > 30
              ? `${row.original.file.slice(0, 30)}...`
              : row.original.file}
          </div>
        </div>
      ),
    },
    {
      header: 'Reference',
      accessorKey: 'reference',
      cell: ({ row }) => {
        // Ensure duplicateOf is an array, fallback to empty array if it's not
        const duplicateOf = Array.isArray(row.original.duplicateOf)
          ? row.original.duplicateOf
          : [];

        return (
          <>
            <div
              onClick={() => handleShowReference(row.original)}
              className="text-whatsapp-primaryGreen hover:underline cursor-pointer transition-colors"
            >
              {`Reference ${
                duplicateOf.length ? `(${duplicateOf.length})` : ''
              }`}
            </div>
          </>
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

  const {
    comments,
    duplicatedCode,
    duplicatedCodeCount,
    fetchRepositoryDuplicatedCode,
    loading: duplicateLoading,
  } = useCommentStore();

  const {
    fetchPullRequests,
    pullRequests,
    loading: prLoading,
  } = usePullRequestStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedPullRequest, setSelectedPullRequest] = useState(null);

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
      // Add slight delay for smooth transition
      setTimeout(() => setIsLoading(false), 500);
    };

    loadData();
  }, [id]);

  // Clear PR selection when component unmounts (tab navigation)
  useEffect(() => {
    return () => {
      setSelectedPullRequest(null);
    };
  }, []);

  const handleComponentMound = async () => {
    await fetchRepositoryDuplicatedCode({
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
    await fetchRepositoryDuplicatedCode({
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
    await fetchRepositoryDuplicatedCode({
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
    const prOptions = pullRequests.map((data) => ({
      label: data.prTitle,
      value: data.prNumber,
    }));

    // Add "Clear Selection" option at the top
    const clearOption = {
      label: 'Clear Selection',
      value: null,
    };

    if (!inputValue.length) {
      return [clearOption, ...prOptions];
    }

    const filteredOptions = pullRequests
      .filter((data) =>
        data.prTitle.toLowerCase().includes(inputValue.toLowerCase())
      )
      .map((data) => ({ label: data.prTitle, value: data.prNumber }));

    return [clearOption, ...filteredOptions];
  };

  const loadOptions = (inputValue, callback) => {
    callback(filterPullRequests(inputValue));
  };

  const selectRepository = async (selectedPr) => {
    setIsLoading(true);

    // Handle clear selection
    if (selectedPr && selectedPr.value === null) {
      setSelectedPullRequest(null);
      await fetchRepositoryDuplicatedCode({
        repositoryId: id,
        ...(issueType && { category: issueType }),
        // No prId filter when clearing selection
        pageSize: pageSize,
        currentPage: 1,
      });
      setCurrentPage(1);
      setTimeout(() => setIsLoading(false), 300);
      return;
    }

    setSelectedPullRequest(selectedPr);
    await fetchRepositoryDuplicatedCode({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...(selectedPr && selectedPr.value && { prId: selectedPr.value }),
      pageSize: pageSize,
      currentPage: 1,
    });
    setCurrentPage(1);
    setTimeout(() => setIsLoading(false), 300);
  };

  // Table skeleton loader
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
                {columns.map((column, colIndex) => (
                  <td key={colIndex} className="px-6 py-4 whitespace-nowrap">
                    <div className="h-4 bg-whatsapp-secondaryGreen/40 rounded w-full"></div>
                    {colIndex === 4 && (
                      <div className="h-3 mt-1 bg-whatsapp-primaryGreen/30 rounded w-20"></div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer pagination skeleton */}
      <div className="flex justify-between items-center pt-4 px-2 mt-4">
        <div className="h-8 bg-whatsapp-secondaryGreen/40 rounded w-24"></div>
        <div className="h-8 bg-whatsapp-secondaryGreen/40 rounded w-24"></div>
      </div>
    </div>
  );

  // Header skeleton with dropdown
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
      ) : duplicatedCode.length ? (
        <>
          <div className="flex items-center justify-between mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
              <div className="flex items-center mb-3 sm:mb-0">
                <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg mr-3">
                  <CopyIcon className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-white">
                    {title}
                  </h2>
                  <p className="text-sm text-gray-400 mt-1 hidden sm:block">
                    Analyze duplicated code in the codebase
                  </p>
                </div>
              </div>
              {/* <div className="bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-gray px-3 py-1 rounded-full text-xs sm:text-sm text-white border border-whatsapp-secondaryGreen/30 shadow-sm">
              Find potential code breakages before they happen
            </div> */}
            </div>
            {dropDown ? (
              <div className="w-[300px]">
                <Select
                  placeholder="Select Pull Request"
                  defaultOptions={filterPullRequests('')}
                  loadOptions={loadOptions}
                  handleAttendees={selectRepository}
                  value={selectedPullRequest}
                />
              </div>
            ) : null}
          </div>
          <div>
            <Table
              columns={columns}
              data={duplicatedCode}
              theme={darkTheme}
              currentPage={currentPage}
              totalPages={Math.ceil(duplicatedCodeCount / pageSize)}
              handleNextPage={moveToNextPage}
              handlePreviousPage={moveToPreviousPage}
              footer={true}
            />
          </div>
        </>
      ) : (
        <NoRecordFound
          title={noRecordFoundTitle}
          description={noRecordFoundDescription}
          icon={icon}
        />
      )}

      {/* Global loading overlay for table operations */}
      {duplicateLoading && !isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-whatsapp-gray p-6 rounded-lg shadow-xl flex items-center space-x-4">
            <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
            <p className="text-white font-medium">
              Loading duplicate code data...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export { DuplicatedCode };
