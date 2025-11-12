import { Bot, Check, Code, Copy, Info, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';

const getPromptPreview = (prompt, maxLines = 20) => {
  if (!prompt) return '';

  const lines = prompt.split('\n');
  if (lines.length <= maxLines) {
    return prompt;
  }

  return `${lines.slice(0, maxLines).join('\n')} ...`;
};

const PRAIPromptsModal = ({ isOpen, onClose, pullRequest }) => {
  const [toastMessage, setToastMessage] = useState('');

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setToastMessage('Copied to clipboard!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  if (!isOpen || !pullRequest) return null;

  const contextualPromptPreview = getPromptPreview(
    pullRequest.contextualPrompt
  );

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[120] p-4">
        <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-gray-700/50">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-whatsapp-primaryGreen/20 to-whatsapp-primaryGreen/10 rounded-lg">
                <Sparkles className="h-6 w-6 text-whatsapp-primaryGreen" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">
                  AI Assistant Prompts
                </h2>
                <p className="text-sm text-gray-400">
                  PR #{pullRequest.prNumber} - {pullRequest.prTitle}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700/50"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] scroll-bar">
            <div className="space-y-6">
              {/* Contextual Prompt */}
              {pullRequest.contextualPrompt && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-lg font-medium text-whatsapp-primaryGreen flex items-center">
                      <Bot className="h-5 w-5 mr-2" />
                      Comprehensive PR Improvement Prompt
                    </label>
                    <button
                      onClick={() =>
                        copyToClipboard(pullRequest.contextualPrompt)
                      }
                      className="flex items-center space-x-2 px-3 py-2 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/10 rounded-lg transition-colors text-sm border border-whatsapp-primaryGreen/30 hover:border-whatsapp-primaryGreen/50"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Copy Prompt</span>
                    </button>
                  </div>
                  <div className="bg-whatsapp-gray/50 rounded-lg p-4 border border-whatsapp-primaryGreen/30 max-h-[60vh] overflow-y-auto scroll-bar overflow-x-hidden">
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
                      {contextualPromptPreview}
                    </pre>
                  </div>
                </div>
              )}

              {/* Expected Solution */}
              {pullRequest.expectedSolution && (
                <div className="space-y-3">
                  <label className="text-lg font-medium text-blue-400 flex items-center">
                    <Check className="h-5 w-5 mr-2" />
                    Expected AI Response
                  </label>
                  <div className="bg-whatsapp-gray/50 rounded-lg p-4 border border-blue-500/20">
                    <p className="text-sm text-gray-300">
                      {pullRequest.expectedSolution}
                    </p>
                  </div>
                </div>
              )}

              {/* Copy-Paste Code */}
              {pullRequest.copyPasteCode && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-lg font-medium text-green-400 flex items-center">
                      <Code className="h-5 w-5 mr-2" />
                      Ready-to-Use Code
                    </label>
                    <button
                      onClick={() => copyToClipboard(pullRequest.copyPasteCode)}
                      className="flex items-center space-x-2 px-3 py-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors text-sm border border-green-400/20"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Copy Code</span>
                    </button>
                  </div>
                  <div className="bg-whatsapp-gray/50 rounded-lg p-4 border border-green-500/20 overflow-x-auto">
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
                      {pullRequest.copyPasteCode}
                    </pre>
                  </div>
                </div>
              )}

              {/* Usage Instructions */}
              <div className="bg-gradient-to-r from-whatsapp-primaryGreen/15 via-whatsapp-primaryGreen/10 to-transparent rounded-lg p-6 border border-whatsapp-primaryGreen/25">
                <h4 className="text-lg font-medium text-whatsapp-primaryGreen mb-4 flex items-center">
                  <Info className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                  How to Use These Prompts
                </h4>
                <div className="text-sm text-gray-300 space-y-3">
                  <div className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-full flex items-center justify-center text-xs font-medium">
                      1
                    </span>
                    <p>
                      <strong>Copy the comprehensive prompt</strong> above and
                      paste it into your AI coding assistant (GitHub Copilot,
                      ChatGPT, Claude, etc.)
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-full flex items-center justify-center text-xs font-medium">
                      2
                    </span>
                    <p>
                      <strong>The AI will analyze the entire PR</strong> and
                      provide comprehensive suggestions for all issues found
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-full flex items-center justify-center text-xs font-medium">
                      3
                    </span>
                    <p>
                      <strong>Use the expected solution</strong> as a guide to
                      verify the AI's response quality
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen rounded-full flex items-center justify-center text-xs font-medium">
                      4
                    </span>
                    <p>
                      <strong>Copy-paste ready code</strong> is available for
                      immediate implementation when provided
                    </p>
                  </div>
                </div>
              </div>

              {/* PR Summary */}
              {/* {pullRequest.summary && (
                <div className="space-y-3">
                  <label className="text-lg font-medium text-gray-300 flex items-center">
                    <Info className="h-5 w-5 mr-2" />
                    PR Analysis Summary
                  </label>
                  <div className="bg-whatsapp-gray/50 rounded-lg p-4 border border-gray-600/20">
                    <div className="text-sm text-gray-300 prose prose-invert max-w-none">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: pullRequest.summary.replace(/\n/g, '<br>'),
                        }}
                      />
                    </div>
                  </div>
                </div>
              )} */}
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-[130] animate-pulse">
          {toastMessage}
        </div>
      )}
    </>
  );
};

export default PRAIPromptsModal;
