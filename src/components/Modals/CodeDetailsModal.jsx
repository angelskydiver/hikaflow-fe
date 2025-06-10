import { AlertCircle, ArrowRight, Check, Copy, X } from 'lucide-react';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { useModalStore } from '../../store/modal';

// Add custom scrollbar styles to the head
const scrollbarStyles = `
  .scrollbar::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  .scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  .scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.15);
    border-radius: 4px;
    border: 2px solid rgba(255, 255, 255, 0.05);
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

export const CodeDetailsModal = () => {
  const showCodeDetailsModal = useModalStore(
    (state) => state.showCodeDetailsModal
  );
  const handleCodeDetailsModal = useModalStore(
    (state) => state.handleCodeDetailsModal
  );
  const selectedComment = useModalStore((state) => state.selectedComment);
  const [copySuccess, setCopySuccess] = React.useState(false);

  React.useEffect(() => {
    // Add scrollbar styles when component mounts
    const style = document.createElement('style');
    style.textContent = scrollbarStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  if (!showCodeDetailsModal || !selectedComment) return null;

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
      let lines = fallbackContent.split('\n');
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
        return 'bg-blue-500/10 text-blue-400';
      case 'SECURITY_FIX':
        return 'bg-red-500/10 text-red-400';
      case 'CODE_REPLACEMENT':
        return 'bg-purple-500/10 text-purple-400';
      case 'SUGGESTION':
        return 'bg-green-500/10 text-green-400';
      default:
        return 'bg-gray-500/10 text-gray-400';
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
      const lines = fallbackContent.split('\n').filter((line) => line.trim());
      const startLine = fallbackLine || 1;
      const endLine = startLine + lines.length - 1;
      if (startLine === endLine) return `Line ${startLine}`;
      return `Lines ${startLine}-${endLine}`;
    }

    return '';
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(improvedLines.join('\n'));
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const renderCodeWithLineNumbers = (
    lines,
    startLine,
    isImproved = false,
    otherLines = []
  ) => {
    if (!lines || lines.length === 0) return null;

    return (
      <div className="w-full">
        {lines.map((line, index) => {
          const lineNumber = startLine + index;
          const isDifferent = isImproved
            ? line !== (otherLines[index] || '')
            : line !== (otherLines[index] || '');
          const diffClass = isDifferent
            ? isImproved
              ? 'diff-line-added'
              : 'diff-line-removed'
            : '';

          return (
            <div key={index} className={`flex ${diffClass}`}>
              <div className="flex-none w-[4rem] text-gray-500 select-none pr-4 text-right border-r border-gray-700/50">
                {lineNumber}
              </div>
              <div className="flex-1 min-w-0 pl-4">
                <pre className="text-gray-300 whitespace-pre inline-block min-w-full">
                  {line || '\u00A0'}
                </pre>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderCodeBlock = (
    title,
    lines,
    startLine,
    isImproved = false,
    otherLines = [],
    lineRange = '',
    showCopy = false
  ) => {
    if (!lines || lines.length === 0) return null;

    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-medium text-white">{title}</h3>
          <div className="flex items-center gap-3">
            {lineRange && (
              <span className="text-sm text-gray-400">{lineRange}</span>
            )}
            {showCopy && (
              <button
                onClick={handleCopyCode}
                className="p-1.5 rounded-md bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/30 transition-colors"
                title="Copy improved code"
              >
                {copySuccess ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>
        <div className="flex-1 bg-whatsapp-inputField rounded-lg overflow-hidden">
          <div className="overflow-auto scrollbar h-full max-h-[400px]">
            <div className="p-4">
              {renderCodeWithLineNumbers(
                lines,
                startLine,
                isImproved,
                otherLines
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Determine which sections to show based on available data
  const hasAffectedCode =
    affectedLines.length > 0 && selectedComment.affectedCodeBlock.startLine;
  const hasImprovedCode =
    improvedLines.length > 0 && selectedComment.improvedCodeBlock.startLine;
  const hasOnlyContent =
    !hasAffectedCode && !hasImprovedCode && selectedComment.content;
  const showSideBySide =
    selectedComment.affectedCodeBlock.startLine &&
    selectedComment.improvedCodeBlock.startLine;

  const processMarkdownContent = (content) => {
    if (!content || typeof content !== 'string') return '';

    // Replace escaped newlines with actual newlines
    let processed = content
      .replace(/\\n\\n/g, '\n\n') // Double newlines for paragraphs
      .replace(/\\n/g, '\n') // Single newlines
      .replace(/\\t/g, '\t') // Tabs
      .replace(/\\\\/g, '\\'); // Escaped backslashes

    return processed;
  };

  console.log(
    JSON.stringify(selectedComment.affectedCodeBlock),
    JSON.stringify(selectedComment.improvedCodeBlock),
    showSideBySide
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-whatsapp-gray rounded-lg shadow-xl w-[90%] max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-700 flex justify-between items-center flex-shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-semibold text-white">
                {selectedComment.issue}
              </h2>
              {selectedComment.enhancementType && (
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getEnhancementTypeColor(
                    selectedComment.enhancementType
                  )}`}
                >
                  {selectedComment.enhancementType?.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400 flex items-center gap-2">
              <span>{selectedComment.file}</span>
              <span className="text-gray-500">•</span>
              <span>
                {getLineRange(
                  selectedComment.affectedCodeBlock,
                  selectedComment.content,
                  selectedComment.line
                )}
              </span>
            </p>
          </div>
          <button
            onClick={() => handleCodeDetailsModal(false)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar">
          {/* Code blocks section */}
          {(hasAffectedCode || hasImprovedCode || hasOnlyContent) && (
            <div className="p-6">
              {showSideBySide ? (
                // Show side-by-side comparison when both codes are available
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {renderCodeBlock(
                    'Current Code',
                    affectedLines,
                    affectedStartLine,
                    false,
                    improvedLines,
                    getLineRange(selectedComment.affectedCodeBlock)
                  )}

                  {renderCodeBlock(
                    'Improved Code',
                    improvedLines,
                    improvedStartLine,
                    true,
                    affectedLines,
                    getLineRange(selectedComment.improvedCodeBlock),
                    true
                  )}
                </div>
              ) : (
                // Show single code block with full width
                <div className="max-w-full">
                  {hasAffectedCode &&
                    renderCodeBlock(
                      'Current Code',
                      affectedLines,
                      affectedStartLine,
                      false,
                      [],
                      getLineRange(selectedComment.affectedCodeBlock),
                      true
                    )}

                  {hasImprovedCode &&
                    !hasAffectedCode &&
                    renderCodeBlock(
                      'Improved Code',
                      improvedLines,
                      improvedStartLine,
                      true,
                      [],
                      getLineRange(selectedComment.improvedCodeBlock),
                      true
                    )}

                  {hasOnlyContent &&
                    renderCodeBlock(
                      'Code Content',
                      affectedLines,
                      affectedStartLine,
                      false,
                      [],
                      getLineRange(
                        selectedComment.affectedCodeBlock,
                        selectedComment.content,
                        selectedComment.line
                      ),
                      true
                    )}
                </div>
              )}
            </div>
          )}

          {/* Analysis and explanation section */}
          <div className="px-6 pb-6">
            {(selectedComment.reason || selectedComment.explanation) && (
              <div className="prose prose-invert max-w-none">
                {selectedComment.reason && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-whatsapp-primaryGreen" />
                      Analysis
                    </h3>
                    <div className="bg-whatsapp-inputField rounded-lg p-4 overflow-auto scrollbar">
                      <ReactMarkdown className="text-gray-300">
                        {processMarkdownContent(selectedComment.reason)}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}

                {selectedComment.explanation && (
                  <div>
                    <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                      <ArrowRight className="h-5 w-5 text-whatsapp-primaryGreen" />
                      Enhancement Explanation
                    </h3>
                    <div className="bg-whatsapp-inputField rounded-lg p-4 overflow-auto scrollbar">
                      <ReactMarkdown className="text-gray-300">
                        {processMarkdownContent(selectedComment.explanation)}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
