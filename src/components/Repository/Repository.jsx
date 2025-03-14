import { motion } from 'framer-motion';
import { Copy, Shield, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CommentRequestType } from '../../config/constants/comment';
import { useRepositoryStore } from '../../store/repository';
import { Comments } from '../Comments/Comments';
import { DuplicatedCode } from '../DuplicatedCodeTable/DuplicatedCodeTable';
import { PullRequests } from '../PullRequests/PullRequests';
import SettingsPage from '../RepositorySettings/RepositorySettings';
import { RepositoryHeader } from './RepositoryHeader';
import { RepositoryOverview } from './RepositoryOverview';

const tabs = {
  Overview: 'Overview',
  CodeIssues: 'Code Issues',
  SecurityIssues: 'Security Issues',
  DuplicateCode: 'Duplicate Code',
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
        {currentTab === 'Code Issues' ? (
          <>
            <Comments
              issueType={CommentRequestType.CODE_ISSUES}
              title="Code Issues"
              id={id}
              dropDown={true}
              noRecordFoundDescription="Amazing work! Your code is clean and follows best practices."
              noRecordFoundTitle="Code Excellence!"
              icon={Sparkles}
            />
          </>
        ) : null}

        {currentTab === 'Security Issues' ? (
          <>
            <Comments
              issueType={CommentRequestType.SECURITY_ISSUES}
              title="Security Issues"
              id={id}
              dropDown={true}
              noRecordFoundDescription="Security check complete - your code is well-protected!"
              noRecordFoundTitle="Security Fortress!"
              icon={Shield}
            />
          </>
        ) : null}

        {currentTab === 'Duplicate Code' ? (
          <>
            <DuplicatedCode
              issueType={CommentRequestType.SECURITY_ISSUES}
              title="Duplicate Code"
              id={id}
              dropDown={true}
              noRecordFoundDescription="Great news! Our analysis did not detect any duplicated code. Your codebase is clean and maintainable."
              noRecordFoundTitle="No Duplication Detected!"
              icon={Copy}
            />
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
