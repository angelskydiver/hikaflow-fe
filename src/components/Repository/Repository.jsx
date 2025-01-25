import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { Comments } from '../Comments/Comments';
import { PullRequests } from '../PullRequests/PullRequests';
import { RepositoryHeader } from './RepositoryHeader';
import { RepositoryOverview } from './RepositoryOverview';

const tabs = [
  {
    label: 'Overview',
    id: 'overview',
  },
  {
    label: 'Comments',
    id: 'comments',
  },
];
const Repository = (props) => {
  let { fetchRepositoryInfo } = useRepositoryStore();
  const [activeTab, setActiveTab] = useState('overview');

  let { id, orgId } = useParams();

  useEffect(() => {
    fetchRepositoryInfo(id, orgId);
  }, [id]);
  return (
    <div className="p-4 flex flex-col gap-y-3">
      <div className="flex h-[100px] flex-col gap-y-3">
        <RepositoryHeader />
        <div className="flex items-center gap-x-2">
          {tabs.map((data) => (
            <div
              onClick={() => setActiveTab(data.id)}
              className={`text-[18px] font-semibold cursor-pointer hover:underline ${
                data.id == activeTab ? 'text-white font-bold underline' : ''
              }`}
            >
              {data.label}
            </div>
          ))}
        </div>
      </div>
      <div className="scroll-bar h-[calc(90vh)] overflow-x-hidden overflow-y-auto">
        {activeTab === 'overview' ? (
          <>
            <RepositoryOverview />
          </>
        ) : null}
        {activeTab === 'pullRequests' ? (
          <>
            <PullRequests />
          </>
        ) : null}
        {activeTab === 'comments' ? (
          <>
            <Comments id={id} />
          </>
        ) : null}
      </div>
    </div>
  );
};

Repository.propTypes = {};

export { Repository };
