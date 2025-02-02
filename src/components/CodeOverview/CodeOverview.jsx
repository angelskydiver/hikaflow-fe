import React from 'react';
import { OverallRating } from './OverallRating';
import { CodeQualityMetrics } from './QualityMatrix';
import { SecurityIssues } from './Security';

const CodeOverview = (props) => {
  const data = {
    securityIssues: {
      codeSecurity: {
        rate: 8,
        reason: 'Strong security practices implemented across the codebase',
      },
      encryptionStrength: {
        rate: 9,
        reason: 'Robust encryption methods utilized for data protection',
      },
      inputValidation: {
        rate: 7,
        reason: 'Comprehensive input validation techniques employed',
      },
    },
    codeQuality: {
      consistency: {
        rate: 8,
        reason: 'Uniform coding standards maintained throughout',
      },
      readability: {
        rate: 9,
        reason: 'Clear and well-documented code structure',
      },
      efficiency: {
        rate: 7,
        reason: 'Optimized algorithms and resource usage',
      },
      maintainability: {
        rate: 8,
        reason: 'Modular design facilitating easy updates',
      },
      scalability: {
        rate: 7,
        reason: 'Architecture supports future growth and expansion',
      },
    },
    rating: 8,
  };

  return (
    <main className="min-h-screen p-8 w-[calc(100vw-366px)]">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-h1 font-bold text-white mb-8">
          Code Analysis Report
        </h1>
        <SecurityIssues issues={data.securityIssues} />
        <CodeQualityMetrics metrics={data.codeQuality} />
        <OverallRating rating={data.rating} />
      </div>
    </main>
  );
};

CodeOverview.propTypes = {};

export { CodeOverview };
