import {
  AlertCircle,
  Check,
  Code,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Info,
  Lightbulb,
  Loader,
  Settings,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { DisableAnalysisRule } from '../../service/feedback';
import { useCommentStore } from '../../store/comment';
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
  .diff-line-added {
    position: relative;
  }
  .diff-line-added::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: rgb(34, 197, 94);
  }
  .diff-line-removed {
    position: relative;
  }
  .diff-line-removed::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: rgb(239, 68, 68);
  }
`;

export const EnhancedIssueDetailsModal = () => {
  const showCodeDetailsModal = useModalStore(
    (state) => state.showCodeDetailsModal
  );
  const handleCodeDetailsModal = useModalStore(
    (state) => state.handleCodeDetailsModal
  );
  const selectedComment = useModalStore((state) => state.selectedComment);

  const { ignoreComment, unignoreComment, reformatCommentAnalysis, loading } =
    useCommentStore();

  const [copySuccess, setCopySuccess] = useState(false);
  const [ignoreReason, setIgnoreReason] = useState('');
  const [showIgnoreModal, setShowIgnoreModal] = useState(false);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [showIgnoreTooltip, setShowIgnoreTooltip] = useState(false);
  const [showDisableTooltip, setShowDisableTooltip] = useState(false);
  const [hasAutoFormatted, setHasAutoFormatted] = useState(false);
  const [isAutoFormatting, setIsAutoFormatting] = useState(false);
  const lastProcessedCommentId = useRef(null);

  const handleFormatAnalysis = useCallback(async () => {
    try {
      // Call the reformat method from the store
      const updatedComment = await reformatCommentAnalysis(selectedComment.id);

      // Update the modal store with the updated comment
      useModalStore.getState().setSelectedComment(updatedComment);

      // Show success message
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to format analysis:', error);
    }
  }, [selectedComment?.id, reformatCommentAnalysis]);

  useEffect(() => {
    // Add scrollbar styles when component mounts
    const style = document.createElement('style');
    style.textContent = scrollbarStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Reset formatting state when modal closes
  useEffect(() => {
    if (!showCodeDetailsModal) {
      setHasAutoFormatted(false);
      setIsAutoFormatting(false);
      lastProcessedCommentId.current = null;
    }
  }, [showCodeDetailsModal]);

  // Auto-format check when modal opens
  useEffect(() => {
    const autoFormatIfNeeded = async () => {
      if (
        showCodeDetailsModal &&
        selectedComment &&
        selectedComment.id !== lastProcessedCommentId.current &&
        !isAutoFormatting
      ) {
        const needsFormatting = checkIfNeedsFormatting(selectedComment.reason);
        if (needsFormatting) {
          setIsAutoFormatting(true);
          try {
            await handleFormatAnalysis();
            lastProcessedCommentId.current = selectedComment.id;
            setHasAutoFormatted(true);
          } catch (error) {
            console.error('Auto-format failed:', error);
            setHasAutoFormatted(true); // Prevent retry
          } finally {
            setIsAutoFormatting(false);
          }
        } else {
          // If no formatting needed, still mark as processed
          lastProcessedCommentId.current = selectedComment.id;
          setHasAutoFormatted(true);
        }
      }
    };

    autoFormatIfNeeded();
  }, [
    showCodeDetailsModal,
    selectedComment,
    isAutoFormatting,
    handleFormatAnalysis,
  ]);

  const checkIfNeedsFormatting = (reason) => {
    if (!reason) return false;

    // Check if content has proper markdown structure
    const hasProperStructure =
      reason.includes('**Problem:**') &&
      reason.includes('**Solution:**') &&
      reason.includes('**Impact:**');

    // If it doesn't have proper structure, it needs formatting
    if (!hasProperStructure) {
      return true;
    }

    // Check for escaped newlines (\\n) - this indicates malformed content
    const hasEscapedNewlines = reason.includes('\\n');

    // Check for escaped quotes and malformed code blocks
    const hasEscapedQuotes = reason.includes('">//') || reason.includes('\\"');
    const hasMalformedCode = reason.includes('">//');

    // Only format if there are escaped characters or malformed content
    return hasEscapedNewlines || hasEscapedQuotes || hasMalformedCode;
  };

  if (!showCodeDetailsModal || !selectedComment) return null;

  // Function to clean and format malformed code content
  const cleanMalformedCode = (content) => {
    if (!content) return content;

    // Handle escaped quotes and malformed code blocks
    let cleaned = content
      // Fix escaped quotes in code blocks
      .replace(/">\/\//g, '//')
      .replace(/\\"/g, '"')
      // Convert raw newlines to actual newlines
      .replace(/\\n/g, '\n')
      // Fix malformed code blocks
      .replace(/([^`])\n([^`\n])/g, '$1\n$2')
      // Clean up multiple consecutive newlines
      .replace(/\n{3,}/g, '\n\n')
      // Fix indentation issues
      .replace(/\n(\s*)\n(\s*)/g, '\n$2');

    return cleaned;
  };

  const formatCodeBlock = (
    codeBlock,
    fallbackContent = '',
    fallbackLine = 1
  ) => {
    // Check if codeBlock has proper structure with codeLines
    if (
      codeBlock &&
      codeBlock.codeLines &&
      Array.isArray(codeBlock.codeLines) &&
      codeBlock.codeLines.length > 0
    ) {
      let lines = codeBlock.codeLines;
      let startLine = codeBlock.startLine || 1;

      // Filter out empty lines at the start and end
      while (lines.length > 0 && !lines[0].trim()) lines.shift();
      while (lines.length > 0 && !lines[lines.length - 1].trim()) lines.pop();

      return { lines, startLine };
    }

    // Fallback to content if codeBlock is empty or invalid
    if (fallbackContent && typeof fallbackContent === 'string') {
      // Clean malformed content first
      const cleanedContent = cleanMalformedCode(fallbackContent);
      let lines = cleanedContent.split('\n');
      let startLine = fallbackLine || 1;

      // Filter out empty lines at the start and end
      while (lines.length > 0 && !lines[0].trim()) lines.shift();
      while (lines.length > 0 && !lines[lines.length - 1].trim()) lines.pop();

      return { lines, startLine };
    }

    // Return empty if nothing available
    return { lines: [], startLine: 1 };
  };

  const getEnhancementTypeColor = (type) => {
    switch (type) {
      case 'REFACTOR':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'SECURITY_FIX':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'CODE_REPLACEMENT':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'SUGGESTION':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'medium':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'low':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const { lines: affectedLines, startLine: affectedStartLine } =
    formatCodeBlock(
      selectedComment.affectedCodeBlock,
      selectedComment.content,
      selectedComment.line
    );
  const { lines: improvedLines, startLine: improvedStartLine } =
    formatCodeBlock(
      selectedComment.improvedCodeBlock,
      selectedComment.content,
      selectedComment.line
    );

  // Check if original and suggested code are identical
  const areCodesIdentical = () => {
    if (affectedLines.length === 0 || improvedLines.length === 0) return false;

    const originalCode = affectedLines.join('\n').trim();
    const suggestedCode = improvedLines.join('\n').trim();

    return originalCode === suggestedCode;
  };

  const getLineRange = (codeBlock, fallbackContent = '', fallbackLine = 1) => {
    // Check if codeBlock has proper structure
    if (codeBlock && codeBlock.startLine && codeBlock.endLine) {
      const startLine = codeBlock.startLine;
      const endLine = codeBlock.endLine;
      if (startLine === endLine) return `Line ${startLine}`;
      return `Lines ${startLine}-${endLine}`;
    }

    // Fallback to content-based calculation
    if (fallbackContent && typeof fallbackContent === 'string') {
      const lines = fallbackContent.split('\n');
      const startLine = fallbackLine || 1;
      const endLine = startLine + lines.length - 1;
      if (startLine === endLine) return `Line ${startLine}`;
      return `Lines ${startLine}-${endLine}`;
    }

    return 'Unknown line range';
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Enhanced prompt generation with problem/solution extraction
  const generateEnhancedPrompt = () => {
    const filePath = selectedComment.file;
    const lineNumber = selectedComment.line;
    const issue = selectedComment.issue;
    const reason = selectedComment.reason;

    // Extract problem and solution from markdown reason
    const problemMatch = reason.match(/\*\*Problem:\*\*\s*(.+?)(?=\n|$)/s);
    const solutionMatch = reason.match(/\*\*Solution:\*\*\s*(.+?)(?=\n|$)/s);
    const impactMatch = reason.match(/\*\*Impact:\*\*\s*(.+?)(?=\n|$)/s);

    const problem = problemMatch ? problemMatch[1].trim() : issue;
    const solution = solutionMatch
      ? solutionMatch[1].trim()
      : 'Please provide a fix';
    const impact = impactMatch ? impactMatch[1].trim() : '';

    let prompt = `## Code Issue Fix Request

**File:** \`${filePath}\`
**Line:** ${lineNumber}
**Issue Type:** ${issue}

### Problem
${problem}

${impact ? `### Impact\n${impact}\n` : ''}### Current Code
\`\`\`
${selectedComment.content}
\`\`\`

### Expected Solution
${solution}

### Request
Please provide a fix that addresses this issue while maintaining code quality and following best practices. Include:
1. The corrected code
2. Brief explanation of the changes
3. Any additional considerations`;

    return prompt;
  };

  const handleIgnoreIssue = async () => {
    try {
      await ignoreComment(
        selectedComment.id,
        ignoreReason || 'User ignored this issue'
      );
      setShowIgnoreModal(false);
      setIgnoreReason('');
    } catch (error) {
      console.error('Failed to ignore issue:', error);
    }
  };

  const handleUnignoreIssue = async () => {
    try {
      await unignoreComment(selectedComment.id);
    } catch (error) {
      console.error('Failed to unignore issue:', error);
    }
  };

  const handleDisableFlag = async () => {
    try {
      await DisableAnalysisRule({
        repositoryId: selectedComment.repositoryId,
        issue: selectedComment.issue,
      });
      setShowDisableModal(false);
      // Optionally close the modal after disabling
      // handleCodeDetailsModal(false);
    } catch (error) {
      console.error('Failed to disable flag:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden border border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50 bg-gradient-to-r from-whatsapp-gray to-whatsapp-secondaryGreen/10">
          <div className="flex items-center space-x-4">
            <div className="bg-whatsapp-primaryGreen/20 p-3 rounded-xl">
              <AlertCircle className="h-7 w-7 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {selectedComment.issue}
              </h2>
              <div className="flex items-center space-x-4 mt-1">
                <p className="text-sm text-gray-400 flex items-center">
                  <FileText className="h-4 w-4 mr-1" />
                  {selectedComment.file}
                </p>
                <p className="text-sm text-gray-400 flex items-center">
                  <Code className="h-4 w-4 mr-1" />
                  Line {selectedComment.line}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* Action Buttons */}
            {selectedComment.isIgnored ? (
              <button
                onClick={handleUnignoreIssue}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600/20 text-green-400 rounded-xl hover:bg-green-600/30 transition-all duration-200 disabled:opacity-50 border border-green-500/20"
              >
                {loading ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                <span>Unignore</span>
              </button>
            ) : (
              <>
                {/* Ignore Button with Tooltip */}
                <div className="relative">
                  <button
                    onClick={() => setShowIgnoreModal(true)}
                    disabled={loading}
                    className="flex items-center space-x-2 px-4 py-2 bg-orange-600/20 text-orange-400 rounded-xl hover:bg-orange-600/30 transition-all duration-200 disabled:opacity-50 border border-orange-500/20"
                    onMouseEnter={() => setShowIgnoreTooltip(true)}
                    onMouseLeave={() => setShowIgnoreTooltip(false)}
                  >
                    <EyeOff className="h-4 w-4" />
                    <span>Ignore</span>
                    <Info className="h-3 w-3" />
                  </button>
                  {showIgnoreTooltip && (
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-800 text-white text-sm rounded-lg shadow-lg border border-gray-600 z-10">
                      <div className="font-medium text-orange-400 mb-1">
                        Ignore Issue
                      </div>
                      <div className="text-gray-300">
                        This will hide this specific issue and use your reason
                        to improve our AI analysis. The issue will still be
                        analyzed but with updated parameters.
                      </div>
                      {/* <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div> */}
                    </div>
                  )}
                </div>

                {/* Disable Flag Button with Tooltip */}
                <div className="relative">
                  <button
                    onClick={() => setShowDisableModal(true)}
                    disabled={loading}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600/20 text-red-400 rounded-xl hover:bg-red-600/30 transition-all duration-200 disabled:opacity-50 border border-red-500/20"
                    onMouseEnter={() => setShowDisableTooltip(true)}
                    onMouseLeave={() => setShowDisableTooltip(false)}
                  >
                    <Settings className="h-4 w-4" />
                    <span>Disable Flag</span>
                    <Info className="h-3 w-3" />
                  </button>
                  {showDisableTooltip && (
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-800 text-white text-sm rounded-lg shadow-lg border border-gray-600 z-10">
                      <div className="font-medium text-red-400 mb-1">
                        Disable Analysis Rule
                      </div>
                      <div className="text-gray-300">
                        This will completely disable this analysis rule in
                        repository settings. No similar issues will be detected
                        in future PRs.
                      </div>
                      {/* <div className="absolute bottom-full left-1/2 transform translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div> */}
                    </div>
                  )}
                </div>
              </>
            )}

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
              onClick={() => handleCodeDetailsModal(false)}
              className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700/50"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto scrollbar max-h-[calc(95vh-120px)]">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column - Issue Info */}
            <div className="xl:col-span-1 space-y-4">
              {/* Issue Details Card */}
              <div className="bg-whatsapp-secondaryGreen/50 rounded-xl p-5 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                  Issue Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      Category
                    </label>
                    <p className="text-white font-medium mt-1">
                      {selectedComment.issueCategory}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      Severity
                    </label>
                    <span
                      className={`inline-block ml-2 px-3 py-1 rounded-lg text-sm font-medium border ${getSeverityColor(
                        selectedComment.severity
                      )}`}
                    >
                      {selectedComment.severity}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 font-medium">
                      Status
                    </label>
                    <p className="text-white font-medium mt-1">
                      {selectedComment.status}
                    </p>
                  </div>
                  {selectedComment.enhancementType && (
                    <div>
                      <label className="text-sm text-gray-400 font-medium">
                        Enhancement Type
                      </label>
                      <span
                        className={`inline-block ml-2 px-3 py-1 rounded-lg text-sm font-medium border ${getEnhancementTypeColor(
                          selectedComment.enhancementType
                        )}`}
                      >
                        {selectedComment.enhancementType.replace('_', ' ')}
                      </span>
                    </div>
                  )}
                  {selectedComment.tags && selectedComment.tags.length > 0 && (
                    <div>
                      <label className="text-sm text-gray-400 font-medium">
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedComment.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-600/30 text-gray-300 rounded-md text-xs font-medium"
                          >
                            {tag.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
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
                      Ignore Issue:
                    </span>
                    <p className="mt-1">
                      This will hide this specific issue and use your reason to
                      improve our AI analysis. The issue will still be analyzed
                      but with updated parameters based on your feedback.
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-red-400">
                      Disable Flag:
                    </span>
                    <p className="mt-1">
                      This will completely disable this analysis rule in
                      repository settings. No similar issues will be detected in
                      future PRs.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Code Content */}
            <div className="xl:col-span-2 space-y-6">
              {/* Reason Card */}
              <div className="bg-whatsapp-secondaryGreen/50 rounded-xl p-5 border border-gray-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                    Analysis Details
                  </h3>
                </div>
                <div className="text-gray-300 prose prose-invert max-w-none">
                  {isAutoFormatting ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader className="h-6 w-6 animate-spin text-whatsapp-primaryGreen mr-3" />
                      <span className="text-whatsapp-primaryGreen">
                        Loading analysis...
                      </span>
                    </div>
                  ) : (
                    <ReactMarkdown>{selectedComment.reason}</ReactMarkdown>
                  )}
                </div>
              </div>

              {/* Code Diff Comparison */}
              {(affectedLines.length > 0 || improvedLines.length > 0) && (
                <div className="bg-whatsapp-secondaryGreen/50 rounded-xl p-5 border border-gray-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                      <Code className="h-5 w-5 mr-2 text-whatsapp-primaryGreen" />
                      {areCodesIdentical()
                        ? 'Code Analysis'
                        : 'Code Comparison'}
                    </h3>
                    <div className="flex space-x-2">
                      {affectedLines.length > 0 && (
                        <button
                          onClick={() =>
                            copyToClipboard(affectedLines.join('\n'))
                          }
                          className="flex items-center space-x-1 px-2 py-1 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors text-sm"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy Code</span>
                        </button>
                      )}
                      {improvedLines.length > 0 && !areCodesIdentical() && (
                        <button
                          onClick={() =>
                            copyToClipboard(improvedLines.join('\n'))
                          }
                          className="flex items-center space-x-1 px-2 py-1 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors text-sm"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy Fixed</span>
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Side-by-side diff view or single code view */}
                  <div
                    className={
                      areCodesIdentical()
                        ? 'grid grid-cols-1'
                        : 'grid grid-cols-1 lg:grid-cols-2 gap-4'
                    }
                  >
                    {/* Original Code */}
                    {affectedLines.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 scrollbar">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span className="text-sm font-medium text-red-400">
                            {areCodesIdentical() ? 'Code' : 'Original Code'}
                          </span>
                          <span className="text-xs text-gray-500">
                            (
                            {getLineRange(
                              selectedComment.affectedCodeBlock,
                              selectedComment.content,
                              selectedComment.line
                            )}
                            )
                          </span>
                        </div>
                        <div className="bg-whatsapp-gray/50 rounded-lg p-3 overflow-x-auto border border-red-500/20 scrollbar">
                          <pre className="text-sm text-gray-300">
                            {affectedLines.map((line, index) => (
                              <div key={index} className="flex justify-start">
                                <span className="text-gray-500 w-6 text-left mr-3 select-none text-xs">
                                  {affectedStartLine + index}
                                </span>
                                <span className="text-red-300 text-left bg-red-500/10 px-1 rounded">
                                  {cleanMalformedCode(line)}
                                </span>
                              </div>
                            ))}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Improved Code - only show if different from original */}
                    {improvedLines.length > 0 && !areCodesIdentical() && (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium text-green-400">
                            Suggested Fix
                          </span>
                          <span className="text-xs text-gray-500">
                            (
                            {getLineRange(
                              selectedComment.improvedCodeBlock,
                              selectedComment.content,
                              selectedComment.line
                            )}
                            )
                          </span>
                        </div>
                        <div className="bg-whatsapp-gray/50 rounded-lg p-3 overflow-x-auto border border-green-500/20  scrollbar">
                          <pre className="text-sm text-gray-300">
                            {improvedLines.map((line, index) => (
                              <div key={index} className="flex justify-start">
                                <span className="text-gray-500 w-6 text-left mr-3 select-none text-xs">
                                  {improvedStartLine + index}
                                </span>
                                <span className="text-green-300 text-left bg-green-500/10 rounded">
                                  {cleanMalformedCode(line)}
                                </span>
                              </div>
                            ))}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Explanation
                  {selectedComment.improvedCodeBlock?.explanation && (
                    <div className="mt-4 p-4 bg-whatsapp-primaryGreen/10 rounded-lg border border-whatsapp-primaryGreen/20">
                      <h4 className="text-sm font-medium text-whatsapp-primaryGreen mb-2 flex items-center">
                        <Lightbulb className="h-4 w-4 mr-1" />
                        Explanation
                      </h4>
                      <p className="text-sm text-gray-300">
                        {selectedComment.improvedCodeBlock.explanation}
                      </p>
                    </div>
                  )} */}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ignore Modal */}
      {showIgnoreModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
          <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <EyeOff className="h-5 w-5 mr-2 text-orange-400" />
              Ignore This Issue
            </h3>
            <p className="text-gray-300 mb-4">
              This will hide this specific issue and use your reason to improve
              our AI analysis. The issue will still be analyzed but with updated
              parameters based on your feedback.
            </p>
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2 font-medium">
                Reason (optional)
              </label>
              <textarea
                value={ignoreReason}
                onChange={(e) => setIgnoreReason(e.target.value)}
                placeholder="Why are you ignoring this issue?"
                className="w-full h-20 px-3 py-2 bg-whatsapp-secondaryGreen border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-whatsapp-primaryGreen resize-none"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleIgnoreIssue}
                disabled={loading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 font-medium"
              >
                {loading ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
                <span>Ignore Issue</span>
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

      {/* Disable Flag Modal */}
      {showDisableModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
          <div className="bg-whatsapp-gray rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Settings className="h-5 w-5 mr-2 text-red-400" />
              Disable Analysis Rule
            </h3>
            <p className="text-gray-300 mb-4">
              This will completely disable the "{selectedComment.issue}"
              analysis rule in repository settings. No similar issues will be
              detected in future PRs.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleDisableFlag}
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
    </div>
  );
};
