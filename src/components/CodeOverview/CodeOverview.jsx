import React from 'react';
import { usePullRequestStore } from '../../store/pullRequests';
import { OverallRating } from './OverallRating';
import { CodeQualityMetrics } from './QualityMatrix';
import { SecurityIssues } from './Security';

const CodeOverview = (props) => {
  let { prReport } = usePullRequestStore();

  return (
    <main className="min-h-screen p-8 w-[calc(100vw-366px)]">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-h1 font-bold text-white mb-8">
          Code Analysis Report
        </h1>
        <SecurityIssues
          issues={prReport?.codeReview?.summary?.securityIssues}
        />
        <CodeQualityMetrics
          metrics={prReport?.codeReview?.summary?.codeQuality}
        />
        <OverallRating rating={prReport?.codeReview?.summary?.rating} />
      </div>
    </main>
  );
};

CodeOverview.propTypes = {};

export { CodeOverview };
