import {
  AlertTriangle,
  Code,
  EyeOff,
  Loader,
  MessageCircleCode,
  Search,
  Sparkles,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useCommentStore } from '../../store/comment';
import { useModalStore } from '../../store/modal';
import { usePullRequestStore } from '../../store/pullRequests';
import { EnhancedIssueDetailsModal } from '../Modals/EnhancedIssueDetailsModal';
import PRAIPromptsModal from '../Modals/PRAIPromptsModal';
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
  const {
    comments,
    commentCount,
    fetchRepositoryComments,
    loading: commentLoading,
    ignoreComment,
    loading,
  } = useCommentStore();
  const { fetchPullRequests, pullRequests } = usePullRequestStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [selectedPullRequest, setSelectedPullRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showIgnoreModal, setShowIgnoreModal] = useState(false);
  const [selectedCommentForIgnore, setSelectedCommentForIgnore] =
    useState(null);
  const [ignoreReason, setIgnoreReason] = useState('');

  // Simple filtering state
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'breaking_changes', 'enhancements'
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);

  // PR AI Prompts state
  const [showPRAIPrompts, setShowPRAIPrompts] = useState(false);

  const handleComponentMound = useCallback(
    async (filters = {}) => {
      const params = {
        repositoryId: id,
        ...(issueType && { category: issueType }),
        ...(prId && { prId: prId }),
        pageSize: pageSize,
        currentPage: currentPage,
        ...filters,
      };
      console.log('Frontend: Calling API with params:', params);
      await fetchRepositoryComments(params);
      console.log('Frontend: API call completed');
      setIsLoading(false);
    },
    [id, issueType, prId, pageSize, currentPage, fetchRepositoryComments]
  );

  useEffect(() => {
    const loadData = async () => {
      console.log('Frontend: Initial load started');
      setIsLoading(true);
      await handleComponentMound();
      if (dropDown) {
        await fetchPullRequests({
          repositoryId: id,
          pageNumber: 1,
          pageSize: 10,
        });
      }

      // Load PR data if we have a prId
      if (prId) {
        try {
          // You would need to implement this API call to fetch PR details
          // const prData = await fetchPullRequestDetails(prId);
          // setCurrentPullRequest(prData);
        } catch (error) {
          console.error('Failed to fetch PR details:', error);
        }
      }

      console.log('Frontend: Initial load completed');
    };

    loadData();
  }, [id, handleComponentMound, dropDown, fetchPullRequests, prId]);

  // Note: PR selection is preserved within the Issues section
  // It only gets cleared when user explicitly selects "Clear Selection" or navigates to a different main tab

  const moveToNextPage = async () => {
    setIsLoading(true);
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    const filters = {
      ...(activeTab !== 'all' && { issueType: activeTab }),
      ...(searchTerm.trim() && { searchTerm: searchTerm.trim() }),
      // Preserve PR selection when paginating
      ...(selectedPullRequest &&
        selectedPullRequest.value && { prId: selectedPullRequest.value }),
    };
    await handleComponentMound(filters);
  };

  const moveToPreviousPage = async () => {
    setIsLoading(true);
    const newPage = currentPage - 1;
    setCurrentPage(newPage);
    const filters = {
      ...(activeTab !== 'all' && { issueType: activeTab }),
      ...(searchTerm.trim() && { searchTerm: searchTerm.trim() }),
      // Preserve PR selection when paginating
      ...(selectedPullRequest &&
        selectedPullRequest.value && { prId: selectedPullRequest.value }),
    };
    await handleComponentMound(filters);
  };

  const filterPullRequests = (inputValue = '') => {
    const prOptions = pullRequests.map((data) => ({
      label: data.prTitle,
      value: data.prNumber,
    }));

    // Add "Clear Selection" option at the top
    const clearOption = {
      label: '🗑️ Clear Selection',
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
    console.log('Frontend: PR selected:', selectedPr);
    setIsLoading(true);

    // Handle clear selection
    if (selectedPr && selectedPr.value === null) {
      setSelectedPullRequest(null);
      setCurrentPage(1);
      const filters = {
        ...(activeTab !== 'all' && { issueType: activeTab }),
        ...(searchTerm.trim() && { searchTerm: searchTerm.trim() }),
        // No prId filter when clearing selection
      };
      console.log('Frontend: PR cleared, filters:', filters);
      await handleComponentMound(filters);
      return;
    }

    setSelectedPullRequest(selectedPr);
    setCurrentPage(1);
    const filters = {
      ...(activeTab !== 'all' && { issueType: activeTab }),
      ...(searchTerm.trim() && { searchTerm: searchTerm.trim() }),
      ...(selectedPr && selectedPr.value && { prId: selectedPr.value }),
    };
    console.log('Frontend: PR selection filters:', filters);
    await handleComponentMound(filters);
  };

  const formatFilePath = (filePath) => {
    if (!filePath) return '';
    const parts = filePath.split('/');
    if (parts.length <= 1) return filePath;

    const lastThreeParts = parts.slice(-1);
    return `.../${lastThreeParts.join('/')}`;
  };

  // Debounced search function
  const handleSearchChange = useCallback(
    (value) => {
      setSearchTerm(value);

      // Clear existing timeout
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      // Set new timeout for API call
      const timeout = setTimeout(() => {
        console.log('Frontend: Search timeout triggered for:', value);
        setIsLoading(true);
        const filters = {
          ...(activeTab !== 'all' && { issueType: activeTab }),
          ...(value.trim() && { searchTerm: value.trim() }),
          // Preserve PR selection when searching
          ...(selectedPullRequest &&
            selectedPullRequest.value && { prId: selectedPullRequest.value }),
        };
        console.log('Frontend: Search filters:', filters);
        handleComponentMound(filters);
      }, 1000); // 1 second delay

      setSearchTimeout(timeout);
    },
    [activeTab, searchTimeout, selectedPullRequest, handleComponentMound]
  );

  // Handle tab switching
  const handleTabChange = useCallback(
    (tab) => {
      console.log('Frontend: Tab changed to:', tab);
      setActiveTab(tab);
      setCurrentPage(1); // Reset to first page
      setIsLoading(true);

      const filters = {
        ...(tab !== 'all' && { issueType: tab }),
        ...(searchTerm.trim() && { searchTerm: searchTerm.trim() }),
        // Preserve PR selection when switching tabs
        ...(selectedPullRequest &&
          selectedPullRequest.value && { prId: selectedPullRequest.value }),
      };
      console.log('Frontend: Tab filters:', filters);
      console.log('Frontend: Preserving PR selection:', selectedPullRequest);
      handleComponentMound(filters);
    },
    [searchTerm, selectedPullRequest, handleComponentMound]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  // Tab options
  const tabs = [
    { id: 'all', label: 'All Issues', icon: MessageCircleCode },
    { id: 'breaking_changes', label: 'Breaking Changes', icon: AlertTriangle },
    { id: 'enhancements', label: 'Enhancements', icon: Code },
  ];

  // Debug logging
  console.log('Frontend: Current comments:', comments);
  console.log('Frontend: Current commentCount:', commentCount);
  console.log('Frontend: Current activeTab:', activeTab);
  console.log('Frontend: Current searchTerm:', searchTerm);

  const columns = [
    {
      header: 'Issue',
      accessorKey: 'issue',
      cell: ({ row }) => {
        return (
          <div className="flex items-center space-x-2">
            <span className="text-white">{row.original.issue}</span>
          </div>
        );
      },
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
        const handleIgnoreClick = () => {
          setSelectedCommentForIgnore(row.original);
          setShowIgnoreModal(true);
        };

        return (
          <div className="flex space-x-2">
            <button
              onClick={() => {
                handleCodeDetailsModal(true);
                useModalStore.setState({ selectedComment: row.original });
              }}
              className="px-2 py-1 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded hover:bg-whatsapp-primaryGreen/30 text-sm"
            >
              View Details
            </button>
            {!row.original.isIgnored && (
              <button
                onClick={handleIgnoreClick}
                disabled={loading}
                className="px-2 py-1 bg-orange-600/20 text-orange-400 rounded hover:bg-orange-600/30 text-sm disabled:opacity-50"
              >
                {loading ? '...' : 'Ignore'}
              </button>
            )}
          </div>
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
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h2 className="text-lg sm:text-xl font-semibold text-white">
                      {title}
                    </h2>
                    {prId && (
                      <button
                        onClick={() => setShowPRAIPrompts(true)}
                        className="flex items-center space-x-2 px-3 py-1 bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-400 rounded-lg hover:from-purple-500/30 hover:to-blue-500/30 transition-all border border-purple-500/20"
                        title="View AI Prompts for this PR"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span className="text-sm font-medium">AI Prompts</span>
                      </button>
                    )}
                  </div>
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
                  value={selectedPullRequest}
                />
              </div>
            ) : null}
          </div>

          {/* Simple Tab-based Filtering UI - Always show filters */}
          <div className="mb-6">
            {/* Tabs */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex space-x-1 bg-whatsapp-secondaryGreen/30 p-1 rounded-lg">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === tab.id
                          ? 'bg-whatsapp-primaryGreen text-white'
                          : 'text-gray-300 hover:text-white hover:bg-whatsapp-primaryGreen/20'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search issues, files, or content..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-whatsapp-secondaryGreen border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-whatsapp-primaryGreen w-80"
                />
              </div>
            </div>
          </div>

          {/* Table or No Data */}
          {comments.length ? (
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
          ) : (
            <NoRecordFound
              title={noRecordFoundTitle}
              description={noRecordFoundDescription}
              icon={icon}
            />
          )}
          <EnhancedIssueDetailsModal />

          {/* PR AI Prompts Modal */}
          <PRAIPromptsModal
            isOpen={showPRAIPrompts}
            onClose={() => setShowPRAIPrompts(false)}
            pullRequest={null}
          />
        </>
      )}

      {/* Ignore Modal */}
      {showIgnoreModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <EyeOff className="h-5 w-5 mr-2 text-orange-400" />
              Ignore This Issue
            </h3>
            <p className="text-gray-300 mb-4">
              This will hide this specific issue and use your reason to improve
              our AI analysis. The issue will still be analyzed but with updated
              parameters based on your feedback.
            </p>
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2 font-medium">
                Reason (optional)
              </label>
              <textarea
                value={ignoreReason}
                onChange={(e) => setIgnoreReason(e.target.value)}
                placeholder="Why are you ignoring this issue?"
                className="w-full h-20 px-3 py-2 bg-whatsapp-secondaryGreen border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-whatsapp-primaryGreen resize-none"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={async () => {
                  try {
                    await ignoreComment(
                      selectedCommentForIgnore.id,
                      ignoreReason || 'User ignored from table'
                    );
                    setShowIgnoreModal(false);
                    setSelectedCommentForIgnore(null);
                    setIgnoreReason('');
                  } catch (error) {
                    console.error('Failed to ignore issue:', error);
                  }
                }}
                disabled={loading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 font-medium"
              >
                {loading ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
                <span>Ignore Issue</span>
              </button>
              <button
                onClick={() => {
                  setShowIgnoreModal(false);
                  setSelectedCommentForIgnore(null);
                  setIgnoreReason('');
                }}
                className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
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
