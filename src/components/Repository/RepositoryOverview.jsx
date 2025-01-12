import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { usePullRequestStore } from '../../store/pullRequests';
import { useRepositoryStore } from '../../store/repository';
import { InfoCard } from '../Dashboard/Dashboard';
import { PullRequests } from '../PullRequests/PullRequests';

const RepositoryOverview = (props) => {
  let { totalCount, pullRequests, fetchPullRequests } = usePullRequestStore();
  let { repositoryStats, getRepositoryStatsById } = useRepositoryStore();

  let [currentPage, setCurrentPage] = useState(1);

  let { id } = useParams();

  useEffect(() => {
    fetchRepoInfo();
  }, [id]);

  function fetchRepoInfo() {
    getRepositoryStatsById(id);
    fetchPullRequests({
      repositoryId: id,
      pageNumber: currentPage,
      pageSize: 5,
    });
  }

  async function moveToNextPage() {
    let newPage = currentPage + 1;
    setCurrentPage(() => newPage);
    await fetchPullRequests({
      repositoryId: id,
      pageNumber: newPage,
      pageSize: 5,
    });
  }

  async function moveToPreviousPage() {
    let newPage = currentPage - 1;
    setCurrentPage(() => newPage);
    await fetchPullRequests({
      repositoryId: id,
      pageNumber: newPage,
      pageSize: 5,
    });
  }

  return (
    <div className="flex flex-col gap-y-5">
      <div className="text-[18px] font-semibold text-white">
        Repository Stats
      </div>
      <div className="grid grid-cols-4 gap-3">
        <InfoCard
          title={'PRs Assisted'}
          value={repositoryStats?.pullRequests}
        />
        <InfoCard title={'Comments'} value={repositoryStats?.comments} />
        <InfoCard title={'Code Issues'} value={repositoryStats?.codeIssues} />
        <InfoCard
          title={'Security Concerns'}
          value={repositoryStats?.securityIssues}
        />
      </div>

      <div className="max-w-[calc(100vw-366px)]">
        <PullRequests
          footer={true}
          title="Pull Requests"
          data={pullRequests}
          totalPages={Math.ceil(totalCount / 5)}
          currentPage={currentPage}
          handleNextPage={moveToNextPage}
          handlePreviousPage={moveToPreviousPage}
        />
      </div>

      {/* <div className="text-[18px] font-semibold text-white">
        Advance Analysis
      </div>
      <div className="grid grid-cols-3 gap-3">
        <InfoCard title={'Dead Code'} value={15} />
        <InfoCard title={'Duplicate Code'} value={45} />
        <InfoCard title={'Secret Detection'} value={22} />
      </div> */}
    </div>
  );
};

RepositoryOverview.propTypes = {};

export { RepositoryOverview };
