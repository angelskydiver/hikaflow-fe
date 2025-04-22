import { BarChart, Code, Shield } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { usePullRequestStore } from '../../store/pullRequests';
import { OverallRating } from './OverallRating';
import { CodeQualityMetrics } from './QualityMatrix';
import { SecurityIssues } from './Security';

const CodeOverview = () => {
  const { prReport } = usePullRequestStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="animate-pulse space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-8 w-8 rounded-full bg-whatsapp-secondaryGreen"></div>
        <div className="h-8 bg-whatsapp-secondaryGreen rounded-md w-64"></div>
      </div>

      {/* Security Issues Skeleton */}
      <div className="bg-whatsapp-secondaryGreen rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded-full bg-whatsapp-gray"></div>
          <div className="h-6 bg-whatsapp-gray rounded-md w-48"></div>
        </div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-whatsapp-gray/40 rounded-lg p-4 space-y-3"
            >
              <div className="h-5 bg-whatsapp-gray/60 rounded w-3/4"></div>
              <div className="h-4 bg-whatsapp-gray/60 rounded w-full"></div>
              <div className="h-4 bg-whatsapp-gray/60 rounded w-5/6"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Code Quality Skeleton */}
      <div className="bg-whatsapp-secondaryGreen rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded-full bg-whatsapp-gray"></div>
          <div className="h-6 bg-whatsapp-gray rounded-md w-48"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-whatsapp-gray/40 rounded-lg p-4 space-y-3"
            >
              <div className="h-5 bg-whatsapp-gray/60 rounded w-1/2"></div>
              <div className="h-8 bg-whatsapp-gray/60 rounded-full w-full"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Overall Rating Skeleton */}
      <div className="bg-whatsapp-secondaryGreen rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded-full bg-whatsapp-gray"></div>
          <div className="h-6 bg-whatsapp-gray rounded-md w-48"></div>
        </div>
        <div className="flex justify-center">
          <div className="h-36 w-36 rounded-full bg-whatsapp-gray/40"></div>
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen p-8 w-[calc(100vw-366px)]">
      <div className="max-w-4xl mx-auto space-y-8 relative">
        {/* Background gradient */}
        <div className="absolute top-[-50px] right-[-100px] w-64 h-64 bg-whatsapp-primaryGreen opacity-10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-[-50px] left-[-100px] w-80 h-80 bg-whatsapp-primaryGreen opacity-10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative">
          <h1 className="text-h1 font-bold text-white mb-8 flex items-center gap-3">
            <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
              <Code className="h-6 w-6 text-whatsapp-primaryGreen" />
            </div>
            Code Analysis Report
          </h1>

          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <>
              <div className="transition-all duration-300 ease-in-out transform">
                <SecurityIssues
                  issues={prReport?.codeReview?.summary?.securityIssues}
                  icon={<Shield className="h-5 w-5 text-red-400" />}
                />
              </div>

              <div className="transition-all duration-300 ease-in-out transform my-4">
                <CodeQualityMetrics
                  metrics={prReport?.codeReview?.summary?.codeQuality}
                  icon={
                    <BarChart className="h-5 w-5 text-whatsapp-primaryGreen" />
                  }
                />
              </div>

              <div className="transition-all duration-300 ease-in-out transform">
                <OverallRating rating={prReport?.codeReview?.summary?.rating} />
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export { CodeOverview };
