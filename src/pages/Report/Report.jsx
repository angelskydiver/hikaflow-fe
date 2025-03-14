import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownIcon,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  GitBranch,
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
    fetchPrReport(prId);
  }, [prId]);

  const totalCommits =
    prReport.summary.contributorsAndCodeOwnership.contributors.list.reduce(
      (total, contributor) => total + contributor.commitCount,
      0
    );

  const contributorData =
    prReport.summary.contributorsAndCodeOwnership.contributors.list.map(
      (contributor) => ({
        name: contributor.contributor,
        commitCount: contributor.commitCount,
      })
    );

  const toggleCard = (cardName) => {
    setExpandedCards((prev) => ({ ...prev, [cardName]: !prev[cardName] }));
  };

  const handleSummaryModal = (data) => {
    setPrSummary(data.Summary);
    handlePrSummaryModal(true);
  };
  const renderCollapsibleCard = (title, content) => (
    <div className="bg-whatsapp-secondaryGreen rounded-lg overflow-hidden shadow-md mb-6">
      <button
        className="w-full p-4 text-left font-semibold text-whatsapp-primaryGreen flex justify-between items-center hover:bg-whatsapp-gray/10 transition-colors duration-200"
        onClick={() => toggleCard(title)}
      >
        {title}
        {expandedCards[title] ? (
          <ChevronUp className="w-5 h-5" />
        ) : (
          <ChevronDown className="w-5 h-5" />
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
            <div className="p-4">{content}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="max-w-[calc(100vw - 326px)] text-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-white">
        PR Summary{' '}
        <a
          href={`https://github.com/${prReport?.repository?.owner}/${prReport?.repository?.name}/pull/${prReport?.prNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-whatsapp-primaryGreen"
        >
          {' '}
          <ExternalLink className="inline" />
        </a>
      </h2>

      {prReport ? (
        <div className="max-h-[calc(90vh-36px)] overflow-y-auto scroll-bar px-3">
          {/* Overall Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <StatCard
              icon={<GitBranch className="w-6 h-6" />}
              title="Modified Files"
              value={prReport.summary.modified}
            />
            <StatCard
              icon={<AlertTriangle className="w-6 h-6" />}
              title="Complexity"
              value={`${
                prReport.summary.complexityAndDuplication.complexity
                  ?.percentage || 0
              }%`}
            />
            <StatCard
              icon={<Copy className="w-6 h-6" />}
              title="Duplication"
              value={`${
                prReport.summary.complexityAndDuplication?.duplication
                  ?.percentage || 0
              }%`}
            />
          </div>
          <div className="relative mb-6 bg-whatsapp-gray">
            <div className="flex">
              {Object.entries(tabs).map(([key, value]) => (
                <button
                  key={key}
                  ref={(el) => (tabRefs.current[value] = el)}
                  onClick={() => setCurrentTab(value)}
                  className={`px-4 py-3 text-base font-medium focus:outline-none focus:bg-whatsapp-secondaryGreen transition-colors duration-200 ease-in-out ${
                    currentTab === value
                      ? 'text-whatsapp-primaryGreen bg-whatsapp-secondaryGreen'
                      : 'text-whatsapp-disabledGray hover:bg-whatsapp-secondaryGreen hover:text-white'
                  }`}
                  role="tab"
                  aria-selected={currentTab === value}
                  aria-controls={`tabpanel-${value}`}
                >
                  {value}
                </button>
              ))}
            </div>
            <motion.div
              className="absolute bottom-0 h-0.5 bg-whatsapp-primaryGreen"
              initial={false}
              animate={{
                left: underlineStyle.left,
                width: underlineStyle.width,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          </div>
          {currentTab == tabs.CONTRIBUTORS ? (
            <>
              {/* Contributors */}
              <div className="mb-8">
                <h1 className="text-h1 font-bold text-white mb-8">
                  Contributors
                </h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-whatsapp-secondaryGreen rounded-lg p-6 shadow-md">
                    {prReport.summary.contributorsAndCodeOwnership.contributors.list.map(
                      (contributor, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center mb-4 last:mb-0"
                        >
                          <div className="flex items-center">
                            <Users className="w-5 h-5 mr-3 text-whatsapp-primaryGreen" />
                            <span className="font-medium">
                              {contributor.contributor}
                            </span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-whatsapp-disabledGray">
                              {contributor.commitCount} commits
                            </span>
                            <div className="w-24 bg-whatsapp-disabledGray rounded-full h-2">
                              <div
                                className="bg-whatsapp-primaryGreen h-2 rounded-full transition-all duration-500 ease-out"
                                style={{
                                  width: `${
                                    (contributor.commitCount / totalCommits) *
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
                  <div className="bg-whatsapp-secondaryGreen rounded-lg p-6 shadow-md">
                    <ContributorPieChart data={contributorData} />
                  </div>
                </div>
              </div>

              {/* Code Churn */}
              {/* {renderCollapsibleCard(
                'Code Churn'
                <div className="space-y-4">
                  {prReport.summary.codeChurn.codeChurn.files.map(
                    (file, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-whatsapp-gray rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                      >
                        <h4 className="font-medium mb-2 text-whatsapp-primaryGreen">
                          {file.fileName}
                        </h4>
                        <p className="text-sm text-whatsapp-disabledGray mb-2">
                          {file.description}
                        </p>
                        <div className="flex items-center text-sm">
                          <Activity className="w-4 h-4 mr-2 text-whatsapp-primaryGreen" />
                          Modified {file.modificationCount} times
                        </div>
                      </motion.div>
                    )
                  )}
                </div>
              )} */}

              {/* Complexity Issues */}
              {prReport?.summary?.complexityAndDuplication?.complexity?.files[0]
                ?.fileName
                ? renderCollapsibleCard(
                    'Code Complexity',
                    <div className="space-y-4">
                      {prReport.summary.complexityAndDuplication.complexity?.files.map(
                        (file, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-whatsapp-gray rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                          >
                            <h4 className="font-medium mb-2 text-whatsapp-primaryGreen">
                              {file.fileName}
                            </h4>
                            <p className="text-sm text-whatsapp-disabledGray mb-2">
                              {file.description}
                            </p>
                            <p className="text-sm font-medium text-whatsapp-primaryGreen">
                              {file.functionName}
                            </p>
                          </motion.div>
                        )
                      )}
                    </div>
                  )
                : null}

              {prReport?.summary?.complexityAndDuplication?.duplication
                ?.files[0]?.fileName
                ? renderCollapsibleCard(
                    'Code Duplication',
                    <div className="space-y-4">
                      {prReport.summary.complexityAndDuplication.duplication?.files.map(
                        (file, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-whatsapp-gray rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                          >
                            {console.log('prReport: duplication: ', file)}
                            <h4 className="font-medium mb-2 text-whatsapp-primaryGreen">
                              {file.fileName}
                            </h4>
                            <p className="text-sm text-whatsapp-disabledGray mb-2">
                              {file.description}
                            </p>
                            <p className="text-sm font-medium text-whatsapp-primaryGreen">
                              {file.functionName}
                            </p>
                          </motion.div>
                        )
                      )}
                    </div>
                  )
                : null}

              {/* Code Ownership */}
              {renderCollapsibleCard(
                'Code Ownership',
                <div className="space-y-4">
                  {prReport.summary.contributorsAndCodeOwnership.codeOwnership.files.map(
                    (file, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-whatsapp-gray rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                      >
                        <h4 className="font-medium mb-3 text-whatsapp-primaryGreen">
                          {file.fileName}
                        </h4>
                        {file.contributors.map((contributor, cIndex) => (
                          <div key={cIndex} className="mb-3 last:mb-0">
                            <div className="flex items-center mb-2">
                              <Users className="w-4 h-4 mr-2 text-whatsapp-primaryGreen" />
                              <span className="font-medium">
                                {contributor.contributor}
                              </span>
                              <span className="text-sm text-whatsapp-disabledGray ml-2">
                                ({contributor.commitCount} commits)
                              </span>
                            </div>
                            <ul className="list-none ml-6 space-y-1">
                              {contributor.commitUrls.map((url, uIndex) => (
                                <li key={uIndex} className="text-xs">
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-whatsapp-primaryGreen hover:underline flex items-center"
                                  >
                                    Commit {uIndex + 1}
                                    <ExternalLink className="w-3 h-3 ml-1" />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </motion.div>
                    )
                  )}
                </div>
              )}
            </>
          ) : currentTab == tabs.COMMENTS ? (
            <Comments id={prReport?.repository?.id} prId={prReport.prNumber} />
          ) : currentTab == tabs.COMMITS ? (
            <div className="w-[calc(100vw-396px)] flex flex-col gap-y-4 text-white">
              <h1 className="text-h1 font-bold text-white mb-8">
                Commits History
              </h1>
              {prCommits.map((commit, index) => (
                <React.Fragment key={commit.sha}>
                  {index > 0 && (
                    <div className="flex justify-center items-center h-8">
                      <ArrowDownIcon
                        className="text-whatsapp-disabledGray"
                        size={20}
                      />
                      <span className="text-xs text-whatsapp-disabledGray ml-2">
                        {getTimeDifference(
                          commit.date,
                          prCommits[index - 1].date
                        )}
                      </span>
                    </div>
                  )}
                  <div className="p-4 bg-whatsapp-gray rounded-lg shadow-lg border border-whatsapp-secondaryGreen">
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
                        <p className="text-whatsapp-disabledGray text-xs">
                          Author:
                        </p>
                        <p>{commit.author}</p>
                      </div>
                      <div>
                        <p className="text-whatsapp-disabledGray text-xs">
                          Date:
                        </p>
                        <p>
                          {moment(commit.date).format('MMM D, YYYY h:mm A')}
                        </p>
                      </div>
                      <div>
                        <p className="text-whatsapp-disabledGray text-xs">
                          Files Changed:
                        </p>
                        <p>{commit.files.length}</p>
                      </div>
                      <div>
                        <p className="text-whatsapp-disabledGray text-xs">
                          Total Changes:
                        </p>
                        <p>{commit.totalChanges}</p>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-full bg-whatsapp-secondaryGreen rounded-full h-2 mr-2">
                        <div
                          className="bg-whatsapp-primaryGreen h-2 rounded-full"
                          style={{
                            width: `${
                              (commit.additions / commit.totalChanges) * 100
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-green-500 text-xs">
                        {commit.additions} ++
                      </span>
                    </div>
                    <div className="flex items-center mb-3">
                      <div className="w-full bg-whatsapp-secondaryGreen rounded-full h-2 mr-2">
                        <div
                          className="bg-red-500 h-2 rounded-full"
                          style={{
                            width: `${
                              (commit.deletions / commit.totalChanges) * 100
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-red-500 text-xs">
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
                              className="text-whatsapp-disabledGray"
                            >
                              {file.filename}
                              <span className="text-green-500 ml-1">
                                +{file.additions}
                              </span>
                              <span className="text-red-500 ml-1">
                                -{file.deletions}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      {prReport?.commitSummary.find(
                        (data) => data.commitId == commit.sha
                      ) ? (
                        <div
                          onClick={() =>
                            handleSummaryModal(
                              prReport?.commitSummary.find(
                                (data) => data.commitId == commit.sha
                              )?.summary
                            )
                          }
                          className="text-whatsapp-primaryGreen hover:underline cursor-pointer"
                        >
                          Commit Summary
                        </div>
                      ) : null}
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <CodeOverview />
          )}
        </div>
      ) : null}
    </div>
  );
};

const StatCard = ({ icon, title, value }) => (
  <div className="bg-whatsapp-gray rounded-lg p-6 flex items-center space-x-4 shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:-translate-y-1 cursor-pointer group">
    <div className="text-whatsapp-primaryGreen text-3xl group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <div className="flex-1">
      <h3 className="text-2xl font-bold text-whatsapp-primaryGreen mb-1 group-hover:text-whatsapp-primaryGreenDarkShade transition-colors duration-300">
        {value}
      </h3>
      <p className="text-sm text-whatsapp-disabledGray group-hover:text-whatsapp-primaryGreen transition-colors duration-300">
        {title}
      </p>
    </div>
  </div>
);

export default CodeAnalysisStats;
