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
import { useDocumentationStore } from '../../store/documentation';
import { useRepositoryStore } from '../../store/repository';

const RepositoryScan = ({ onceCompleted, loading }) => {
  let {
    fileStructure,
    fetchFileStructure,
    repoScanStatus,
    scanFile,
    fetchDocumentation,
    scanStatus,
  } = useDocumentationStore();
  let { selectedRepoInfo, getRepositoryStatsById } = useRepositoryStore();

  const [disabledScanButton, setDisabledScanButton] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);

  const scanPosition = Math.abs(Math.sin(animationStep * 0.1) * 100);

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
      }
    })();
  }, [id, repoScanStatus]);

  const onScanClick = async () => {
    setDisabledScanButton(true);
    await scanFile(selectedRepoInfo.id);
    setDisabledScanButton(false);
  };

  return (
    <>
      {repoScanStatus === 'PENDING' ? (
        <ScanQueueStatus />
      ) : repoScanStatus === 'IN_PROGRESS' ? (
        <div className="flex flex-col items-center justify-center h-screen  text-white">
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
              <div className="relative w-48 h-64 border-2 border-whatsapp-primaryGreen rounded-md bg-whatsapp-secondaryGreen overflow-hidden">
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
                    className="absolute w-10 h-10 flex items-center justify-center bg-whatsapp-gray rounded-full border-2 border-whatsapp-primaryGreen"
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

          <h2 className="text-2xl font-bold text-whatsapp-primaryGreen mb-4">
            Scanning Repository
          </h2>
          <p className="text-lg max-w-md text-center mb-6">
            Analyzing code structure, dependencies, and patterns to generate
            documentation.
          </p>

          <div className="grid grid-cols-3 gap-4 max-w-lg">
            <div className="flex flex-col items-center p-3 bg-whatsapp-secondaryGreen rounded-lg">
              <div className="relative">
                <CheckCircle2 className="h-6 w-6 text-whatsapp-primaryGreen" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp-primaryGreen opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-whatsapp-primaryGreen"></span>
                </span>
              </div>
              <span className="mt-1 text-xs">Files Indexed</span>
            </div>

            <div className="flex flex-col items-center p-3 bg-whatsapp-secondaryGreen rounded-lg">
              <div className="relative">
                <Loader className="h-6 w-6 text-whatsapp-primaryGreen animate-spin" />
              </div>
              <span className="mt-1 text-xs">Analyzing Code</span>
            </div>

            <div className="flex flex-col items-center p-3 bg-whatsapp-secondaryGreen rounded-lg opacity-50">
              <AlertCircle className="h-6 w-6 text-whatsapp-disabledGray" />
              <span className="mt-1 text-xs">Generating Docs</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[calc(90vh)] text-white p-6">
          <div className="max-w-3xl w-full rounded-lg shadow-lg p-8 text-center">
            <FileCode className="h-20 w-20 mx-auto mb-6 text-whatsapp-primaryGreen" />

            <h1 className="text-3xl font-bold mb-4 text-whatsapp-primaryGreen">
              Document Your Codebase
            </h1>

            <p className="text-lg mb-8">
              Scan your repository to automatically generate comprehensive
              documentation, detect potential issues, and improve your codebase
              quality.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-whatsapp-gray p-4 rounded-lg">
                <Shield className="h-10 w-10 mx-auto mb-2 text-whatsapp-primaryGreen" />
                <h3 className="font-semibold mb-2">Security Analysis</h3>
                <p className="text-sm text-whatsapp-disabledGray">
                  Identify vulnerabilities and security issues in your code
                </p>
              </div>

              <div className="bg-whatsapp-gray p-4 rounded-lg">
                <Code className="h-10 w-10 mx-auto mb-2 text-whatsapp-primaryGreen" />
                <h3 className="font-semibold mb-2">Code Quality</h3>
                <p className="text-sm text-whatsapp-disabledGray">
                  Detect code smells, bugs, and potential improvements
                </p>
              </div>

              <div className="bg-whatsapp-gray p-4 rounded-lg">
                <BookOpen className="h-10 w-10 mx-auto mb-2 text-whatsapp-primaryGreen" />
                <h3 className="font-semibold mb-2">Documentation</h3>
                <p className="text-sm text-whatsapp-disabledGray">
                  Generate detailed documentation for your entire repository
                </p>
              </div>
            </div>

            <button
              disabled={disabledScanButton}
              onClick={onScanClick}
              className="flex items-center justify-center gap-2 bg-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreenDarkShade text-white font-semibold py-3 px-8 rounded-md mx-auto transition-colors duration-200"
            >
              <Zap className="h-5 w-5" />
              Scan Your Codebase
            </button>

            <p className="mt-6 text-sm text-whatsapp-disabledGray">
              The scanning process analyzes your code structure, dependencies,
              and patterns to provide valuable insights and documentation.
            </p>
          </div>
        </div>
      )}
      ;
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
    <div className="flex flex-col items-center justify-center h-screen bg-whatsapp-gray text-white p-6">
      <div className="max-w-md w-full bg-whatsapp-secondaryGreen rounded-lg shadow-lg p-8 relative overflow-hidden">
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

          <h2 className="text-2xl font-bold text-whatsapp-primaryGreen mb-4 text-center">
            Repository Scan Queued
          </h2>

          <p className="text-lg text-center mb-6">
            Your repository has been added to the processing queue and will be
            analyzed shortly.
          </p>

          <div className="flex items-center justify-center p-3 bg-whatsapp-gray rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Clock className="h-5 w-5 text-whatsapp-primaryGreen" />
                <div className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp-primaryGreen opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-whatsapp-primaryGreen"></span>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium">
                  Estimated wait time: 2 minutes
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

RepositoryScan.propTypes = {};

export { RepositoryScan };
