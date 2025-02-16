import { motion } from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { Comments } from '../Comments/Comments';
import { PullRequests } from '../PullRequests/PullRequests';
import SettingsPage from '../RepositorySettings/RepositorySettings';
import { RepositoryHeader } from './RepositoryHeader';
import { RepositoryOverview } from './RepositoryOverview';

const tabs = {
  Overview: 'Overview',
  Comments: 'Comments',
  Settings: 'Settings',
};
const Repository = (props) => {
  let { fetchRepositoryInfo } = useRepositoryStore();
  const [activeTab, setActiveTab] = useState('Overview');
  const [currentTab, setCurrentTab] = useState(tabs.Overview);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0 });

  const tabRefs = useRef({});

  let { id, orgId } = useParams();

  useEffect(() => {
    const activeTab = tabRefs.current[currentTab];
    if (activeTab) {
      const { offsetLeft, offsetWidth } = activeTab;
      setUnderlineStyle({ left: offsetLeft, width: offsetWidth });
    }
  }, [currentTab]);

  useEffect(() => {
    fetchRepositoryInfo(id, orgId);
  }, [id]);
  return (
    <div className="p-4 flex flex-col gap-y-3">
      <div className="flex h-[100px] flex-col gap-y-3">
        <RepositoryHeader />
        <div className="relative mb-6">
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
      </div>
      <div className="scroll-bar h-[calc(90vh)] overflow-x-hidden overflow-y-auto">
        {currentTab === 'Overview' ? (
          <>
            <RepositoryOverview />
          </>
        ) : null}
        {currentTab === 'pullRequests' ? (
          <>
            <PullRequests />
          </>
        ) : null}
        {currentTab === 'Comments' ? (
          <>
            <Comments id={id} dropDown={true} />
          </>
        ) : null}

        {currentTab === 'Settings' ? (
          <>
            <SettingsPage />
          </>
        ) : null}
      </div>
    </div>
  );
};

Repository.propTypes = {};

export { Repository };
