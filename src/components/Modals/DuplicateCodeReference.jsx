import {
  AlertCircle,
  Check,
  Code,
  Copy,
  FileCode,
  FileText,
  Info,
  Lightbulb,
  Loader,
  Settings,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useModalStore } from '../../store/modal';

// Add custom scrollbar styles to the head
const scrollbarStyles = `
  .scrollbar::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  .scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  .scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.15);
    border-radius: 4px;
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  .scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.25);
  }
  .scrollbar::-webkit-scrollbar-corner {
    background: rgba(255, 255, 255, 0.05);
  }
`;

const DuplicateCodeReference = ({ isOpen, onRequestClose }) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [showIgnoreModal, setShowIgnoreModal] = useState(false);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [showIgnoreTooltip, setShowIgnoreTooltip] = useState(false);
  const [showDisableTooltip, setShowDisableTooltip] = useState(false);
  const [ignoreReason, setIgnoreReason] = useState('');
  const [loading, setLoading] = useState(false);

  const { duplicateCode: data } = useModalStore();

  useEffect(() => {
    // Add scrollbar styles when component mounts
    const style = document.createElement('style');
    style.textContent = scrollbarStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  if (!isOpen || !data) return null;

  const {
    file,
    content,
    line,
    duplicateOf: rawDuplicateOf,
    type,
    prId,
    createdAt,
  } = data;

  // Ensure duplicateOf is an array, fallback to empty array if it's not
  const duplicateOf = Array.isArray(rawDuplicateOf) ? rawDuplicateOf : [];

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const formatFilePath = (path) => {
    const parts = path.split('/');
    if (parts.length <= 2) return path;

    return (
      <span className="flex items-center">
        <span className="text-gray-500">.../{parts[parts.length - 3]}/</span>
        <span className="text-gray-500">{parts[parts.length - 2]}/</span>
        <span className="font-medium text-white">
          {parts[parts.length - 1]}
        </span>
      </span>
    );
  };

  const getDuplicateTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'exact':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'similar':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'partial':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const generateEnhancedPrompt = () => {
    const filePath = file;
    const lineNumber = line;
    const duplicateCount = duplicateOf.length;

    let prompt = `## Duplicate Code Analysis Request

**File:** \`${filePath}\`
**Line:** ${lineNumber}
**Duplicate Type:** ${type}
**Total Duplicates:** ${duplicateCount}

### Original Code
\`\`\`
${content}
\`\`\`

### Duplicate Locations
${duplicateOf
  .map((dup, index) => `- **File:** \`${dup.file}\` (Line ${dup.line})`)
  .join('\n')}

### Request
Please analyze this duplicate code and provide:
1. Refactoring suggestions to eliminate duplication
2. Potential extraction into shared utilities/functions
3. Code organization improvements
4. Best practices for avoiding future duplication`;

    return prompt;
  };

  const handleIgnoreDuplicate = async () => {
    try {
      setLoading(true);
      // TODO: Implement ignore duplicate functionality
      console.log('Ignoring duplicate:', { reason: ignoreReason });
      setShowIgnoreModal(false);
      setIgnoreReason('');
    } catch (error) {
      console.error('Failed to ignore duplicate:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisableRule = async () => {
    try {
      setLoading(true);
      // TODO: Implement disable rule functionality
      console.log('Disabling duplicate detection rule');
      setShowDisableModal(false);
    } catch (error) {
      console.error('Failed to disable rule:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden border border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50 bg-gradient-to-r from-whatsapp-gray to-whatsapp-secondaryGreen/10">
          <div className="flex items-center space-x-4">
            <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-xl">
              <FileCode className="h-7 w-7 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                Duplicate Code Detection
              </h2>
              <div className="flex items-center space-x-4 mt-1">
                <p className="text-sm text-gray-400 flex items-center">
                  <FileText className="h-4 w-4 mr-1" />
                  {file}
                </p>
                <p className="text-sm text-gray-400 flex items-center">
                  <Code className="h-4 w-4 mr-1" />
                  Line {line}
                </p>
                <p className="text-sm text-gray-400">
                  {duplicateOf.length} duplicate
                  {duplicateOf.length !== 1 ? 's' : ''} found
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* Action Buttons */}
            <div className="relative">
              <button
                onClick={() => setShowIgnoreModal(true)}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-orange-600/20 text-orange-400 rounded-xl hover:bg-orange-600/30 transition-all duration-200 disabled:opacity-50 border border-orange-500/20"
                onMouseEnter={() => setShowIgnoreTooltip(true)}
                onMouseLeave={() => setShowIgnoreTooltip(false)}
              >
                <AlertCircle className="h-4 w-4" />
                <span>Ignore</span>
                <Info className="h-3 w-3" />
              </button>
              {showIgnoreTooltip && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-800 text-white text-sm rounded-lg shadow-lg border border-gray-600 z-10">
                  <div className="font-medium text-orange-400 mb-1">
                    Ignore Duplicate
                  </div>
                  <div className="text-gray-300">
                    This will hide this specific duplicate detection and use
                    your reason to improve our analysis. The duplicate will
                    still be detected but with updated parameters.
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setShowDisableModal(true)}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600/20 text-red-400 rounded-xl hover:bg-red-600/30 transition-all duration-200 disabled:opacity-50 border border-red-500/20"
                onMouseEnter={() => setShowDisableTooltip(true)}
                onMouseLeave={() => setShowDisableTooltip(false)}
              >
                <Settings className="h-4 w-4" />
                <span>Disable Rule</span>
                <Info className="h-3 w-3" />
              </button>
              {showDisableTooltip && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-800 text-white text-sm rounded-lg shadow-lg border border-gray-600 z-10">
                  <div className="font-medium text-red-400 mb-1">
                    Disable Duplicate Detection
                  </div>
                  <div className="text-gray-300">
                    This will completely disable duplicate code detection in
                    repository settings. No similar duplicates will be detected
                    in future PRs.
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => copyToClipboard(generateEnhancedPrompt())}
              className="flex items-center space-x-2 px-4 py-2 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-xl hover:bg-whatsapp-primaryGreen/30 transition-all duration-200 border border-whatsapp-primaryGreen/20"
            >
              {copySuccess ? (
                <Check className="h-4 w-4" />
              ) : (
                <Lightbulb className="h-4 w-4" />
              )}
              <span>{copySuccess ? 'Copied!' : 'Copy Prompt'}</span>
            </button>

            <button
              onClick={onRequestClose}
              className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700/50"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto scrollbar max-h-[calc(95vh-120px)]">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column - Duplicate Info */}
            <div className="xl:col-span-1 space-y-4">
              {/* Duplicate Details Card */}
              <div className="bg-whatsapp-secondaryGreen/50 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <FileCode className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                  Duplicate Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      Type
                    </label>
                    <span
                      className={`inline-block ml-2 px-3 py-1 rounded-lg text-sm font-medium border ${getDuplicateTypeColor(
                        type
                      )}`}
                    >
                      {type}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      Duplicate Count
                    </label>
                    <p className="text-white font-medium mt-1">
                      {duplicateOf.length} location
                      {duplicateOf.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      File
                    </label>
                    <p className="text-white font-medium mt-1 text-sm">
                      {file}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      Line Number
                    </label>
                    <p className="text-white font-medium mt-1">{line}</p>
                  </div>
                  {prId && (
                    <div>
                      <label className="text-sm text-gray-400 font-medium">
                        Pull Request
                      </label>
                      <p className="text-white font-medium mt-1">#{prId}</p>
                    </div>
                  )}
                  {createdAt && (
                    <div>
                      <label className="text-sm text-gray-400 font-medium">
                        Detected
                      </label>
                      <p className="text-white font-medium mt-1">
                        {new Date(createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Help Card */}
              <div className="bg-blue-500/10 rounded-xl p-5 border border-blue-500/20">
                <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2" />
                  Understanding Actions
                </h3>
                <div className="space-y-3 text-sm text-gray-300">
                  <div>
                    <span className="font-medium text-orange-400">
                      Ignore Duplicate:
                    </span>
                    <p className="mt-1">
                      This will hide this specific duplicate detection and use
                      your reason to improve our analysis. The duplicate will
                      still be detected but with updated parameters based on
                      your feedback.
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-red-400">
                      Disable Rule:
                    </span>
                    <p className="mt-1">
                      This will completely disable duplicate code detection in
                      repository settings. No similar duplicates will be
                      detected in future PRs.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Code Content */}
            <div className="xl:col-span-2 space-y-6">
              {/* Original Code */}
              <div className="bg-whatsapp-secondaryGreen/50 rounded-xl p-5 border border-gray-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <Code className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                    Original Code
                  </h3>
                  <button
                    onClick={() => copyToClipboard(content)}
                    className="flex items-center space-x-1 px-2 py-1 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/10 rounded-lg transition-colors text-sm"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy Code</span>
                  </button>
                </div>
                <div className="bg-whatsapp-gray/50 rounded-lg p-3 overflow-x-auto border border-gray-600/20 scrollbar">
                  <pre className="text-sm text-gray-300">
                    <code>{content}</code>
                  </pre>
                </div>
              </div>

              {/* Duplicate Locations */}
              <div className="bg-whatsapp-secondaryGreen/50 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                  Duplicate Locations
                </h3>
                <div className="space-y-3">
                  {duplicateOf.map((dup, index) => (
                    <div
                      key={index}
                      className="bg-whatsapp-gray/30 rounded-lg p-4 border border-gray-600/30"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-whatsapp-primaryGreen rounded-full"></div>
                          <div>
                            <p className="text-white font-medium text-sm">
                              {formatFilePath(dup.file)}
                            </p>
                            <p className="text-gray-400 text-xs">
                              Line {dup.line}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            copyToClipboard(dup.content || content)
                          }
                          className="flex items-center space-x-1 px-2 py-1 text-gray-400 hover:text-white hover:bg-gray-600/30 rounded-lg transition-colors text-xs"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ignore Modal */}
      {showIgnoreModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
          <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-orange-400" />
              Ignore This Duplicate
            </h3>
            <p className="text-gray-300 mb-4">
              This will hide this specific duplicate detection and use your
              reason to improve our analysis. The duplicate will still be
              detected but with updated parameters based on your feedback.
            </p>
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2 font-medium">
                Reason (optional)
              </label>
              <textarea
                value={ignoreReason}
                onChange={(e) => setIgnoreReason(e.target.value)}
                placeholder="Why are you ignoring this duplicate?"
                className="w-full h-20 px-3 py-2 bg-whatsapp-secondaryGreen border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-whatsapp-primaryGreen resize-none"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleIgnoreDuplicate}
                disabled={loading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 font-medium"
              >
                {loading ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <span>Ignore Duplicate</span>
              </button>
              <button
                onClick={() => {
                  setShowIgnoreModal(false);
                  setIgnoreReason('');
                }}
                className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disable Rule Modal */}
      {showDisableModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
          <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Settings className="h-5 w-5 mr-2 text-red-400" />
              Disable Duplicate Detection
            </h3>
            <p className="text-gray-300 mb-4">
              This will completely disable duplicate code detection in
              repository settings. No similar duplicates will be detected in
              future PRs.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleDisableRule}
                disabled={loading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
              >
                {loading ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <Settings className="h-4 w-4" />
                )}
                <span>Disable Rule</span>
              </button>
              <button
                onClick={() => {
                  setShowDisableModal(false);
                }}
                className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { DuplicateCodeReference };
