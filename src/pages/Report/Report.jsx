import { Disclosure, Transition } from '@headlessui/react';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  GitBranch,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ContributorPieChart from '../../components/Charts/ContibutorPieCharts';
import { usePullRequestStore } from '../../store/pullRequests';

const CodeAnalysisStats = () => {
  const { prReport, fetchPrReport } = usePullRequestStore();
  const [measureCriteria, setMeasureCriteria] = useState('commits');

  let { prId } = useParams();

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

          {/* Contributors */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-whatsapp-primaryGreen">
              Contributors
            </h3>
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
                                (contributor.commitCount / totalCommits) * 100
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

          {/* Measuring Criteria */}
          {/* <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-whatsapp-primaryGreen">
            Measuring Criteria
          </h3>
          <div className="bg-whatsapp-secondaryGreen rounded-lg p-4">
            <p className="mb-2">
              Current measuring criteria: <strong>{measureCriteria}</strong>
            </p>
            <p>
              The primary measure used in this analysis is the number of
              commits. While this provides a general idea of contribution
              frequency, it's important to note that it may not always reflect
              the quality or impact of contributions. Other potential criteria
              could include:
            </p>
            <ul className="list-disc list-inside mt-2">
              <li>Lines of code changed</li>
              <li>Number of files modified</li>
              <li>Complexity of changes</li>
              <li>Code review participation</li>
            </ul>
            <button
              onClick={() =>
                setMeasureCriteria(
                  measureCriteria === 'commits' ? 'lines changed' : 'commits'
                )
              }
              className="mt-4 bg-whatsapp-primaryGreen text-white px-4 py-2 rounded hover:bg-whatsapp-primaryGreenDarkShade"
            >
              Switch to{' '}
              {measureCriteria === 'commits' ? 'Lines Changed' : 'Commits'}
            </button>
          </div>
        </div> */}

          {/* Code Churn */}
          {renderCollapsibleCard(
            'Code Churn',
            <div>
              {prReport.summary.codeChurn.codeChurn.files.map((file, index) => (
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
              ))}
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
                          {contributor.contributor} ({contributor.commitCount}{' '}
                          commits)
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
