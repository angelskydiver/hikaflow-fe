import {
  endOfMonth,
  format,
  formatDistanceToNow,
  startOfMonth,
  subDays,
} from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Calendar,
  CheckCircle,
  Clock,
  Eye,
  FileText,
  Filter,
  GitCommit,
  GitCommitIcon,
  Minus,
  Plus,
  User,
  Users,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router-dom';
import { GetCommits } from '../../service/commitService';

const Commits = () => {
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCommitter, setSelectedCommitter] = useState('');
  const [showMergedOnly, setShowMergedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCommits, setTotalCommits] = useState(0);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [activeTimeFilter, setActiveTimeFilter] = useState('all');
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [selectedCommitSummary, setSelectedCommitSummary] = useState(null);
  const [dateError, setDateError] = useState('');
  const [shouldFetch, setShouldFetch] = useState(true);

  // Combined stats that update based on current filter/results
  const [currentStats, setCurrentStats] = useState({
    totalCommits: 0,
    totalContributors: 0,
    averageCommitsPerDay: 0,
    mergedCommits: 0,
    mergeRate: 0,
  });

  const { id: repositoryId } = useParams();

  // Quick time filter options
  const timeFilters = useMemo(
    () => [
      { key: 'all', label: 'All Time', days: null },
      { key: 'today', label: 'Today', days: 0 },
      { key: 'week', label: 'This Week', days: 7 },
      { key: 'month', label: 'This Month', days: 30 },
      { key: 'quarter', label: '3 Months', days: 90 },
    ],
    []
  );

  // Memoized unique committers to prevent unnecessary re-renders
  const uniqueCommitters = useMemo(() => {
    return Array.from(new Set(commits.map((commit) => commit.committer)));
  }, [commits]);

  // Optimized fetch function to prevent UI fluctuation
  const fetchCommitData = useCallback(
    async (resetPage = false) => {
      try {
        setLoading(true);
        const pageToUse = resetPage ? 1 : currentPage;

        const params = {
          repositoryId,
          page: pageToUse,
          limit: 10,
          committer: selectedCommitter || undefined,
          isMerged: showMergedOnly ? true : undefined,
          startDate: dateRange.start || undefined,
          endDate: dateRange.end || undefined,
        };

        const response = await GetCommits(params);

        if (response && response.success) {
          setCommits(response.data.commits || []);
          setTotalPages(response.data.totalPages || 1);
          setTotalCommits(response.data.total || 0);

          if (resetPage) {
            setCurrentPage(1);
          }

          // Use total stats from API instead of calculating from current page
          if (response.data.totalStats) {
            setCurrentStats({
              totalCommits: response.data.totalStats.totalCommits || 0,
              totalContributors:
                response.data.totalStats.totalContributors || 0,
              averageCommitsPerDay:
                response.data.totalStats.averageCommitsPerDay || 0,
              mergedCommits: response.data.totalStats.mergedCommits || 0,
              mergeRate: response.data.totalStats.mergeRate || 0,
            });
          } else {
            // Fallback to old calculation if totalStats not available
            const commits = response.data.commits || [];
            const totalInFilter = response.data.total || 0;
            const mergedInResults = commits.filter((c) => c.isMerged).length;
            const contributors = new Set(commits.map((c) => c.committer));

            // Calculate average based on date range
            let avgCommitsPerDay = 0;
            if (dateRange.start && dateRange.end) {
              const start = new Date(dateRange.start);
              const end = new Date(dateRange.end);
              const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
              avgCommitsPerDay = Math.round(totalInFilter / days);
            } else {
              avgCommitsPerDay = Math.round(totalInFilter / 30); // Default to 30 days
            }

            setCurrentStats({
              totalCommits: totalInFilter,
              totalContributors: contributors.size,
              averageCommitsPerDay: avgCommitsPerDay,
              mergedCommits: mergedInResults,
              mergeRate:
                totalInFilter > 0
                  ? Math.round((mergedInResults / totalInFilter) * 100)
                  : 0,
            });
          }
        }
      } catch (error) {
        console.error('Error fetching commits:', error);
        setCommits([]);
      } finally {
        setLoading(false);
      }
    },
    [repositoryId, currentPage, selectedCommitter, showMergedOnly, dateRange]
  );

  const applyTimeFilter = useCallback(
    (filterKey) => {
      setActiveTimeFilter(filterKey);
      const filter = timeFilters.find((f) => f.key === filterKey);

      if (filter.days === null) {
        setDateRange({ start: '', end: '' });
      } else if (filter.days === 0) {
        // For "Today" - set start to beginning of day and end to end of day
        const today = new Date();
        const startOfDay = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate(),
          0,
          0,
          0
        );
        const endOfDay = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate(),
          23,
          59,
          59
        );
        setDateRange({
          start: format(startOfDay, "yyyy-MM-dd'T'HH:mm:ss"),
          end: format(endOfDay, "yyyy-MM-dd'T'HH:mm:ss"),
        });
      } else if (filterKey === 'week') {
        // This week: last 7 days from now
        const now = new Date();
        const sevenDaysAgo = subDays(now, 7);
        const startOfSevenDaysAgo = new Date(
          sevenDaysAgo.getFullYear(),
          sevenDaysAgo.getMonth(),
          sevenDaysAgo.getDate(),
          0,
          0,
          0
        );
        const endOfToday = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          23,
          59,
          59
        );
        setDateRange({
          start: format(startOfSevenDaysAgo, "yyyy-MM-dd'T'HH:mm:ss"),
          end: format(endOfToday, "yyyy-MM-dd'T'HH:mm:ss"),
        });
      } else if (filterKey === 'month') {
        const start = format(startOfMonth(new Date()), 'yyyy-MM-dd');
        const end = format(endOfMonth(new Date()), 'yyyy-MM-dd');
        setDateRange({ start, end });
      } else {
        const end = format(new Date(), 'yyyy-MM-dd');
        const start = format(subDays(new Date(), filter.days), 'yyyy-MM-dd');
        setDateRange({ start, end });
      }
    },
    [timeFilters]
  );

  const validateDates = useCallback(() => {
    if (dateRange.start && !dateRange.end) {
      setDateError('End date is required when start date is selected');
      return false;
    }
    if (dateRange.end && !dateRange.start) {
      setDateError('Start date is required when end date is selected');
      return false;
    }
    if (dateRange.start && dateRange.end && dateRange.start > dateRange.end) {
      setDateError('Start date must be before end date');
      return false;
    }
    setDateError('');
    return true;
  }, [dateRange]);

  const applyFilters = useCallback(() => {
    if (!validateDates()) {
      return;
    }
    setShouldFetch((prev) => !prev); // Toggle to trigger fetch
  }, [validateDates]);

  const resetFilters = useCallback(() => {
    setSelectedCommitter('');
    setShowMergedOnly(false);
    setDateRange({ start: '', end: '' });
    setActiveTimeFilter('all');
    setCurrentPage(1);
    setDateError('');
    setShouldFetch((prev) => !prev); // Toggle to trigger fetch
  }, []);

  // Effect for initial load, time filter changes, and manual filter applications
  useEffect(() => {
    if (repositoryId) {
      fetchCommitData(true);
    }
  }, [repositoryId, activeTimeFilter, shouldFetch]);

  // Effect for page changes only
  useEffect(() => {
    if (repositoryId && currentPage > 1) {
      fetchCommitData(false);
    }
  }, [currentPage]);

  const openSummaryModal = useCallback((commit) => {
    setSelectedCommitSummary(commit);
    setShowSummaryModal(true);
  }, []);

  // Summary Modal Component
  const SummaryModal = () => (
    <AnimatePresence>
      {showSummaryModal && selectedCommitSummary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowSummaryModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-whatsapp-gray rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto scroll-bar border border-whatsapp-secondaryGreen"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Eye className="h-5 w-5 text-whatsapp-primaryGreen" />
                Commit Summary
              </h3>
              <button
                onClick={() => setShowSummaryModal(false)}
                className="text-whatsapp-disabledGray hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-whatsapp-secondaryGreen/30 rounded-lg p-4">
                <h4 className="text-whatsapp-primaryGreen font-semibold mb-2">
                  Commit Details
                </h4>
                <p className="text-white text-sm mb-2">
                  {selectedCommitSummary.commitMessage}
                </p>
                <div className="flex items-center gap-4 text-xs text-whatsapp-disabledGray">
                  <span>
                    ID: {selectedCommitSummary.commitId?.substring(0, 8)}
                  </span>
                  <span>By: {selectedCommitSummary.committer}</span>
                  <span>
                    {formatDistanceToNow(
                      new Date(selectedCommitSummary.createdAt),
                      { addSuffix: true }
                    )}
                  </span>
                </div>
              </div>
              <div className="bg-whatsapp-secondaryGreen/30 rounded-lg p-4">
                {selectedCommitSummary.summary?.Summary ? (
                  <div className="text-white">
                    <ReactMarkdown
                      className="prose prose-invert max-w-none leading-relaxed"
                      components={{
                        h1: ({ children }) => (
                          <h1 className="text-xl font-bold text-whatsapp-primaryGreen mt-4 mb-3 border-b border-whatsapp-secondaryGreen/50 pb-2">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-lg font-semibold text-whatsapp-primaryGreen mt-4 mb-2">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-base font-semibold text-whatsapp-primaryGreen mt-3 mb-2">
                            {children}
                          </h3>
                        ),
                        p: ({ children }) => (
                          <p className="text-gray-200 leading-normal mb-2">
                            {children}
                          </p>
                        ),
                        strong: ({ children }) => (
                          <strong className="text-whatsapp-primaryGreen font-semibold">
                            {children}
                          </strong>
                        ),
                        em: ({ children }) => (
                          <em className="text-yellow-300">{children}</em>
                        ),
                        code: ({ children }) => (
                          <code className="bg-whatsapp-secondaryGreen/70 px-2 py-0.5 rounded text-sm font-mono text-whatsapp-primaryGreen">
                            {children}
                          </code>
                        ),
                        ul: ({ children }) => (
                          <ul className="ml-4 list-disc text-sm mb-2 leading-normal text-gray-200">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="ml-4 list-decimal text-sm mb-2 leading-normal text-gray-200">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="mb-1 text-gray-200">{children}</li>
                        ),
                      }}
                    >
                      {selectedCommitSummary.summary.Summary}
                      {/* {
                        '# Commit Summary\\n\\n### Changes Overview\\n- **Refactoring**: Minor code organization and clarity improvements in `RabbitMQService`\\n- **Bug Fixed**: Resolved missing newline at the end of file issue\\n\\n### Technical Details\\n- Added a comment to clarify RabbitMQ-related code sections for better readability\\n- Ensured proper file formatting with a newline at the end of the file\\n- No functional changes were introduced, only structural and stylistic adjustments'
                      } */}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-whatsapp-disabledGray italic">
                    No AI summary available for this commit.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const SummaryCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-whatsapp-gray to-whatsapp-secondaryGreen/20 rounded-xl p-6 border border-whatsapp-secondaryGreen/30 hover:border-whatsapp-primaryGreen/50 transition-all duration-300 hover:shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-whatsapp-disabledGray text-sm font-medium">
            {title}
          </p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          {subtitle && (
            <p className="text-xs text-whatsapp-disabledGray mt-1">
              {subtitle}
            </p>
          )}
        </div>
        <div
          className={`p-3 rounded-full ${
            color === 'text-whatsapp-primaryGreen'
              ? 'bg-whatsapp-primaryGreen/20'
              : color === 'text-green-400'
              ? 'bg-green-400/20'
              : color === 'text-red-400'
              ? 'bg-red-400/20'
              : color === 'text-blue-400'
              ? 'bg-blue-400/20'
              : color === 'text-purple-400'
              ? 'bg-purple-400/20'
              : 'bg-whatsapp-secondaryGreen/20'
          }`}
        >
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </div>
    </motion.div>
  );

  const CommitTable = () => (
    <div className="bg-whatsapp-gray rounded-lg border border-whatsapp-secondaryGreen overflow-hidden">
      {/* Table Header */}
      <div className="bg-whatsapp-secondaryGreen border-b border-whatsapp-secondaryGreen">
        <div className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-white">
          <div className="col-span-2">Commit</div>
          <div className="col-span-4">Message</div>
          <div className="col-span-2">Author</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-1">Changes</div>
          <div className="col-span-1">Action</div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-whatsapp-secondaryGreen/30">
        {commits.map((commit, index) => (
          <motion.div
            key={commit.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-whatsapp-secondaryGreen/20 transition-all duration-200 group"
          >
            {/* Commit ID + Status */}
            <div className="col-span-2 flex items-center gap-2">
              <div className="flex items-center gap-2">
                <GitCommit className="h-4 w-4 text-whatsapp-primaryGreen" />
                <code className="text-whatsapp-primaryGreen font-mono text-xs bg-whatsapp-secondaryGreen/50 px-2 py-1 rounded">
                  {commit.commitId?.substring(0, 8)}
                </code>
              </div>
              <div className="flex items-center">
                {commit.isMerged ? (
                  <div className="flex items-center gap-1 text-green-400">
                    <CheckCircle className="h-3 w-3" />
                    <span className="text-xs font-medium">Merged</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Clock className="h-3 w-3" />
                    <span className="text-xs font-medium">Pending</span>
                  </div>
                )}
              </div>
            </div>

            {/* Commit Message */}
            <div className="col-span-4">
              <p className="text-white font-medium text-sm line-clamp-2 group-hover:text-whatsapp-primaryGreen transition-colors">
                {commit.commitMessage}
              </p>
            </div>

            {/* Author */}
            <div className="col-span-2 flex items-center gap-2">
              <User className="h-4 w-4 text-whatsapp-disabledGray" />
              <span className="text-whatsapp-disabledGray text-sm truncate">
                {commit.committer}
              </span>
            </div>

            {/* Date */}
            <div className="col-span-2 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-whatsapp-disabledGray" />
              <span className="text-whatsapp-disabledGray text-sm">
                {formatDistanceToNow(new Date(commit.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>

            {/* Changes */}
            <div className="col-span-1 flex items-center gap-1">
              <div className="flex flex-col items-center gap-1 text-xs">
                <div className="flex items-center gap-1">
                  <Plus className="h-3 w-3 text-green-400" />
                  <span className="text-green-400">
                    {commit.additions || 0}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Minus className="h-3 w-3 text-red-400" />
                  <span className="text-red-400">{commit.deletions || 0}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-whatsapp-disabledGray text-xs ml-2">
                <FileText className="h-3 w-3" />
                <span>{commit.totalFiles || 0}</span>
              </div>
            </div>

            {/* Action */}
            <div className="col-span-1 flex items-center gap-1">
              <button
                onClick={() => openSummaryModal(commit)}
                className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors bg-blue-400/10 hover:bg-blue-400/20 px-2 py-1 rounded font-medium text-xs"
              >
                <Eye className="h-3 w-3" />
                <span>Summary</span>
              </button>
              {commit.commitUrl && (
                <a
                  href={commit.commitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-whatsapp-primaryGreen hover:text-green-300 transition-colors p-1 rounded hover:bg-whatsapp-primaryGreen/10"
                >
                  <GitCommit className="h-3 w-3" />
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  // Header skeleton
  const HeaderSkeleton = () => (
    <div className="animate-pulse flex items-center mb-3 sm:mb-0">
      <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg mr-3">
        <div className="h-5 w-5 bg-whatsapp-primaryGreen/40 rounded"></div>
      </div>
      <div>
        <div className="h-6 w-24 bg-whatsapp-secondaryGreen rounded-md mb-2"></div>
        <div className="h-4 w-64 bg-whatsapp-secondaryGreen rounded-md hidden sm:block"></div>
      </div>
    </div>
  );

  // Summary cards skeleton
  const SummaryCardsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-gradient-to-br from-whatsapp-gray to-whatsapp-secondaryGreen/20 rounded-xl p-6 border border-whatsapp-secondaryGreen/30"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="h-4 w-20 bg-whatsapp-secondaryGreen rounded-md animate-pulse mb-2"></div>
              <div className="h-8 w-12 bg-whatsapp-secondaryGreen rounded-md animate-pulse mb-1"></div>
              <div className="h-3 w-16 bg-whatsapp-secondaryGreen rounded-md animate-pulse"></div>
            </div>
            <div className="p-3 rounded-full bg-whatsapp-secondaryGreen/20">
              <div className="h-6 w-6 bg-whatsapp-secondaryGreen rounded animate-pulse"></div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  // Filters skeleton
  const FiltersSkeleton = () => (
    <div className="bg-gradient-to-r from-whatsapp-gray to-whatsapp-secondaryGreen/20 rounded-xl p-6 border border-whatsapp-secondaryGreen/30">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 bg-whatsapp-primaryGreen/30 rounded animate-pulse"></div>
          <div className="h-5 w-16 bg-whatsapp-secondaryGreen rounded-md animate-pulse"></div>
        </div>
        <div className="h-5 w-20 bg-whatsapp-secondaryGreen rounded-md animate-pulse"></div>
      </div>

      {/* Quick Time Filters Skeleton */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-9 w-20 bg-whatsapp-secondaryGreen rounded-lg animate-pulse"
            style={{ animationDelay: `${i * 0.1}s` }}
          ></div>
        ))}
      </div>
    </div>
  );

  const LoadingTable = () => (
    <div className="bg-whatsapp-gray rounded-lg border border-whatsapp-secondaryGreen overflow-hidden">
      {/* Table Header */}
      <div className="bg-whatsapp-secondaryGreen border-b border-whatsapp-secondaryGreen">
        <div className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-white">
          <div className="col-span-2">Commit</div>
          <div className="col-span-4">Message</div>
          <div className="col-span-2">Author</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-1">Changes</div>
          <div className="col-span-1">Action</div>
        </div>
      </div>

      {/* Enhanced Loading Skeleton Rows */}
      <div className="divide-y divide-whatsapp-secondaryGreen/30">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="grid grid-cols-12 gap-4 px-4 py-3"
          >
            {/* Commit Skeleton */}
            <div className="col-span-2 flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-whatsapp-primaryGreen/20 rounded animate-pulse"></div>
                <div className="h-6 w-16 bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/50 rounded animate-pulse"></div>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 bg-whatsapp-primaryGreen/30 rounded-full animate-pulse"></div>
                <div className="h-3 w-12 bg-whatsapp-secondaryGreen/40 rounded animate-pulse"></div>
              </div>
            </div>

            {/* Message Skeleton */}
            <div className="col-span-4 space-y-1">
              <div
                className="h-4 bg-gradient-to-r from-whatsapp-secondaryGreen/40 to-whatsapp-secondaryGreen/20 rounded animate-pulse"
                style={{ width: `${85 + Math.random() * 15}%` }}
              ></div>
              <div
                className="h-3 bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/10 rounded animate-pulse"
                style={{ width: `${60 + Math.random() * 25}%` }}
              ></div>
            </div>

            {/* Author Skeleton */}
            <div className="col-span-2 flex items-center gap-2">
              <div className="h-4 w-4 bg-whatsapp-disabledGray/30 rounded animate-pulse"></div>
              <div
                className="h-4 bg-gradient-to-r from-whatsapp-secondaryGreen/40 to-whatsapp-secondaryGreen/20 rounded animate-pulse"
                style={{ width: `${60 + Math.random() * 30}px` }}
              ></div>
            </div>

            {/* Date Skeleton */}
            <div className="col-span-2 flex items-center gap-2">
              <div className="h-4 w-4 bg-whatsapp-disabledGray/30 rounded animate-pulse"></div>
              <div className="h-4 w-16 bg-gradient-to-r from-whatsapp-secondaryGreen/40 to-whatsapp-secondaryGreen/20 rounded animate-pulse"></div>
            </div>

            {/* Changes Skeleton */}
            <div className="col-span-1 flex items-center gap-1">
              <div className="flex flex-col items-center gap-1 text-xs">
                <div className="flex items-center gap-1">
                  <div className="h-3 w-3 bg-green-400/30 rounded animate-pulse"></div>
                  <div className="h-3 w-6 bg-gradient-to-r from-green-400/20 to-green-400/10 rounded animate-pulse"></div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-3 w-3 bg-red-400/30 rounded animate-pulse"></div>
                  <div className="h-3 w-6 bg-gradient-to-r from-red-400/20 to-red-400/10 rounded animate-pulse"></div>
                </div>
              </div>
              <div className="flex items-center gap-1 ml-2">
                <div className="h-3 w-3 bg-whatsapp-disabledGray/30 rounded animate-pulse"></div>
                <div className="h-3 w-4 bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/10 rounded animate-pulse"></div>
              </div>
            </div>

            {/* Action Skeleton */}
            <div className="col-span-1 flex items-center gap-1">
              <div className="h-6 w-16 bg-gradient-to-r from-blue-400/20 to-blue-400/10 rounded animate-pulse"></div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-whatsapp-darkGray text-white mb-10">
      <div className="mx-auto space-y-6">
        {/* Header */}
        {loading ? (
          <HeaderSkeleton />
        ) : (
          <div className="flex items-center mb-3 sm:mb-0">
            <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg mr-3">
              <GitCommitIcon className="h-5 w-5 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                Commits
              </h2>
              <p className="text-sm text-gray-400 mt-1 hidden sm:block">
                Track development progress and code changes
              </p>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        {loading ? (
          <SummaryCardsSkeleton />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <SummaryCard
              title="Total Commits"
              value={currentStats.totalCommits}
              icon={GitCommit}
              color="text-whatsapp-primaryGreen"
              subtitle={
                activeTimeFilter === 'all'
                  ? 'All time'
                  : timeFilters.find((f) => f.key === activeTimeFilter)
                      ?.label || 'Custom range'
              }
            />
            <SummaryCard
              title="Contributors"
              value={currentStats.totalContributors}
              icon={Users}
              color="text-blue-400"
              subtitle="In current results"
            />
            <SummaryCard
              title="Avg/Day"
              value={currentStats.averageCommitsPerDay}
              icon={Activity}
              color="text-purple-400"
              subtitle="Current period"
            />
            <SummaryCard
              title="Merged"
              value={currentStats.mergedCommits}
              icon={CheckCircle}
              color="text-green-400"
              subtitle="Current results"
            />
            <SummaryCard
              title="Merge Rate"
              value={`${currentStats.mergeRate}%`}
              icon={CheckCircle}
              color="text-green-400"
              subtitle="Current results"
            />
          </div>
        )}

        {/* Filters */}
        {loading ? (
          <FiltersSkeleton />
        ) : (
          <div className="bg-gradient-to-r from-whatsapp-gray to-whatsapp-secondaryGreen/20 rounded-xl p-6 border border-whatsapp-secondaryGreen/30">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Filter className="h-5 w-5 text-whatsapp-primaryGreen" />
                Filters
              </h3>
              <button
                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                className="text-whatsapp-primaryGreen hover:text-green-300 transition-colors"
              >
                {isFiltersOpen ? 'Hide' : 'Show'} Filters
              </button>
            </div>

            {/* Quick Time Filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              {timeFilters.map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => applyTimeFilter(filter.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTimeFilter === filter.key
                      ? 'bg-whatsapp-primaryGreen text-white shadow-lg'
                      : 'bg-whatsapp-secondaryGreen text-whatsapp-disabledGray hover:text-white hover:bg-whatsapp-secondaryGreen/80'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {isFiltersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Committer Filter */}
                  <div className="space-y-2">
                    <label className="text-whatsapp-disabledGray text-sm font-medium">
                      Committer
                    </label>
                    <select
                      value={selectedCommitter}
                      onChange={(e) => setSelectedCommitter(e.target.value)}
                      className="w-full px-3 py-2 bg-whatsapp-inputField border border-gray-300 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-whatsapp-primaryGreen transition-all"
                    >
                      <option value="">All Contributors</option>
                      {uniqueCommitters.map((committer) => (
                        <option key={committer} value={committer}>
                          {committer}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Range */}
                  <div className="space-y-2">
                    <label className="text-whatsapp-disabledGray text-sm font-medium">
                      From Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => {
                        setDateRange({ ...dateRange, start: e.target.value });
                        setActiveTimeFilter('');
                        setDateError('');
                      }}
                      className="w-full px-3 py-2 bg-whatsapp-inputField border border-gray-300 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-whatsapp-primaryGreen transition-all"
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-whatsapp-disabledGray text-sm font-medium">
                      To Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => {
                        setDateRange({ ...dateRange, end: e.target.value });
                        setActiveTimeFilter('');
                        setDateError('');
                      }}
                      className="w-full px-3 py-2 bg-whatsapp-inputField border border-gray-300 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-whatsapp-primaryGreen transition-all"
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>
                </div>

                {/* Date Error */}
                {dateError && (
                  <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    {dateError}
                  </div>
                )}

                {/* Merge Status & Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      onClick={applyFilters}
                      className="bg-whatsapp-primaryGreen text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Apply Filters
                    </button>
                    <button
                      onClick={resetFilters}
                      className="bg-whatsapp-secondaryGreen text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Commits Table */}
        <div>
          {loading ? (
            <LoadingTable />
          ) : commits.length === 0 ? (
            <div className="text-center py-12 bg-whatsapp-gray rounded-lg border border-whatsapp-secondaryGreen">
              <GitCommit className="h-16 w-16 text-whatsapp-disabledGray mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-white mb-2">
                No commits found
              </h3>
              <p className="text-whatsapp-disabledGray max-w-md mx-auto">
                {selectedCommitter || dateRange.start
                  ? 'Try adjusting your filters to find commits.'
                  : 'No commits are available for this repository yet.'}
              </p>
            </div>
          ) : (
            <CommitTable />
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between my-4 mb-10 p-4 bg-whatsapp-gray rounded border border-whatsapp-secondaryGreen">
            <div className="text-whatsapp-disabledGray text-sm">
              Showing {(currentPage - 1) * 10 + 1} to{' '}
              {Math.min(currentPage * 10, totalCommits)} of {totalCommits}{' '}
              entries
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-whatsapp-secondaryGreen text-white rounded text-sm hover:bg-whatsapp-secondaryGreen/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-white text-sm px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-whatsapp-secondaryGreen text-white rounded text-sm hover:bg-whatsapp-secondaryGreen/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Summary Modal */}
        <SummaryModal />
      </div>
    </div>
  );
};

export default Commits;
