import { motion } from 'framer-motion';
import { Copy, Loader, Shield, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CommentRequestType } from '../../config/constants/comment';
import { usePullRequestStore } from '../../store/pullRequests';
import { useRepositoryStore } from '../../store/repository';
import { Comments } from '../Comments/Comments';
import DocumentationLayout from '../Documentation/DocumentationLayout';
import { DuplicatedCode } from '../DuplicatedCodeTable/DuplicatedCodeTable';
import { PullRequests } from '../PullRequests/PullRequests';
import RepositoryAssistant from '../RepositoryAssistant/RepositoryAssistant';
import SettingsPage from '../RepositorySettings/RepositorySettings';
import { RepositoryHeader } from './RepositoryHeader';
import { RepositoryOverview } from './RepositoryOverview';

const tabs = {
  Overview: 'Overview',
  PullRequests: 'Pull Requests',
  CodeIssues: 'Code Issues',
  SecurityIssues: 'Security Issues',
  DuplicateCode: 'Duplicate Code',
  Documentation: 'Documentation',
  Assistant: 'Assistant',
  Settings: 'Settings',
};

const Repository = () => {
  const { fetchRepositoryInfo, loading: repoLoading } = useRepositoryStore();
  const {
    totalCount,
    pullRequests,
    fetchPullRequests,
    loading: prLoading,
  } = usePullRequestStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('Overview');
  const [currentTab, setCurrentTab] = useState(tabs.Overview);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0 });
  const [isLoading, setIsLoading] = useState(true);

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
    const fetchData = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchRepositoryInfo(id, orgId),
        fetchPullRequests({
          repositoryId: id,
          pageNumber: currentPage,
          pageSize: 5,
        }),
      ]);
      // Add a small delay to ensure smooth transition
      setTimeout(() => setIsLoading(false), 500);
    };

    fetchData();
  }, [id]);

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

  // Loading skeleton for the tabs
  const TabsSkeleton = () => (
    <div className="relative mb-6">
      <div className="flex">
        {Object.entries(tabs).map((_, index) => (
          <div key={index} className="px-4 py-3 text-base font-medium">
            <div className="h-5 w-24 bg-whatsapp-secondaryGreen rounded-md animate-pulse"></div>
          </div>
        ))}
      </div>
      <div className="absolute bottom-0 h-0.5 w-24 bg-whatsapp-primaryGreen/30 animate-pulse"></div>
    </div>
  );

  // Loading skeleton for the content area
  const ContentSkeleton = () => (
    <div className="animate-pulse space-y-8">
      {/* Header skeleton */}
      <div className="h-10 bg-whatsapp-secondaryGreen rounded-md w-1/3"></div>

      {/* Content blocks skeleton */}
      <div className="space-y-4">
        <div className="h-32 bg-whatsapp-secondaryGreen rounded-md w-full"></div>
        <div className="h-24 bg-whatsapp-secondaryGreen rounded-md w-full"></div>
        <div className="h-40 bg-whatsapp-secondaryGreen rounded-md w-full"></div>
      </div>

      {/* Cards grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-32 bg-whatsapp-secondaryGreen rounded-md"></div>
        <div className="h-32 bg-whatsapp-secondaryGreen rounded-md"></div>
        <div className="h-32 bg-whatsapp-secondaryGreen rounded-md"></div>
        <div className="h-32 bg-whatsapp-secondaryGreen rounded-md"></div>
      </div>
    </div>
  );

  // Repository header skeleton
  const RepositoryHeaderSkeleton = () => (
    <div className="animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-8 bg-whatsapp-secondaryGreen rounded-md w-1/3"></div>
        <div className="h-8 bg-whatsapp-secondaryGreen rounded-md w-24"></div>
      </div>
      <div className="mt-2 h-4 bg-whatsapp-secondaryGreen rounded-md w-1/2"></div>
    </div>
  );

  return (
    <div className="p-4 flex flex-col gap-y-3">
      <div className="flex h-[100px] flex-col gap-y-3">
        {isLoading ? (
          <>
            <RepositoryHeaderSkeleton />
            <TabsSkeleton />
          </>
        ) : (
          <>
            <RepositoryHeader />
            <div className="relative mb-6">
              <div className="flex">
                {Object.entries(tabs).map(([key, value]) => (
                  <button
                    key={key}
                    ref={(el) => (tabRefs.current[value] = el)}
                    onClick={() => setCurrentTab(value)}
                    className={`px-4 py-3 text-base font-medium focus:outline-none transition-colors duration-200 ease-in-out ${
                      currentTab === value
                        ? 'text-whatsapp-primaryGreen bg-whatsapp-secondaryGreen rounded-t-md'
                        : 'text-whatsapp-disabledGray hover:bg-whatsapp-secondaryGreen/50 hover:text-white'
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
          </>
        )}
      </div>

      <div className="scroll-bar h-[calc(90vh)] overflow-x-hidden overflow-y-auto">
        {isLoading ? (
          <ContentSkeleton />
        ) : (
          <>
            {currentTab === 'Overview' && <RepositoryOverview />}

            {currentTab === 'Pull Requests' && (
              <PullRequests
                footer={true}
                title="Pull Requests"
                data={pullRequests}
                totalPages={Math.ceil(totalCount / 5)}
                currentPage={currentPage}
                handleNextPage={moveToNextPage}
                handlePreviousPage={moveToPreviousPage}
                isLoading={prLoading}
              />
            )}

            {currentTab === 'Code Issues' && (
              <Comments
                issueType={CommentRequestType.CODE_ISSUES}
                title="Code Issues"
                id={id}
                dropDown={true}
                noRecordFoundDescription="Amazing work! Your code is clean and follows best practices."
                noRecordFoundTitle="Code Excellence!"
                icon={Sparkles}
              />
            )}

            {currentTab === 'Security Issues' && (
              <Comments
                issueType={CommentRequestType.SECURITY_ISSUES}
                title="Security Issues"
                id={id}
                dropDown={true}
                noRecordFoundDescription="Security check complete - your code is well-protected!"
                noRecordFoundTitle="Security Fortress!"
                icon={Shield}
              />
            )}

            {currentTab === 'Duplicate Code' && (
              <DuplicatedCode
                issueType={CommentRequestType.SECURITY_ISSUES}
                title="Duplicate Code"
                id={id}
                dropDown={true}
                noRecordFoundDescription="Great news! Our analysis did not detect any duplicated code. Your codebase is clean and maintainable."
                noRecordFoundTitle="No Duplication Detected!"
                icon={Copy}
              />
            )}

            {currentTab === 'Documentation' && (
              <DocumentationLayout
                issueType={CommentRequestType.SECURITY_ISSUES}
                title="Duplicate Code"
                id={id}
                dropDown={true}
                noRecordFoundDescription="Great news! Our analysis did not detect any duplicated code. Your codebase is clean and maintainable."
                noRecordFoundTitle="No Duplication Detected!"
                icon={Copy}
              />
            )}

            {currentTab === 'Assistant' && <RepositoryAssistant />}

            {currentTab === 'Settings' && <SettingsPage />}
          </>
        )}
      </div>

      {/* Loading overlay that shows while changing tabs or loading data */}
      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-whatsapp-gray p-6 rounded-lg shadow-xl flex items-center space-x-4">
            <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
            <p className="text-white font-medium">Loading repository data...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export { Repository };
