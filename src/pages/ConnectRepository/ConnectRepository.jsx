'use client';

import {
  ArrowRight,
  FileCode2,
  Github,
  Gitlab,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import config from '../../config';
// import { projectEnvironment } from '../../project.env';

export function GitConnect() {
  const [connectingToGithub, setConnectingToGithub] = useState(false);
  const [connectingToBitbucket, setConnectingToBitbucket] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);

  const connectToGithub = () => {
    setConnectingToGithub(true);
    setSelectedProvider('github');

    if (window.location.hostname === 'localhost') {
      window.location.href = config.DEV.GITHUB_APPLICATION_URL;
    } else {
      window.location.href = config.PROD.GITHUB_APPLICATION_URL;
    }

    setTimeout(() => {
      setConnectingToGithub(false);
    }, 5000);
  };

  const connectToBitbucket = () => {
    setConnectingToBitbucket(true);
    setSelectedProvider('bitbucket');

    const accountId = localStorage.getItem('accountId');
    window.location.href = `https://bitbucket.org/site/addons/authorize?addon_key=hikaflow-app&redirect_uri=https://bitbucket.hikaflow.com/bitbucket-success?accountId=${accountId}`;

    setTimeout(() => {
      setConnectingToBitbucket(false);
    }, 5000);
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        {/* Background decorative elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-whatsapp-primaryGreen/10 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-whatsapp-primaryGreen/10 rounded-full blur-3xl opacity-30"></div>
        </div>

        <div className="relative bg-whatsapp-gray rounded-xl border border-gray-800 shadow-2xl p-8">
          {/* Header Section */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-4 text-white">
              Connect Your{' '}
              <span className="text-whatsapp-primaryGreen">Git Provider</span>
            </h1>
            <p className="text-gray-400 max-w-lg mx-auto">
              Link your repository to start collaborating and tracking your
              projects efficiently. Choose from one of the following providers.
            </p>
          </div>

          {/* Providers Section */}
          <div className="grid gap-4 md:grid-cols-3">
            {/* GitHub */}
            <div
              onClick={connectToGithub}
              className={`relative group border overflow-hidden ${
                connectingToGithub || selectedProvider === 'github'
                  ? 'border-whatsapp-primaryGreen/70 bg-whatsapp-primaryGreen/10'
                  : 'border-gray-700 hover:border-whatsapp-primaryGreen/50 bg-[#0c1317]'
              } rounded-lg p-5 transition-all duration-300 cursor-pointer`}
            >
              {/* Background hover effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-whatsapp-primaryGreen/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className={`p-3 rounded-full ${
                    connectingToGithub
                      ? 'bg-gray-800'
                      : 'bg-gray-800 group-hover:bg-gray-700'
                  } mb-4 transition-colors duration-300`}
                >
                  {connectingToGithub ? (
                    <RefreshCw className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
                  ) : (
                    <Github
                      className={`h-8 w-8 ${
                        selectedProvider === 'github'
                          ? 'text-whatsapp-primaryGreen'
                          : 'text-gray-300 group-hover:text-whatsapp-primaryGreen'
                      } transition-colors duration-300`}
                    />
                  )}
                </div>
                <h3
                  className={`text-lg font-medium mb-2 ${
                    selectedProvider === 'github'
                      ? 'text-whatsapp-primaryGreen'
                      : 'text-white'
                  }`}
                >
                  GitHub
                </h3>
                <p className="text-gray-400 text-sm text-center mb-3">
                  Connect and sync with your GitHub repositories
                </p>
                <div
                  className={`flex items-center justify-center text-sm ${
                    connectingToGithub || selectedProvider === 'github'
                      ? 'text-whatsapp-primaryGreen'
                      : 'text-gray-500 group-hover:text-whatsapp-primaryGreen'
                  } transition-colors duration-300`}
                >
                  {connectingToGithub ? 'Connecting...' : 'Connect'}
                  <ArrowRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* Bitbucket */}
            <div
              onClick={connectToBitbucket}
              className={`relative group border overflow-hidden ${
                connectingToBitbucket || selectedProvider === 'bitbucket'
                  ? 'border-whatsapp-primaryGreen/70 bg-whatsapp-primaryGreen/10'
                  : 'border-gray-700 hover:border-whatsapp-primaryGreen/50 bg-[#0c1317]'
              } rounded-lg p-5 transition-all duration-300 cursor-pointer`}
            >
              {/* Background hover effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-whatsapp-primaryGreen/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className={`p-3 rounded-full ${
                    connectingToBitbucket
                      ? 'bg-gray-800'
                      : 'bg-gray-800 group-hover:bg-gray-700'
                  } mb-4 transition-colors duration-300`}
                >
                  {connectingToBitbucket ? (
                    <RefreshCw className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
                  ) : (
                    <FileCode2
                      className={`h-8 w-8 ${
                        selectedProvider === 'bitbucket'
                          ? 'text-whatsapp-primaryGreen'
                          : 'text-gray-300 group-hover:text-whatsapp-primaryGreen'
                      } transition-colors duration-300`}
                    />
                  )}
                </div>
                <h3
                  className={`text-lg font-medium mb-2 ${
                    selectedProvider === 'bitbucket'
                      ? 'text-whatsapp-primaryGreen'
                      : 'text-white'
                  }`}
                >
                  Bitbucket
                </h3>
                <p className="text-gray-400 text-sm text-center mb-3">
                  Connect and sync with your Bitbucket repositories
                </p>
                <div
                  className={`flex items-center justify-center text-sm ${
                    connectingToBitbucket || selectedProvider === 'bitbucket'
                      ? 'text-whatsapp-primaryGreen'
                      : 'text-gray-500 group-hover:text-whatsapp-primaryGreen'
                  } transition-colors duration-300`}
                >
                  {connectingToBitbucket ? 'Connecting...' : 'Connect'}
                  <ArrowRight className="ml-1 h-3 w-3" />
                </div>
              </div>
            </div>

            {/* GitLab (Disabled) */}
            <div className="relative group border border-gray-700 bg-[#0c1317] rounded-lg p-5 opacity-75 cursor-not-allowed">
              {/* Content */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="p-3 rounded-full bg-gray-800 mb-4">
                  <Gitlab className="h-8 w-8 text-gray-500" />
                </div>
                <h3 className="text-lg font-medium mb-2 text-gray-400">
                  GitLab
                </h3>
                <p className="text-gray-500 text-sm text-center mb-3">
                  Coming soon - GitLab integration
                </p>
                <div className="flex items-center justify-center text-sm text-gray-600">
                  Not Available
                </div>
              </div>

              {/* Coming soon badge */}
              <div className="absolute top-3 right-3 bg-gray-800 text-gray-400 text-xs py-1 px-2 rounded">
                Coming soon
              </div>
            </div>
          </div>

          {/* Security Note */}
          <div className="mt-8 flex items-start justify-center gap-2 text-center">
            <ShieldCheck className="w-4 h-4 text-whatsapp-primaryGreen mt-0.5" />
            <div className="text-xs text-gray-500">
              <p className="mb-2">
                Hikaflow uses secure OAuth to connect to your repositories. We
                only request the necessary permissions and never store your
                source code or any other sensitive information in our database.
              </p>
              <p className="mb-2">
                <span className="text-whatsapp-primaryGreen font-medium">
                  Hikaflow is completely SOC2 and GDPR compliant.
                </span>{' '}
                You have complete control over your data.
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
          </div>
        </div>
      </div>
    </div>
  );
}
