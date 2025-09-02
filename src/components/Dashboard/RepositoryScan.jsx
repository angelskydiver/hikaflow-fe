import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Code,
  Database,
  FileCode,
  FileText,
  Loader,
  Server,
  Shield,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { RefreshTaskProgress } from '../../service/user';
import { useDocumentationStore } from '../../store/documentation';
import { useRepositoryStore } from '../../store/repository';

const RepositoryScan = ({ onceCompleted, loading }) => {
  let {
    fileStructure,
    fetchFileStructure,
    repoScanStatus,
    repositoryScanProgress,
    scanFile,
    fetchDocumentation,
    scanStatus,
  } = useDocumentationStore();
  let { selectedRepoInfo, getRepositoryStatsById } = useRepositoryStore();

  const [disabledScanButton, setDisabledScanButton] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);

  const scanPosition = Math.abs(Math.sin(animationStep * 0.1) * 100);

  // Create animation hook
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationStep((prev) => prev + 1);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  let { id } = useParams();

  useEffect(() => {
    // Function to scan the file
    const scanInterval = setInterval(() => {
      if (
        (repoScanStatus === 'PENDING' ||
          repoScanStatus === 'IN_PROGRESS' ||
          repoScanStatus === '') &&
        selectedRepoInfo
      ) {
        scanStatus(selectedRepoInfo.id);
      } else if (
        repoScanStatus === 'COMPLETED' ||
        repoScanStatus === 'CANCELLED' ||
        repoScanStatus === 'NOT_FOUND'
      ) {
        clearInterval(scanInterval); // Stop the interval once the status is completed or cancelled
      }
    }, 10000); // 10 seconds interval

    // Cleanup function to clear the interval if the component unmounts
    return () => clearInterval(scanInterval);
  }, [repoScanStatus, selectedRepoInfo]);

  useEffect(() => {
    (async () => {
      scanStatus(id);
      if (repoScanStatus == 'COMPLETED') {
        // await onceCompleted()
        await fetchFileStructure(id);
        await getRepositoryStatsById(id);

        // Refresh task progress when repository scan completes
        try {
          await RefreshTaskProgress();
          console.log('Task progress updated after repository scan completion');
        } catch (taskError) {
          console.error(
            'Failed to update task progress after scan completion:',
            taskError
          );
          // Don't fail the whole operation if task progress update fails
        }
      }
    })();
  }, [id, repoScanStatus]);

  const onScanClick = async () => {
    setDisabledScanButton(true);
    await scanFile(selectedRepoInfo.id);
    setDisabledScanButton(false);
  };

  // Calculate which steps are complete based on progress
  const getStepStatus = () => {
    const progress = Math.round(repositoryScanProgress) || 0;
    return {
      filesIndexed: progress >= 20,
      analyzing: progress >= 20 && progress < 90,
      generating: progress >= 90,
    };
  };

  const stepStatus = getStepStatus();

  return (
    <>
      {repoScanStatus === 'PENDING' ? (
        <ScanQueueStatus />
      ) : repoScanStatus === 'IN_PROGRESS' ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center h-screen text-white"
        >
          <div className="max-w-4xl w-full p-8 relative">
            {/* Background effects */}
            <div className="absolute top-10 right-10 w-64 h-64 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 left-10 w-80 h-80 bg-whatsapp-primaryGreen opacity-5 rounded-full blur-3xl"></div>

            <div className="relative w-full flex flex-col items-center">
              <div className="relative w-80 h-80 mb-8">
                {/* Background glow effect */}
                <div
                  className="absolute inset-0 rounded-full bg-whatsapp-primaryGreen opacity-10"
                  style={{
                    animation: 'pulse-glow 2s ease-in-out infinite',
                    filter: 'blur(20px)',
                  }}
                ></div>

                {/* Scanning animation */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-48 h-64 border-2 border-whatsapp-primaryGreen rounded-md bg-gradient-to-b from-whatsapp-secondaryGreen to-whatsapp-secondaryGreen/70 overflow-hidden shadow-lg shadow-whatsapp-primaryGreen/10">
                    {/* Document lines */}
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className="h-2 bg-whatsapp-gray rounded-sm mx-3 my-2"
                        style={{
                          width: `${70 + Math.random() * 20}%`,
                          opacity: 0.7,
                        }}
                      ></div>
                    ))}

                    {/* Scanning line */}
                    <div
                      className="absolute left-0 right-0 h-1 bg-whatsapp-primaryGreen"
                      style={{
                        top: `${scanPosition}%`,
                        boxShadow: '0 0 10px #00A884, 0 0 20px #00A884',
                        animation: 'scanPulse 1s ease-in-out infinite',
                      }}
                    ></div>
                  </div>

                  {/* Orbiting elements */}
                  {[Code, Database, Server, FileCode].map((Icon, i) => {
                    const angle = animationStep * 0.05 + i * (Math.PI / 2);
                    const radius = 120;
                    const x = Math.cos(angle) * radius;
                    const y = Math.sin(angle) * radius;

                    return (
                      <div
                        key={i}
                        className="absolute w-10 h-10 flex items-center justify-center bg-whatsapp-gray rounded-full border-2 border-whatsapp-primaryGreen shadow-lg"
                        style={{
                          transform: `translate(${x}px, ${y}px)`,
                          zIndex: 10,
                          transition: 'transform 0.2s ease-out',
                        }}
                      >
                        <Icon className="h-5 w-5 text-whatsapp-primaryGreen" />
                      </div>
                    );
                  })}
                </div>

                {/* Animated particles */}
                <div className="absolute inset-0">
                  {[...Array(20)].map((_, i) => {
                    const size = 1 + Math.random() * 3;
                    const speed = 3 + Math.random() * 5;
                    const angle = Math.random() * Math.PI * 2;
                    const radius = 100 + Math.random() * 50;
                    const delay = Math.random() * 5;
                    const opacity = 0.3 + Math.random() * 0.7;

                    const x = Math.cos(angle + animationStep * 0.01) * radius;
                    const y = Math.sin(angle + animationStep * 0.01) * radius;

                    return (
                      <div
                        key={i}
                        className="absolute rounded-full bg-whatsapp-primaryGreen"
                        style={{
                          width: `${size}px`,
                          height: `${size}px`,
                          left: '50%',
                          top: '50%',
                          transform: `translate(${x}px, ${y}px)`,
                          opacity: opacity,
                          animation: `particle-fade ${speed}s infinite`,
                          animationDelay: `${delay}s`,
                        }}
                      ></div>
                    );
                  })}
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-center mb-8"
              >
                <h2 className="text-2xl font-bold text-whatsapp-primaryGreen mb-3">
                  Repository Scan in Progress
                </h2>
                <p className="text-lg max-w-md text-center mb-6 text-gray-300">
                  Analyzing code structure, dependencies, and patterns to
                  generate comprehensive documentation.
                </p>
              </motion.div>

              {/* Progress Bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="w-full max-w-lg mb-6"
              >
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-300">
                    Scan Progress
                  </span>
                  <span className="text-sm font-medium text-whatsapp-primaryGreen">
                    {Math.round(repositoryScanProgress || 0)}%
                  </span>
                </div>
                <div className="w-full bg-whatsapp-gray/30 rounded-full h-2.5 mb-4 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.round(repositoryScanProgress || 0)}%`,
                    }}
                    transition={{ duration: 0.5 }}
                    className="h-2.5 rounded-full bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-400"
                  ></motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-3 gap-4 max-w-lg w-full"
              >
                <div
                  className={`flex flex-col items-center p-4 rounded-lg border border-whatsapp-gray/30 ${
                    stepStatus.filesIndexed
                      ? 'bg-whatsapp-primaryGreen/10'
                      : 'bg-whatsapp-secondaryGreen/50'
                  }`}
                >
                  <div className="relative mb-2">
                    {stepStatus.filesIndexed ? (
                      <CheckCircle2 className="h-6 w-6 text-whatsapp-primaryGreen" />
                    ) : (
                      <Loader className="h-6 w-6 text-whatsapp-primaryGreen animate-spin" />
                    )}
                    {stepStatus.filesIndexed && (
                      <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp-primaryGreen opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-whatsapp-primaryGreen"></span>
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-medium">Files Indexed</span>
                  {stepStatus.filesIndexed && (
                    <span className="text-xs text-whatsapp-primaryGreen mt-1">
                      Completed
                    </span>
                  )}
                </div>

                <div
                  className={`flex flex-col items-center p-4 rounded-lg border border-whatsapp-gray/30 ${
                    stepStatus.analyzing
                      ? 'bg-whatsapp-primaryGreen/10'
                      : 'bg-whatsapp-secondaryGreen/50'
                  }`}
                >
                  <div className="relative mb-2">
                    {stepStatus.generating ? (
                      <CheckCircle2 className="h-6 w-6 text-whatsapp-primaryGreen" />
                    ) : stepStatus.analyzing ? (
                      <Loader className="h-6 w-6 text-whatsapp-primaryGreen animate-spin" />
                    ) : (
                      <Loader className="h-6 w-6 text-whatsapp-gray opacity-40" />
                    )}
                  </div>
                  <span className="text-sm font-medium">Analyzing Code</span>
                  {stepStatus.generating && (
                    <span className="text-xs text-whatsapp-primaryGreen mt-1">
                      Completed
                    </span>
                  )}
                </div>

                <div
                  className={`flex flex-col items-center p-4 rounded-lg border border-whatsapp-gray/30 ${
                    stepStatus.generating
                      ? 'bg-whatsapp-primaryGreen/10'
                      : 'bg-whatsapp-secondaryGreen/50'
                  }`}
                >
                  <div className="relative mb-2">
                    {stepStatus.generating ? (
                      <Loader className="h-6 w-6 text-whatsapp-primaryGreen animate-spin" />
                    ) : (
                      <AlertCircle className="h-6 w-6 text-whatsapp-gray opacity-40" />
                    )}
                  </div>
                  <span className="text-sm font-medium">Generating Docs</span>
                  {repositoryScanProgress >= 100 && (
                    <span className="text-xs text-whatsapp-primaryGreen mt-1">
                      Completed
                    </span>
                  )}
                </div>
              </motion.div>

              {selectedRepoInfo && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-8 text-center text-sm text-gray-400"
                >
                  Repository:{' '}
                  <span className="text-whatsapp-primaryGreen font-medium">
                    {selectedRepoInfo.name}
                  </span>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center h-[calc(90vh)] text-white p-6"
        >
          <div className="max-w-3xl w-full bg-gradient-to-b from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/50 rounded-lg shadow-xl p-8 text-center border border-whatsapp-gray/30">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 100 }}
            >
              <FileCode className="h-20 w-20 mx-auto mb-6 text-whatsapp-primaryGreen drop-shadow-lg" />
            </motion.div>

            <motion.h1
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-3xl font-bold mb-4 text-white"
            >
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-400">
                Document Your Codebase
              </span>
            </motion.h1>

            <motion.p
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-lg mb-8 text-gray-300"
            >
              Scan your repository to automatically generate comprehensive
              documentation, detect potential issues, and improve your codebase
              quality.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="grid md:grid-cols-3 gap-6 mb-8"
            >
              <div className="bg-whatsapp-gray/30 p-5 rounded-lg border border-whatsapp-gray/20 hover:bg-whatsapp-gray/40 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                <Shield className="h-10 w-10 mx-auto mb-3 text-whatsapp-primaryGreen" />
                <h3 className="font-semibold mb-2 text-white">
                  Security Analysis
                </h3>
                <p className="text-sm text-gray-400">
                  Identify vulnerabilities and security issues in your code
                </p>
              </div>

              <div className="bg-whatsapp-gray/30 p-5 rounded-lg border border-whatsapp-gray/20 hover:bg-whatsapp-gray/40 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                <Code className="h-10 w-10 mx-auto mb-3 text-whatsapp-primaryGreen" />
                <h3 className="font-semibold mb-2 text-white">Code Quality</h3>
                <p className="text-sm text-gray-400">
                  Detect code smells, bugs, and potential improvements
                </p>
              </div>

              <div className="bg-whatsapp-gray/30 p-5 rounded-lg border border-whatsapp-gray/20 hover:bg-whatsapp-gray/40 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                <BookOpen className="h-10 w-10 mx-auto mb-3 text-whatsapp-primaryGreen" />
                <h3 className="font-semibold mb-2 text-white">Documentation</h3>
                <p className="text-sm text-gray-400">
                  Generate detailed documentation for your entire repository
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <button
                disabled={disabledScanButton}
                onClick={onScanClick}
                className={`flex items-center justify-center gap-2 py-3 px-10 rounded-md mx-auto transition-all duration-300 font-medium text-white ${
                  disabledScanButton
                    ? 'bg-whatsapp-gray/50 cursor-not-allowed'
                    : 'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 hover:shadow-lg hover:shadow-whatsapp-primaryGreen/20 hover:scale-105'
                }`}
              >
                <Zap className="h-5 w-5" />
                Scan Your Codebase
              </button>

              <div className="mt-6 text-sm text-gray-400">
                <p className="mb-3">
                  The scanning process analyzes your code structure,
                  dependencies, and patterns to identify tech debt and prepare
                  comprehensive documentation of your codebase.
                </p>
                <p className="mb-3">
                  <span className="text-whatsapp-primaryGreen font-medium">
                    Hikaflow is completely SOC2 and GDPR compliant.
                  </span>{' '}
                  You have complete control over your data, and no source code
                  is stored in our database.
                </p>
                <p>
                  Learn more about our privacy practices in our{' '}
                  <a
                    href="https://hikaflow.com/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-whatsapp-primaryGreen hover:text-emerald-400 underline transition-colors duration-200"
                  >
                    Privacy Policy
                  </a>
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </>
  );
};

function ScanQueueStatus() {
  const [animationStep, setAnimationStep] = useState(0);

  // Create self-contained animation
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationStep((prev) => (prev + 1) % 100);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center h-screen bg-whatsapp-gray text-white p-6"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100 }}
        className="max-w-md w-full bg-gradient-to-b from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/50 rounded-lg shadow-xl p-8 relative overflow-hidden border border-whatsapp-gray/30"
      >
        {/* Background pulse effect */}
        <div
          className="absolute inset-0 bg-whatsapp-primaryGreen opacity-5"
          style={{
            animation: 'pulse-glow 3s ease-in-out infinite',
          }}
        ></div>

        {/* Main content */}
        <div className="relative z-10">
          <div className="relative w-48 h-48 mx-auto mb-8">
            {/* Outer rotating ring */}
            <div className="absolute inset-0">
              <svg
                className="w-full h-full animate-spin-slow"
                viewBox="0 0 100 100"
              >
                <defs>
                  <linearGradient
                    id="gradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="rgba(0, 168, 132, 0.4)" />
                    <stop offset="100%" stopColor="rgba(0, 168, 132, 0.1)" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="3"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#00A884"
                  strokeWidth="3"
                  strokeDasharray="40 283"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Floating documents */}
            <div className="absolute inset-0 flex items-center justify-center">
              {[...Array(5)].map((_, i) => {
                const angle = animationStep * 0.05 + i * ((Math.PI * 2) / 5);
                const radius = 15 + i * 3;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;

                return (
                  <div
                    key={i}
                    className="absolute bg-whatsapp-gray border border-whatsapp-primaryGreen rounded-md w-10 h-14 shadow-lg"
                    style={{
                      transform: `translate(${x}px, ${y}px) rotate(${
                        angle * 20
                      }deg)`,
                      zIndex: 5 - i,
                      opacity: 0.7 + i * 0.05,
                    }}
                  >
                    <div className="absolute top-1 left-1 right-1 h-1.5 bg-whatsapp-primaryGreen rounded-sm opacity-70"></div>
                    <div className="absolute top-4 left-1 right-1 h-1 bg-whatsapp-primaryGreen rounded-sm opacity-40"></div>
                    <div className="absolute top-6 left-1 right-1 h-1 bg-whatsapp-primaryGreen rounded-sm opacity-40"></div>
                    <div className="absolute top-8 left-1 right-1 h-1 bg-whatsapp-primaryGreen rounded-sm opacity-40"></div>
                  </div>
                );
              })}
            </div>

            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative bg-whatsapp-gray rounded-full p-4 border-2 border-whatsapp-primaryGreen shadow-lg">
                <Server className="h-10 w-10 text-whatsapp-primaryGreen" />
                <div className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp-primaryGreen opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-whatsapp-primaryGreen"></span>
                </div>
              </div>
            </div>

            {/* Orbiting elements */}
            {[Clock, FileText, Loader].map((Icon, i) => {
              const angle = animationStep * 0.03 + i * ((Math.PI * 2) / 3);
              const radius = 60;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <div
                  key={i}
                  className="absolute w-8 h-8 flex items-center justify-center bg-whatsapp-gray rounded-full border border-whatsapp-primaryGreen shadow-md"
                  style={{
                    transform: `translate(${x + 70}px, ${y + 70}px)`,
                    zIndex: 10,
                  }}
                >
                  <Icon className="h-4 w-4 text-whatsapp-primaryGreen" />
                </div>
              );
            })}
          </div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-whatsapp-primaryGreen mb-4 text-center">
              Repository Scan Queued
            </h2>

            <p className="text-lg text-center mb-6 text-gray-300">
              Your repository has been added to the processing queue and will be
              analyzed shortly.
            </p>

            <div className="flex items-center justify-center p-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-gray/20">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Clock className="h-5 w-5 text-whatsapp-primaryGreen" />
                  <div className="absolute -top-1 -right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp-primaryGreen opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-whatsapp-primaryGreen"></span>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-white">
                    Estimated wait time: 2 minutes
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

RepositoryScan.propTypes = {};

export { RepositoryScan };
