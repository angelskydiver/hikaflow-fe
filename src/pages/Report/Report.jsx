import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownIcon,
  BarChart,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileCode,
  GitBranch,
  GitPullRequest,
  Loader,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import ContributorPieChart from '../../components/Charts/ContibutorPieCharts';
import { CodeOverview } from '../../components/CodeOverview/CodeOverview';
import { Comments } from '../../components/Comments/Comments';
import { useModalStore } from '../../store/modal';
import { usePullRequestStore } from '../../store/pullRequests';

const getTimeDifference = (laterDate, earlierDate) => {
  const diffMs = moment(laterDate).diff(moment(earlierDate));
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''}`;
  } else if (diffMinutes < 1440) {
    const hours = Math.floor(diffMinutes / 60);
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  } else {
    const days = Math.floor(diffMinutes / 1440);
    return `${days} day${days !== 1 ? 's' : ''}`;
  }
};

const CodeAnalysisStats = () => {
  const {
    reportTabs: tabs,
    prReport,
    prCommits,
    fetchPrReport,
    fetchPrCommits,
  } = usePullRequestStore();

  let { setPrSummary, handlePrSummaryModal } = useModalStore();
  const [measureCriteria, setMeasureCriteria] = useState('commits');
  const [currentTab, setCurrentTab] = useState(tabs.CONTRIBUTORS);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0 });
  const [expandedCards, setExpandedCards] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const tabRefs = useRef({});

  let { prId } = useParams();

  useEffect(() => {
    const activeTab = tabRefs.current[currentTab];
    if (activeTab) {
      const { offsetLeft, offsetWidth } = activeTab;
      setUnderlineStyle({ left: offsetLeft, width: offsetWidth });
    }
  }, [currentTab]);

  useEffect(() => {
    if (!prId) return;

    const loadData = async () => {
      setIsLoading(true);
      await fetchPrReport(prId);
      // await fetchPrCommits(prId);

      // Add a small delay for smooth transition
      setTimeout(() => setIsLoading(false), 800);
    };

    loadData();
  }, [prId, fetchPrReport]);

  const totalCommits =
    prReport?.summary?.contributorsAndCodeOwnership?.contributors?.list?.reduce(
      (total, contributor) => total + contributor.commitCount,
      0
    ) || 0;

  const contributorData =
    prReport?.summary?.contributorsAndCodeOwnership?.contributors?.list?.map(
      (contributor) => ({
        name: contributor.contributor,
        commitCount: contributor.commitCount,
      })
    ) || [];

  const toggleCard = (cardName) => {
    setExpandedCards((prev) => ({ ...prev, [cardName]: !prev[cardName] }));
  };

  const handleSummaryModal = (data) => {
    setPrSummary(data.Summary);
    handlePrSummaryModal(true);
  };

  const renderCollapsibleCard = (title, content, icon) => (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/90 to-whatsapp-gray/90 rounded-lg overflow-hidden shadow-md mb-6 border border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/30 transition-all duration-300">
      <button
        className="w-full p-4 text-left font-semibold text-white flex justify-between items-center hover:bg-whatsapp-gray/20 transition-colors duration-200"
        onClick={() => toggleCard(title)}
      >
        <div className="flex items-center gap-2">
          {icon && (
            <div className="text-whatsapp-primaryGreen bg-whatsapp-primaryGreen/20 p-1.5 rounded-full">
              {icon}
            </div>
          )}
          <span>{title}</span>
        </div>
        {expandedCards[title] ? (
          <ChevronUp className="w-5 h-5 text-whatsapp-primaryGreen" />
        ) : (
          <ChevronDown className="w-5 h-5 text-whatsapp-primaryGreen" />
        )}
      </button>
      <AnimatePresence>
        {expandedCards[title] && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-4 border-t border-whatsapp-gray/20">
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen max-w-[calc(100vw - 326px)] text-white p-6 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-100px] right-[-100px] w-80 h-80 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-100px] left-[-150px] w-96 h-96 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Section */}
      <div className="relative z-10 mb-8">
        <h2 className="text-2xl font-bold mb-2 text-whatsapp-primaryGreen flex items-center gap-2">
          <div className="bg-whatsapp-primaryGreen/20 p-2.5 rounded-lg">
            <GitPullRequest className="h-6 w-6 text-whatsapp-primaryGreen" />
          </div>
          Pull Request Analysis
        </h2>
        {prReport?.repository && (
          <div className="flex items-center gap-2 text-gray-300 ml-12">
            <code className="bg-whatsapp-secondaryGreen px-2 py-0.5 rounded text-sm">
              #{prReport.prNumber}
            </code>
            <p className="text-sm opacity-80">
              {prReport.repository.owner}/{prReport.repository.name}
            </p>
            <a
              href={`https://github.com/${prReport.repository.owner}/${prReport.repository.name}/pull/${prReport.prNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-whatsapp-primaryGreen hover:underline flex items-center gap-1 text-sm"
            >
              View on GitHub <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>

      {isLoading ? (
        <ReportLoadingSkeleton />
      ) : prReport ? (
        <div className="max-h-[calc(90vh-84px)] overflow-y-auto scroll-bar">
          {/* Overall Stats - Repositoryu Overview Style */}
          <section className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-whatsapp-primaryGreen flex items-center gap-2">
              <Shield className="h-5 w-5" />
              PR Statistics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                icon={<GitBranch className="w-6 h-6" />}
                title="Modified Files"
                value={prReport.summary.modified}
                color="emerald"
              />
              <StatCard
                icon={<AlertTriangle className="w-6 h-6" />}
                title="Complexity"
                value={`${
                  prReport.summary.complexityAndDuplication.complexity
                    ?.percentage || 0
                }%`}
                color="amber"
              />
              <StatCard
                icon={<Copy className="w-6 h-6" />}
                title="Duplication"
                value={`${
                  prReport.summary.complexityAndDuplication?.duplication
                    ?.percentage || 0
                }%`}
                color="blue"
              />
            </div>
          </section>

          {/* Tabs Navigation - Cleaner Design */}
          <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/90 to-whatsapp-gray/80 rounded-lg overflow-hidden shadow-md mb-8">
            <div className="flex">
              {Object.entries(tabs).map(([key, value]) => (
                <button
                  key={key}
                  ref={(el) => (tabRefs.current[value] = el)}
                  onClick={() => setCurrentTab(value)}
                  className={`px-4 py-3 text-base font-medium focus:outline-none transition-colors duration-200 ease-in-out relative ${
                    currentTab === value
                      ? 'text-white'
                      : 'text-whatsapp-disabledGray hover:text-white'
                  }`}
                  role="tab"
                  aria-selected={currentTab === value}
                  aria-controls={`tabpanel-${value}`}
                >
                  {value}
                  {currentTab === value && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-whatsapp-primaryGreen"
                      initial={false}
                      transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content wrapper with fade-in animation */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="w-full overflow-x-hidden"
            >
              {currentTab == tabs.CONTRIBUTORS ? (
                <>
                  {/* Contributors */}
                  <section className="mb-8">
                    <h3 className="text-xl font-bold mb-4 text-whatsapp-primaryGreen flex items-center gap-2">
                      <div className="bg-whatsapp-primaryGreen/20 p-1.5 rounded-lg">
                        <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
                      </div>
                      Contributors
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30">
                        {prReport.summary.contributorsAndCodeOwnership.contributors.list.map(
                          (contributor, index) => (
                            <div
                              key={index}
                              className="flex justify-between items-center mb-4 last:mb-0 p-2 hover:bg-whatsapp-gray/20 rounded-md transition-colors"
                            >
                              <div className="flex items-center">
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-whatsapp-primaryGreen/20 mr-3">
                                  <Users className="w-4 h-4 text-whatsapp-primaryGreen" />
                                </div>
                                <span className="font-medium text-white">
                                  {contributor.contributor}
                                </span>
                              </div>
                              <div className="flex items-center space-x-3">
                                <span className="text-sm text-gray-300">
                                  {contributor.commitCount} commits
                                </span>
                                <div className="w-24 bg-whatsapp-gray/50 rounded-full h-2 overflow-hidden">
                                  <div
                                    className="bg-gradient-to-r from-whatsapp-primaryGreen to-teal-400 h-2 rounded-full transition-all duration-500 ease-out"
                                    style={{
                                      width: `${
                                        (contributor.commitCount /
                                          totalCommits) *
                                        100
                                      }%`,
                                    }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30">
                        <ContributorPieChart data={contributorData} />
                      </div>
                    </div>
                  </section>

                  {/* Advanced Analysis - using sections like in RepositoryOverview */}
                  <section className="mb-8">
                    <h3 className="text-xl font-bold mb-4 text-whatsapp-primaryGreen flex items-center gap-2">
                      <div className="bg-whatsapp-primaryGreen/20 p-1.5 rounded-lg">
                        <BarChart className="h-5 w-5 text-whatsapp-primaryGreen" />
                      </div>
                      Advanced Analysis
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Complexity Issues */}
                      {prReport?.summary?.complexityAndDuplication?.complexity
                        ?.files[0]?.fileName && (
                        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="bg-amber-500/20 p-1.5 rounded-lg">
                              <AlertTriangle className="h-5 w-5 text-amber-400" />
                            </div>
                            <h4 className="text-lg font-bold text-white">
                              Code Complexity
                            </h4>
                          </div>

                          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                            {prReport.summary.complexityAndDuplication.complexity?.files.map(
                              (file, index) => (
                                <motion.div
                                  key={index}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                  className="bg-whatsapp-gray/40 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-whatsapp-gray/30 hover:border-amber-500/30"
                                >
                                  <h4 className="font-medium mb-2 text-amber-400 flex items-center gap-2">
                                    <FileCode className="h-4 w-4" />
                                    {file.fileName}
                                  </h4>
                                  <p className="text-sm text-gray-300 mb-2">
                                    {file.description}
                                  </p>
                                  <p className="text-sm font-medium text-white bg-amber-500/20 px-2 py-1 rounded-md inline-block">
                                    {file.functionName}
                                  </p>
                                </motion.div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Code Duplication */}
                      {prReport?.summary?.complexityAndDuplication?.duplication
                        ?.files[0]?.fileName && (
                        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-lg p-6 shadow-md border border-whatsapp-gray/30">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="bg-blue-500/20 p-1.5 rounded-lg">
                              <Copy className="h-5 w-5 text-blue-400" />
                            </div>
                            <h4 className="text-lg font-bold text-white">
                              Code Duplication
                            </h4>
                          </div>

                          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                            {prReport.summary.complexityAndDuplication.duplication?.files.map(
                              (file, index) => (
                                <motion.div
                                  key={index}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                  className="bg-whatsapp-gray/40 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-whatsapp-gray/30 hover:border-blue-500/30"
                                >
                                  <h4 className="font-medium mb-2 text-blue-400 flex items-center gap-2">
                                    <Copy className="h-4 w-4" />
                                    {file.fileName}
                                  </h4>
                                  <p className="text-sm text-gray-300 mb-2">
                                    {file.description}
                                  </p>
                                  <p className="text-sm font-medium text-white bg-blue-500/20 px-2 py-1 rounded-md inline-block">
                                    {file.functionName}
                                  </p>
                                </motion.div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                </>
              ) : currentTab == tabs.COMMENTS ? (
                <Comments
                  id={prReport?.repository?.id}
                  prId={prReport.prNumber}
                  noRecordFoundTitle="Well done!"
                  noRecordFoundDescription="No comments found for this pull request."
                  icon={Sparkles}
                />
              ) : currentTab == tabs.COMMITS ? (
                <div className="w-[calc(100vw-366px)] flex flex-col gap-y-4 text-white">
                  <h1 className="text-h1 font-bold text-white mb-8 flex items-center gap-2">
                    <div className="bg-whatsapp-primaryGreen/20 p-1.5 rounded-lg">
                      <GitBranch className="h-5 w-5 text-whatsapp-primaryGreen" />
                    </div>
                    Commits History
                  </h1>
                  {prCommits && prCommits.length > 0 ? (
                    prCommits.map((commit, index) => (
                      <React.Fragment key={commit.sha}>
                        {index > 0 && (
                          <div className="flex justify-center items-center h-8">
                            <div className="h-full w-0.5 bg-gradient-to-b from-whatsapp-gray/30 to-whatsapp-primaryGreen/30"></div>
                            <ArrowDownIcon
                              className="text-whatsapp-primaryGreen -mt-1"
                              size={20}
                            />
                            <span className="text-xs text-white ml-2 bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-gray/90 px-2 py-0.5 rounded-md">
                              {getTimeDifference(
                                commit.date,
                                prCommits[index - 1].date
                              )}
                            </span>
                          </div>
                        )}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 bg-gradient-to-br from-whatsapp-secondaryGreen to-whatsapp-gray/90 rounded-lg shadow-lg border border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/30 transition-all duration-300"
                        >
                          <h3 className="text-base font-medium mb-2 text-whatsapp-primaryGreen flex items-center">
                            <a
                              href={commit.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline mr-2"
                            >
                              {commit.message}
                            </a>
                            <ExternalLink
                              size={14}
                              className="text-whatsapp-disabledGray"
                            />
                          </h3>
                          <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                            <div>
                              <p className="text-gray-300 text-xs">Author:</p>
                              <p className="text-white">{commit.author}</p>
                            </div>
                            <div>
                              <p className="text-gray-300 text-xs">Date:</p>
                              <p className="text-white">
                                {moment(commit.date).format(
                                  'MMM D, YYYY h:mm A'
                                )}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-300 text-xs">
                                Files Changed:
                              </p>
                              <p className="text-white">
                                {commit.files.length}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-300 text-xs">
                                Total Changes:
                              </p>
                              <p className="text-white">
                                {commit.totalChanges}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center mb-2">
                            <div className="w-full bg-whatsapp-gray/50 rounded-full h-2 mr-2 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full"
                                style={{
                                  width: `${
                                    (commit.additions / commit.totalChanges) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                            <span className="text-green-400 text-xs">
                              {commit.additions} ++
                            </span>
                          </div>
                          <div className="flex items-center mb-3">
                            <div className="w-full bg-whatsapp-gray/50 rounded-full h-2 mr-2 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-red-500 to-red-400 h-2 rounded-full"
                                style={{
                                  width: `${
                                    (commit.deletions / commit.totalChanges) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                            <span className="text-red-400 text-xs">
                              {commit.deletions} --
                            </span>
                          </div>
                          <div className="flex justify-between items-end">
                            <div>
                              <h4 className="font-medium text-sm mb-1 text-whatsapp-primaryGreen">
                                Files Changed:
                              </h4>
                              <ul className="list-disc list-inside text-xs space-y-1">
                                {commit.files.map((file) => (
                                  <li
                                    key={file.filename}
                                    className="text-gray-300"
                                  >
                                    {file.filename}
                                    <span className="text-green-400 ml-1">
                                      +{file.additions}
                                    </span>
                                    <span className="text-red-400 ml-1">
                                      -{file.deletions}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            {prReport?.commitSummary &&
                            prReport.commitSummary.find(
                              (data) => data.commitId == commit.sha
                            ) ? (
                              <div
                                onClick={() =>
                                  handleSummaryModal(
                                    prReport.commitSummary.find(
                                      (data) => data.commitId == commit.sha
                                    )?.summary
                                  )
                                }
                                className="text-white hover:underline cursor-pointer bg-gradient-to-r from-whatsapp-primaryGreen to-teal-500 px-3 py-1 rounded-md text-sm flex items-center gap-1"
                              >
                                <Sparkles className="h-3 w-3" />
                                Commit Summary
                              </div>
                            ) : null}
                          </div>
                        </motion.div>
                      </React.Fragment>
                    ))
                  ) : (
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen to-whatsapp-gray/90 rounded-lg p-8 text-center shadow-md">
                      <GitBranch className="h-12 w-12 text-whatsapp-primaryGreen/50 mx-auto mb-4" />
                      <p className="text-lg text-white mb-2">
                        No commits found for this pull request
                      </p>
                      <p className="text-sm text-gray-300">
                        The commit history will appear here once commits are
                        available.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <CodeOverview />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex items-center justify-center h-64 bg-whatsapp-secondaryGreen rounded-lg p-8">
          <div className="text-center">
            <Loader className="h-10 w-10 text-whatsapp-primaryGreen animate-spin mx-auto mb-4" />
            <p className="text-xl font-medium">Loading PR data...</p>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value, color = 'emerald' }) => {
  // Define color classes based on the color prop
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-400/5 text-emerald-400',
    amber: 'from-amber-500/20 to-amber-400/5 text-amber-400',
    blue: 'from-blue-500/20 to-blue-400/5 text-blue-400',
    purple: 'from-purple-500/20 to-purple-400/5 text-purple-400',
  };

  const bgGradient = `bg-gradient-to-br ${colorClasses[color]?.split(' ')[0]} ${
    colorClasses[color]?.split(' ')[1]
  }`;
  const textColor = colorClasses[color]?.split(' ')[2] || 'text-emerald-400';

  return (
    <div
      className={`rounded-lg p-5 transition-all duration-300 transform hover:-translate-y-1 group ${bgGradient} border border-whatsapp-gray/30 shadow-md hover:shadow-lg`}
    >
      <div className="flex items-center mb-3">
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 ${textColor}`}
        >
          {icon}
        </div>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <p className="text-gray-300 text-sm">{title}</p>
    </div>
  );
};

// Loading skeleton component
const ReportLoadingSkeleton = () => (
  <div className="w-full">
    {/* Stats cards skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-6 flex items-center space-x-4 shadow-md border border-whatsapp-gray/20 animate-pulse"
        >
          <div className="h-12 w-12 rounded-full bg-whatsapp-primaryGreen/20 flex items-center justify-center">
            <div className="h-6 w-6 rounded-full bg-whatsapp-primaryGreen/40"></div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-6 bg-whatsapp-gray/40 rounded w-16"></div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-24"></div>
          </div>
        </div>
      ))}
    </div>

    {/* Tabs skeleton */}
    <div className="h-12 bg-gradient-to-r from-whatsapp-secondaryGreen/90 to-whatsapp-gray/80 rounded-lg mb-6"></div>

    {/* Content skeleton - Contributors */}
    <div className="mb-8">
      <div className="h-8 bg-whatsapp-secondaryGreen/70 rounded-md w-48 mb-6 flex items-center pl-4">
        <div className="h-4 w-4 rounded-full bg-whatsapp-primaryGreen/40 mr-2"></div>
        <div className="h-4 bg-whatsapp-primaryGreen/30 rounded flex-1"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/70 rounded-lg p-6 shadow-md border border-whatsapp-gray/30">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between items-center mb-4 p-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-whatsapp-primaryGreen/20"></div>
                <div className="h-4 bg-whatsapp-gray/40 rounded w-32"></div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 bg-whatsapp-gray/40 rounded w-20"></div>
                <div className="w-24 h-2 bg-whatsapp-gray/30 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/70 rounded-lg h-64 p-6 shadow-md border border-whatsapp-gray/30 flex items-center justify-center">
          <div className="w-40 h-40 rounded-full border-4 border-whatsapp-gray/20 border-t-whatsapp-primaryGreen/40 animate-spin"></div>
        </div>
      </div>

      {/* Collapsible cards skeleton */}
      {[1, 2].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/90 to-whatsapp-gray/80 rounded-lg mt-6 overflow-hidden shadow-md border border-whatsapp-gray/30"
        >
          <div className="p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-whatsapp-primaryGreen/20"></div>
              <div className="h-5 bg-whatsapp-gray/40 rounded w-40"></div>
            </div>
            <div className="h-5 w-5 rounded-full bg-whatsapp-gray/40"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default CodeAnalysisStats;
