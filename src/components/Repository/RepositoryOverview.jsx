import {
  Bug,
  Code,
  FileCode,
  GitPullRequest,
  Lock,
  MessageSquare,
  Shield,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { InfoCard, IssuesList } from '../Dashboard/Dashboard';
import { RepositoryScan } from '../Dashboard/RepositoryScan';

const RepositoryOverview = (props) => {
  let { repositoryStats, getRepositoryStatsById } = useRepositoryStore();
  // repositoryStats
  let { id } = useParams();

  useEffect(() => {
    fetchRepoInfo();
  }, [id]);

  function fetchRepoInfo() {
    getRepositoryStatsById(id);
  }

  return (
    <div className="min-h-screen w-[calc(100vw-366px)]">
      {repositoryStats?.isScanned ? (
        <div className="container mx-auto p-6 text-white mb-10">
          {repositoryStats ? (
            <>
              <section className="mb-8">
                <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                  Repository Overview
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <InfoCard
                    title="PRs Assisted"
                    value={repositoryStats.pullRequests}
                    icon={GitPullRequest}
                  />
                  <InfoCard
                    title="Comments"
                    value={repositoryStats.comments}
                    icon={MessageSquare}
                  />
                  <InfoCard
                    title="Code Issues"
                    value={repositoryStats.codeIssues}
                    icon={Bug}
                  />
                  <InfoCard
                    title="Security Concerns"
                    value={repositoryStats.securityIssues}
                    icon={Shield}
                  />
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                  Advanced Analysis
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <InfoCard
                    title="Dead Code"
                    value={repositoryStats.deadCode}
                    icon={FileCode}
                  />
                  <InfoCard
                    title="Duplicate Code"
                    value={repositoryStats.duplicateCode}
                    icon={Code}
                  />
                  <InfoCard
                    title="Secret Detection"
                    value={repositoryStats.hardcodedSecret}
                    icon={Lock}
                  />
                </div>
              </section>
            </>
          ) : (
            <></>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section>
              <IssuesList
                title="Most Occurring Code Issues"
                issues={repositoryStats.topCodeSmellIssues.map((data) => ({
                  title: data.issue,
                  count: data._count.issue,
                }))}
                type="code"
              />
            </section>

            <section className="">
              <IssuesList
                title="Most Occurring Security Issues"
                issues={repositoryStats.topSecurityIssues.map((data) => ({
                  title: data.issue,
                  count: data._count.issue,
                }))}
                type="security"
              />
            </section>
          </div>
        </div>
      ) : (
        <RepositoryScan onceCompleted={fetchRepoInfo} />
      )}
    </div>
  );
};

RepositoryOverview.propTypes = {};

export { RepositoryOverview };
