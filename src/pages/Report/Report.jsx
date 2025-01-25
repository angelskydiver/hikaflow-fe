import { Disclosure, Transition } from '@headlessui/react';
import { motion } from 'framer-motion';
import {
  Activity,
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
import { Comments } from '../../components/Comments/Comments';
import { usePullRequestStore } from '../../store/pullRequests';

const tabs = {
  CONTRIBUTORS: 'Contributors',
  COMMENTS: 'Comments',
  COMMITS: 'Commits',
};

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
  const { prReport, prCommits, fetchPrReport, fetchPrCommits } =
    usePullRequestStore();
  const [measureCriteria, setMeasureCriteria] = useState('commits');
  const [currentTab, setCurrentTab] = useState(tabs.CONTRIBUTORS);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0 });

  const tabRefs = useRef({});

  let { prId } = useParams();

  useEffect(() => {
    console.log(currentTab);
    const activeTab = tabRefs.current[currentTab];
    if (activeTab) {
      const { offsetLeft, offsetWidth } = activeTab;
      setUnderlineStyle({ left: offsetLeft, width: offsetWidth });
    }
  }, [currentTab]);

  useEffect(() => {
    if (!prId) return;
    fetchPrReport(prId);
    // fetchPrCommits(prReport.repository.id);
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

  const renderCollapsibleCard = (title, content) => (
    <Disclosure>
      {({ open }) => (
        <div className="mt-4">
          <Disclosure.Button className="flex justify-between w-full px-4 py-2 text-sm font-medium text-left text-whatsapp-primaryGreen bg-whatsapp-secondaryGreen rounded-lg hover:bg-opacity-80 focus:outline-none focus-visible:ring focus-visible:ring-whatsapp-primaryGreen focus-visible:ring-opacity-75">
            <span>{title}</span>
            {open ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </Disclosure.Button>
          <Transition
            show={open}
            enter="transition duration-100 ease-out"
            enterFrom="transform scale-95 opacity-0"
            enterTo="transform scale-100 opacity-100"
            leave="transition duration-75 ease-out"
            leaveFrom="transform scale-100 opacity-100"
            leaveTo="transform scale-95 opacity-0"
          >
            <Disclosure.Panel className="px-4 pt-4 pb-2 text-sm text-whatsapp-disabledGray">
              {content}
            </Disclosure.Panel>
          </Transition>
        </div>
      )}
    </Disclosure>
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
              value={`${prReport.summary.complexityAndDuplication.complexity.percentage}%`}
            />
            <StatCard
              icon={<Copy className="w-6 h-6" />}
              title="Duplication"
              value={`${prReport.summary.complexityAndDuplication.duplication.percentage}%`}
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-whatsapp-secondaryGreen rounded-lg p-4">
                    {prReport.summary.contributorsAndCodeOwnership.contributors.list.map(
                      (contributor, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center mb-2 last:mb-0"
                        >
                          <div className="flex items-center">
                            <Users className="w-5 h-5 mr-2 text-whatsapp-primaryGreen" />
                            <span>{contributor.contributor}</span>
                          </div>
                          <div className="flex items-center">
                            <span className="mr-2">
                              {contributor.commitCount} commits
                            </span>
                            <div className="w-20 bg-whatsapp-disabledGray rounded-full h-2.5">
                              <div
                                className="bg-whatsapp-primaryGreen h-2.5 rounded-full"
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
                  <div className="bg-whatsapp-secondaryGreen rounded-lg p-4">
                    <ContributorPieChart data={contributorData} />
                  </div>
                </div>
              </div>

              {/* Code Churn */}
              {renderCollapsibleCard(
                'Code Churn',
                <div>
                  {prReport.summary.codeChurn.codeChurn.files.map(
                    (file, index) => (
                      <div
                        key={index}
                        className="bg-whatsapp-gray rounded-lg p-4 mb-2"
                      >
                        <h4 className="font-medium mb-2">{file.fileName}</h4>
                        <p className="text-sm text-whatsapp-disabledGray">
                          {file.description}
                        </p>
                        <p className="text-sm mt-2">
                          <Activity className="w-4 h-4 inline mr-2 text-whatsapp-primaryGreen" />
                          Modified {file.modificationCount} times
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Complexity Issues */}
              {renderCollapsibleCard(
                'Complexity Issues',
                <div>
                  {prReport.summary.complexityAndDuplication.complexity.files.map(
                    (file, index) => (
                      <div
                        key={index}
                        className="bg-whatsapp-gray rounded-lg p-4 mb-2"
                      >
                        <h4 className="font-medium mb-2">{file.fileName}</h4>
                        <p className="text-sm text-whatsapp-disabledGray">
                          {file.description}
                        </p>
                        <p className="text-sm mt-2 text-whatsapp-primaryGreen">
                          {file.functionName}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Code Ownership */}
              {renderCollapsibleCard(
                'Code Ownership',
                <div>
                  {prReport.summary.contributorsAndCodeOwnership.codeOwnership.files.map(
                    (file, index) => (
                      <div
                        key={index}
                        className="bg-whatsapp-gray rounded-lg p-4 mb-2"
                      >
                        <h4 className="font-medium mb-2">{file.fileName}</h4>
                        {file.contributors.map((contributor, cIndex) => (
                          <div key={cIndex} className="ml-4 mb-2">
                            <p className="text-sm">
                              <Users className="w-4 h-4 inline mr-2 text-whatsapp-primaryGreen" />
                              {contributor.contributor} (
                              {contributor.commitCount} commits)
                            </p>
                            <ul className="list-disc list-inside ml-6 text-xs text-whatsapp-disabledGray">
                              {contributor.commitUrls.map((url, uIndex) => (
                                <li key={uIndex}>
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-whatsapp-primaryGreen"
                                  >
                                    Commit {uIndex + 1}{' '}
                                    <ExternalLink className="w-3 h-3 inline" />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}
            </>
          ) : currentTab == tabs.COMMENTS ? (
            <Comments id={prReport?.repository?.id} prId={prReport.prNumber} />
          ) : (
            <div className="w-[calc(100vw-396px)] flex flex-col gap-y-4 text-white">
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
                          commit.commit.author.date,
                          prCommits[index - 1].commit.author.date
                        )}
                      </span>
                    </div>
                  )}
                  <div className="p-4 bg-whatsapp-gray rounded-lg shadow-lg border border-whatsapp-secondaryGreen">
                    <h3 className="text-base font-medium mb-2 text-whatsapp-primaryGreen flex items-center">
                      <a
                        href={commit.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline mr-2"
                      >
                        {commit.commit.message}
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
                        <p>{commit.commit.author.name}</p>
                      </div>
                      <div>
                        <p className="text-whatsapp-disabledGray text-xs">
                          Date:
                        </p>
                        <p>
                          {moment(commit.commit.author.date).format(
                            'MMM D, YYYY h:mm A'
                          )}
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
                        <p>{commit.stats.total}</p>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-full bg-whatsapp-secondaryGreen rounded-full h-2 mr-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{
                            width: `${
                              (commit.stats.additions / commit.stats.total) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-green-500 text-xs">
                        {commit.stats.additions} ++
                      </span>
                    </div>
                    <div className="flex items-center mb-3">
                      <div className="w-full bg-whatsapp-secondaryGreen rounded-full h-2 mr-2">
                        <div
                          className="bg-red-500 h-2 rounded-full"
                          style={{
                            width: `${
                              (commit.stats.deletions / commit.stats.total) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-red-500 text-xs">
                        {commit.stats.deletions} --
                      </span>
                    </div>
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
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

const StatCard = ({ icon, title, value }) => (
  <div className="bg-whatsapp-secondaryGreen rounded-lg p-4 flex items-center">
    <div className="mr-4 text-whatsapp-primaryGreen">{icon}</div>
    <div>
      <h3 className="text-lg font-semibold">{value}</h3>
      <p className="text-sm text-whatsapp-disabledGray">{title}</p>
    </div>
  </div>
);

export default CodeAnalysisStats;
