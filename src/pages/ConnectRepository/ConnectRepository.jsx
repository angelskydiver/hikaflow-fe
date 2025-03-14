import { FileCode2, Github, Gitlab } from 'lucide-react';
import { useState } from 'react';
// import { projectEnvironment } from '../../project.env';

export function GitConnect() {
  let [connectingToGithub, setConnectingToGithub] = useState(false);
  let [connectingToBitbucket, setConnectingToBitbucket] = useState(false);

  let connectToGithub = () => {
    setConnectingToGithub(true);

    window.location.href = `https://github.com/apps/hikaflow`;
    // window.location.href = `https://github.com/apps/hikaflow-test-app`;

    setTimeout(() => {
      setConnectingToGithub(false);
    }, 5000);
  };

  let connectToBitbucket = () => {
    setConnectingToBitbucket(true);

    let accountId = localStorage.getItem('accountId');
    window.location.href = `https://bitbucket.org/site/addons/authorize?addon_key=hikaflow-app&redirect_uri=https://bitbucket.hikaflow.com/bitbucket-success?accountId=${accountId}`;

    setTimeout(() => {
      setConnectingToBitbucket(false);
    }, 5000);
  };
  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl text-center">
        <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
          Connect Your Git Provider
        </h1>
        <p className="text-xl md:text-2xl  mb-8"></p>
        <div className="space-y-4 lg:space-y-0 lg:flex lg:space-x-4 justify-center">
          <div
            className={`w-full ${
              !connectingToGithub
                ? 'bg-whatsapp-primaryGreen hover:scale-105'
                : 'bg-gray-700'
            } cursor-pointer rounded-md flex items-center text-[#fafbfc] lg:w-auto px-8 py-3 text-lg transition-all duration-300 ease-in-out`}
            onClick={connectToGithub}
          >
            <Github className="mr-2 h-5 w-5" />
            <span>Connect with GitHub</span>
          </div>
          <div
            className={`w-full ${
              !connectingToBitbucket
                ? 'bg-whatsapp-primaryGreen hover:scale-105'
                : 'bg-gray-700'
            } cursor-pointer rounded-md flex items-center text-[#fafbfc] lg:w-auto px-8 py-3 text-lg transition-all duration-300 ease-in-out`}
            onClick={connectToBitbucket}
          >
            <FileCode2 className="mr-2 h-5 w-5" />
            <span>Connect with Bitbucket</span>
          </div>
          <div
            className="w-full bg-gray-700 rounded-md flex items-center lg:w-auto px-8 py-3 text-lg"
            disabled
          >
            <Gitlab className="mr-2 h-5 w-5" />
            <span>Connect with GitLab</span>
          </div>
        </div>
      </div>
    </div>
  );
}
