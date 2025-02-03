import {
  FileKey,
  GitPullRequestArrow,
  Layers2,
  MessageCircle,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IdentifierType } from '../../config/constants/identifier';
import { usePullRequestStore } from '../../store/pullRequests';
import { useRepositoryStore } from '../../store/repository';
import { Header } from '../Header/Header';
import NoRepoFound from '../NoRepoFound/NoRepoFound';
import { PullRequests } from '../PullRequests/PullRequests';
import { useAuthStore } from './../../store/auth';
export const InfoCard = ({ title, value, icon }) => (
  <div className="bg-whatsapp-gray rounded-lg shadow-md p-6 flex items-center justify-between">
    <div className="text-center mx-auto gap-y-3">
      <p className="text-5xl mb-5 font-bold text-white">{value}</p>
      <div className="flex justify-center items-center gap-x-2">
        {icon ? <div className="text-whatsapp-primaryGreen">{icon}</div> : null}
        <h3 className="text-[16px] font-normal">{title}</h3>
      </div>
    </div>
  </div>
);
const Dashboard = (props) => {
  let { registerCred } = useAuthStore();
  let { recentPullRequests, fetchRecentPullRequests } = usePullRequestStore();
  let { repositories, dashboardStats, fetchRepositoryStats } =
    useRepositoryStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    getRepositoryStats();
  }, []);

  async function getRepositoryStats() {
    try {
      let code = searchParams.get('installation_id');
      if (code) {
        let payload = {
          type: IdentifierType.GITHUB,
          value: code,
        };
        console.log('payload:: ', payload);
        await registerCred(payload);
        navigate('/');
        // setLoading(false);
        // return;
      }
      fetchRepositoryStats();
      fetchRecentPullRequests();
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="px-3 py-2">
      <div className=" h-[56px] flex justify-between items-center">
        {/* <div className="text-[18px] text-white font-semibold">Dashboard</div> */}
        <Header />
      </div>
      <div className="grid grid-cols-4 gap-2">
        <InfoCard
          title={'Total PRs Assisted'}
          value={dashboardStats?.pullRequests}
          icon={<GitPullRequestArrow className="text-md" />}
        />
        <InfoCard
          title={'Comments'}
          value={dashboardStats?.comments}
          icon={<MessageCircle className="text-lg" />}
        />
        <InfoCard
          title={'Code Issues'}
          value={dashboardStats?.codeIssues}
          icon={<FileKey className="text-lg" />}
        />
        <InfoCard
          title={' Security Concerns'}
          value={dashboardStats?.securityIssues}
          icon={<Layers2 />}
        />

        <div className="col-span-4">
          {repositories.length &&
          repositories[0].organizationRepositories.length ? (
            <PullRequests data={recentPullRequests} />
          ) : (
            <NoRepoFound />
          )}
        </div>
      </div>
    </div>
  );
};

Dashboard.propTypes = {};

export { Dashboard };
