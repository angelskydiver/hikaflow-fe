'use client';

// import { useDocumentationStore } from '@/store/documentation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Database,
  FileCode,
  FileText,
  Loader,
  MessageSquare,
  Search,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { useDocumentationStore } from './../../store/documentation';

// Custom hook for managing pro tips visibility
const useProTips = () => {
  const [visibleTips, setVisibleTips] = useState(() => {
    const saved = localStorage.getItem('proTipsState');
    return saved
      ? JSON.parse(saved)
      : {
          threadFocus: true,
          promptWriting: true,
        };
  });

  const hideTip = (tipId) => {
    setVisibleTips((prev) => {
      const newState = { ...prev, [tipId]: false };
      localStorage.setItem('proTipsState', JSON.stringify(newState));
      return newState;
    });
  };

  const showTip = (tipId) => {
    setVisibleTips((prev) => {
      const newState = { ...prev, [tipId]: true };
      localStorage.setItem('proTipsState', JSON.stringify(newState));
      return newState;
    });
  };

  return { visibleTips, hideTip, showTip };
};

// Add this loading skeleton component after the imports
function AssistantLoadingSkeleton() {
  return (
    <div className="flex h-screen items-center justify-center bg-whatsapp-gray text-white p-6 animate-pulse">
      <div className="max-w-3xl w-full bg-whatsapp-secondaryGreen rounded-lg shadow-xl p-8 border border-whatsapp-secondaryGreen/70">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <div className="h-10 w-10 bg-whatsapp-primaryGreen/30 rounded-full"></div>
          <div className="h-9 w-72 bg-whatsapp-primaryGreen/20 rounded-lg"></div>
        </div>

        {/* Question input */}
        <div className="mb-12">
          <div className="h-14 w-full bg-whatsapp-inputField rounded-lg mb-5"></div>
          <div className="h-12 w-48 bg-whatsapp-primaryGreen/40 rounded-lg ml-auto"></div>
        </div>

        {/* Questions section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="h-8 w-56 bg-whatsapp-primaryGreen/20 rounded-lg"></div>
            <div className="h-10 w-72 bg-whatsapp-inputField rounded-lg"></div>
          </div>

          {/* Question cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-40 bg-whatsapp-secondaryGreen/80 border border-whatsapp-secondaryGreen rounded-lg p-5"
              >
                <div className="h-7 w-3/4 bg-whatsapp-primaryGreen/30 rounded-lg mb-4"></div>
                <div className="h-4 w-full bg-whatsapp-gray/30 rounded-md mb-3"></div>
                <div className="h-4 w-5/6 bg-whatsapp-gray/30 rounded-md mb-5"></div>
                <div className="flex justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 bg-whatsapp-gray/30 rounded-full"></div>
                    <div className="h-4 w-24 bg-whatsapp-gray/30 rounded-md"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 bg-whatsapp-gray/30 rounded-full"></div>
                    <div className="h-4 w-16 bg-whatsapp-gray/30 rounded-md"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-3 mt-10">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`h-9 w-9 rounded-lg ${
                i === 1 ? 'bg-whatsapp-primaryGreen/40' : 'bg-whatsapp-gray/30'
              }`}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Add this helper function to format markdown tables
const formatMarkdownTable = (content) => {
  if (!content.includes('|')) return content;

  const lines = content.split('\n');
  const formattedLines = lines.map((line) => {
    if (!line.includes('|')) return line;

    // Split the line into cells and trim each cell
    const cells = line.split('|').map((cell) => cell.trim());

    // Remove empty cells from start and end
    if (!cells[0]) cells.shift();
    if (!cells[cells.length - 1] === '') cells.pop();

    // Handle separator line (contains only dashes and pipes)
    if (cells.every((cell) => /^-+$/.test(cell))) {
      cells.forEach((_, i) => {
        cells[i] = '---'; // Standardize separator
      });
    }

    // Reconstruct the line with proper spacing
    return '| ' + cells.join(' | ') + ' |';
  });

  // Ensure there's proper spacing between table sections
  return formattedLines.join('\n');
};

// Update the sanitizeMarkdown function
const sanitizeMarkdown = (content) => {
  if (!content) return 'No content available';
  if (typeof content === 'string') {
    return formatMarkdownTable(content);
  }
  return formatMarkdownTable(JSON.stringify(content));
};

// Update the table components
const MarkdownTable = ({ children }) => (
  <div className="overflow-x-auto my-6 rounded-lg border border-whatsapp-secondaryGreen/30">
    <table className="min-w-full divide-y divide-whatsapp-secondaryGreen/30 bg-whatsapp-gray/20">
      {children}
    </table>
  </div>
);

const MarkdownTableHead = ({ children }) => (
  <thead className="bg-whatsapp-secondaryGreen/30">{children}</thead>
);

const MarkdownTableBody = ({ children }) => (
  <tbody className="divide-y divide-whatsapp-secondaryGreen/30 bg-whatsapp-gray/10">
    {children}
  </tbody>
);

const MarkdownTableRow = ({ children }) => (
  <tr className="transition-colors hover:bg-whatsapp-gray/30">{children}</tr>
);

const MarkdownTableCell = ({ children }) => (
  <td className="px-6 py-4 text-sm text-white/90 border-r border-whatsapp-secondaryGreen/30 last:border-r-0">
    <div className="break-words">{children}</div>
  </td>
);

const MarkdownTableHeader = ({ children }) => (
  <th className="px-6 py-4 text-left text-xs font-medium text-whatsapp-primaryGreen uppercase tracking-wider border-r border-whatsapp-secondaryGreen/30 last:border-r-0">
    <div className="break-words">{children}</div>
  </th>
);

// Custom components for ReactMarkdown
const markdownComponents = {
  table: MarkdownTable,
  thead: MarkdownTableHead,
  tbody: MarkdownTableBody,
  tr: MarkdownTableRow,
  td: MarkdownTableCell,
  th: MarkdownTableHeader,
};

// Add these helper functions at the top with other functions
const getPlaceholderForMode = (mode) => {
  const placeholders = {
    standard:
      "Ask about implementation details, specific functions, or basic code flows...\nE.g., 'How is user authentication implemented?' or 'Where is the login function defined?'",
    senior:
      "Ask for expert-level insights, performance analysis, or best practices...\nE.g., 'What are the potential performance bottlenecks?' or 'How can we improve error handling?'",
    code_review:
      "Request detailed code analysis, standards compliance, or potential issues...\nE.g., 'Review these changes for bugs' or 'Check if this follows best practices'",
    architecture:
      "Explore system design, patterns, and component relationships...\nE.g., 'Explain the overall architecture' or 'How do components interact?'",
    release_analysis:
      "Analyze code changes, commit history, and release impacts...\nE.g., 'What are the main changes in recent commits?' or 'How has the codebase evolved?'",
  };
  return placeholders[mode] || placeholders.standard;
};

const getFollowUpPlaceholderForMode = (mode) => {
  const placeholders = {
    standard: 'Ask a follow-up about implementation details...',
    senior: 'Ask for deeper technical insights or improvements...',
    code_review: 'Request more specific code review feedback...',
    architecture: 'Explore more architectural aspects...',
    release_analysis: 'Inquire about specific changes or impacts...',
  };
  return placeholders[mode] || placeholders.standard;
};

function ProjectQA() {
  const {
    askQuestion,
    answer,
    savedQuestions,
    fetchSavedQuestion,
    savedAssistedQuestion,
  } = useDocumentationStore();

  const {
    repositoryStats,
    threads,
    currentThread,
    fetchRepositoryThreads,
    fetchThreadDetails,
    toggleStarQuestion,
  } = useRepositoryStore();

  // State for the question input
  const [question, setQuestion] = useState('');
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [expandedFiles, setExpandedFiles] = useState(new Set());
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [analysisMode, setAnalysisMode] = useState('standard');
  const { visibleTips, hideTip, showTip } = useProTips();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [threadsPerPage] = useState(6);

  // Filter state
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Get the repository ID from URL params
  const { id } = useParams();

  // Analysis mode options
  const analysisOptions = [
    {
      value: 'standard',
      label: 'Standard Analysis',
      icon: MessageSquare,
      color: '#00A884', // whatsapp green
    },
    {
      value: 'senior',
      label: 'Senior Dev Review',
      icon: Star,
      color: '#F59E0B', // amber
    },
    {
      value: 'code_review',
      label: 'Code Review',
      icon: Code,
      color: '#3B82F6', // blue
    },
    {
      value: 'architecture',
      label: 'Architecture Analysis',
      icon: Database,
      color: '#8B5CF6', // purple
    },
    {
      value: 'release_analysis',
      label: 'Release Analysis (Beta)',
      icon: Zap,
      color: '#EC4899', // pink
    },
  ];

  // Add this new state for the hovered icon
  const [hoveredIcon, setHoveredIcon] = useState(null);

  // Fetch threads on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsPageLoading(true);
      try {
        await fetchRepositoryThreads(id);
      } catch (error) {
        console.error('Error fetching threads:', error);
      }
      setTimeout(() => setIsPageLoading(false), 500);
    };

    loadData();
  }, [id, fetchRepositoryThreads]);

  // Filter threads based on current filter and search
  const filteredThreads = (() => {
    let result = threads || [];

    // Apply star filter
    if (filterType === 'starred') {
      result = result.filter((t) => t.isStarred);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.lastQuestion?.toLowerCase().includes(query)
      );
    }

    return result;
  })();

  // Get current threads for pagination
  const indexOfLastThread = currentPage * threadsPerPage;
  const indexOfFirstThread = indexOfLastThread - threadsPerPage;
  const currentThreads = filteredThreads.slice(
    indexOfFirstThread,
    indexOfLastThread
  );
  const totalPages = Math.ceil(filteredThreads.length / threadsPerPage);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);

    try {
      console.log(question, analysisMode);
      const analyzedContent = await askQuestion(id, {
        query: question,
        analysisMode: analysisMode,
      });

      await fetchThreadDetails(analyzedContent.threadId);
      setIsDrawerOpen(true);
      setQuestion('');
      setCurrentPage(1);
      setFilterType('all');
      await fetchRepositoryThreads(id);
    } catch (error) {
      console.error('Error asking question:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUpQuestion = async (e) => {
    e.preventDefault();
    if (!followUpQuestion.trim() || !currentThread) return;

    setIsLoading(true);

    try {
      const analyzedContent = await askQuestion(id, {
        query: followUpQuestion,
        threadId: currentThread.id,
        analysisMode: analysisMode,
      });

      await fetchThreadDetails(currentThread.id);
      setFollowUpQuestion('');
    } catch (error) {
      console.error('Error asking follow-up question:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openThread = async (thread) => {
    setIsLoading(true);
    try {
      await fetchThreadDetails(thread.id);
      setIsDrawerOpen(true);
    } catch (error) {
      console.error('Error fetching thread:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFiles = (questionId) => {
    setExpandedFiles((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleStarQuestion = async (e, questionId, isStarred) => {
    e.stopPropagation();
    try {
      await savedAssistedQuestion(questionId, !isStarred);
      await toggleStarQuestion(questionId);
    } catch (error) {
      console.error('Error toggling star:', error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  useEffect(() => {
    // Add keyframe animation for floating particles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes floatParticle {
        0%, 100% { transform: translateY(0) translateX(0); opacity: 0; }
        50% { transform: translateY(-10px) translateX(5px); opacity: 0.8; }
      }
      
      @keyframes pulse-glow {
        0%, 100% { opacity: 0.6; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.05); }
      }
      
      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Add this handler function near other handlers
  const handleKeyDown = (e, submitFn) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitFn(e);
    }
  };

  return (
    <>
      {repositoryStats.repositoryScanStatus === 'COMPLETED' ? (
        <div className="flex h-[calc(100vh-3vh)] text-white bg-gradient-to-b from-whatsapp-gray to-whatsapp-gray/95">
          <div className="flex-1 flex flex-col">
            <header className="h-16 flex items-center justify-between px-6 bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-secondaryGreen/90 shadow-lg backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen backdrop-blur-sm">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold text-white">
                    Project Assistant
                  </h1>
                  <span className="text-xs bg-whatsapp-primaryGreen/20 px-3 py-1 rounded-full text-whatsapp-primaryGreen font-medium backdrop-blur-sm">
                    AI Powered
                  </span>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-auto p-6 scrollbar-hide mb-10">
              <div className="max-w-5xl mx-auto space-y-10">
                <div>
                  <h2 className="text-2xl font-bold mb-8 text-white flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white shadow-lg">
                      <Bot className="h-6 w-6" />
                    </div>
                    <span className="bg-gradient-to-r from-white to-white/90 text-transparent bg-clip-text">
                      Start a New Thread
                    </span>
                  </h2>

                  {/* Pro Tips Section with enhanced styling */}
                  <div className="space-y-4 mb-8">
                    {visibleTips.threadFocus && (
                      <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl p-4 border border-whatsapp-secondaryGreen/30 relative group hover:border-whatsapp-primaryGreen/50 transition-all duration-300 backdrop-blur-sm">
                        <div className="absolute top-2 right-2 flex items-center gap-2">
                          <button
                            onClick={() => hideTip('threadFocus')}
                            className="p-1.5 rounded-full hover:bg-whatsapp-gray/30 transition-colors opacity-0 group-hover:opacity-100"
                            title="Hide this tip"
                          >
                            <X className="h-4 w-4 text-white/70 hover:text-white" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-whatsapp-primaryGreen mb-2">
                          <Sparkles className="h-5 w-5" />
                          <span className="font-medium">
                            Pro Tip: Thread Focus
                          </span>
                        </div>
                        <p className="text-white/80 leading-relaxed">
                          For better assistance, keep each thread focused on a
                          specific topic or feature. This helps maintain context
                          and provides more accurate responses.
                        </p>
                      </div>
                    )}

                    {visibleTips.promptWriting && (
                      <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl p-4 border border-whatsapp-secondaryGreen/30 relative group hover:border-whatsapp-primaryGreen/50 transition-all duration-300 backdrop-blur-sm">
                        <div className="absolute top-2 right-2 flex items-center gap-2">
                          <button
                            onClick={() => hideTip('promptWriting')}
                            className="p-1.5 rounded-full hover:bg-whatsapp-gray/30 transition-colors opacity-0 group-hover:opacity-100"
                            title="Hide this tip"
                          >
                            <X className="h-4 w-4 text-white/70 hover:text-white" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-whatsapp-primaryGreen mb-2">
                          <Sparkles className="h-5 w-5" />
                          <span className="font-medium">
                            Pro Tip: Writing Effective Prompts
                          </span>
                        </div>
                        <p className="text-white/80 leading-relaxed">
                          Be specific and detailed in your questions. Include
                          relevant context like file names, functions, or
                          features you're working with for more precise
                          assistance.
                        </p>
                      </div>
                    )}

                    {!visibleTips.threadFocus && !visibleTips.promptWriting && (
                      <div className="flex justify-end">
                        <button
                          onClick={() => {
                            showTip('threadFocus');
                            showTip('promptWriting');
                          }}
                          className="text-whatsapp-primaryGreen hover:text-white transition-colors flex items-center gap-2 text-sm bg-whatsapp-secondaryGreen/30 px-4 py-2 rounded-lg hover:bg-whatsapp-secondaryGreen/40"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>Show Pro Tips</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Question form with enhanced styling */}
                  <form onSubmit={handleQuestionSubmit} className="mb-10">
                    <div className="space-y-6">
                      <div className="w-full relative group">
                        <div className="rounded-xl bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 p-4 backdrop-blur-sm border border-whatsapp-secondaryGreen/30 shadow-lg transition-all duration-300 hover:border-whatsapp-primaryGreen/30">
                          <div className="relative">
                            <textarea
                              value={question}
                              onChange={(e) => setQuestion(e.target.value)}
                              onKeyDown={(e) =>
                                handleKeyDown(e, handleQuestionSubmit)
                              }
                              placeholder={getPlaceholderForMode(analysisMode)}
                              rows={Math.min(
                                Math.max(question.split('\n').length, 3),
                                5
                              )}
                              className="w-full bg-whatsapp-gray/10 text-white rounded-lg py-2 transition-all duration-300 resize-none placeholder-white/50 focus:ring-0 focus:outline-none border border-none focus:border-none"
                            />
                          </div>

                          <div className="flex items-center justify-end mt-1">
                            <div className="flex items-center gap-1 bg-whatsapp-gray/10 rounded-lg p-1 border border-whatsapp-secondaryGreen/20">
                              {analysisOptions.map((option) => {
                                const Icon = option.icon;
                                const isSelected =
                                  analysisMode === option.value;
                                const isHovered = hoveredIcon === option.value;

                                return (
                                  <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                      setAnalysisMode(option.value)
                                    }
                                    onMouseEnter={() =>
                                      setHoveredIcon(option.value)
                                    }
                                    onMouseLeave={() => setHoveredIcon(null)}
                                    className="relative p-2 rounded-lg transition-all duration-300 hover:bg-whatsapp-gray/20"
                                  >
                                    <Icon
                                      className={`h-4 w-4 transition-all duration-300 ${
                                        isSelected ? 'scale-110' : ''
                                      }`}
                                      color={
                                        isSelected
                                          ? option.color
                                          : 'rgba(255,255,255,0.5)'
                                      }
                                      strokeWidth={isSelected ? 2.5 : 2}
                                    />
                                    {isHovered && (
                                      <div className="absolute bottom-full right-0 mb-2 min-w-max bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-secondaryGreen/90 px-3 py-1.5 rounded-lg text-xs font-medium text-white shadow-xl animate-fade-in">
                                        {option.label}
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="w-full flex justify-end">
                        <button
                          type="submit"
                          disabled={isLoading || !question.trim()}
                          className="mt-5 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white font-medium py-3.5 px-8 rounded-xl flex items-center gap-3 transition-all duration-300 hover:shadow-lg hover:shadow-whatsapp-primaryGreen/20 hover:translate-y-[-1px] disabled:opacity-50 disabled:hover:shadow-none disabled:hover:translate-y-0 disabled:cursor-not-allowed group"
                        >
                          <span className="relative z-10 text-base group-hover:text-white/90">
                            {isLoading ? 'Processing...' : 'Start Thread'}
                          </span>
                          <Zap className="h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                        </button>
                      </div>
                    </div>
                  </form>
                </div>

                {/* Threads section with enhanced styling */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen backdrop-blur-sm">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <span className="bg-gradient-to-r from-white to-white/90 text-transparent bg-clip-text">
                        {filterType === 'starred'
                          ? 'Starred Threads'
                          : 'All Threads'}
                      </span>
                    </h3>

                    <div className="relative">
                      <div className="relative">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                          }}
                          placeholder="Search threads..."
                          className="w-72 bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen/30 rounded-lg py-2 px-4 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-transparent"
                        />
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60" />
                      </div>
                    </div>
                  </div>

                  {currentThreads.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                        {currentThreads.map((thread) => (
                          <div
                            key={thread.id}
                            onClick={() => openThread(thread)}
                            className="relative group flex flex-col h-full bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl p-5 cursor-pointer transition-all duration-300 border border-whatsapp-secondaryGreen/30 hover:border-whatsapp-primaryGreen/50 hover:translate-y-[-2px] hover:shadow-lg backdrop-blur-sm"
                          >
                            <div className="relative flex justify-between items-start mb-3">
                              <h4 className="font-medium text-whatsapp-primaryGreen line-clamp-1 group-hover:text-white transition-colors duration-300">
                                {thread.title}
                              </h4>
                            </div>
                            <p className="text-sm text-white/80 line-clamp-2 mb-3 flex-grow">
                              {thread.lastQuestion || 'No questions yet'}
                            </p>
                            <div className="flex items-center gap-1.5 text-xs text-whatsapp-disabledGray group-hover:text-white/70 transition-colors duration-300">
                              <div className="p-1 rounded-full bg-whatsapp-gray/20 group-hover:bg-whatsapp-primaryGreen/20 transition-colors duration-300">
                                <Clock className="h-3 w-3" />
                              </div>
                              <span>
                                {formatDate(
                                  thread.lastQuestionDate || thread.createdAt
                                )}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Pagination with enhanced styling */}
                      {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-8">
                          <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              currentPage === 1
                                ? 'text-whatsapp-disabledGray cursor-not-allowed'
                                : 'text-white hover:bg-whatsapp-secondaryGreen/30 hover:shadow-md'
                            }`}
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>

                          {Array.from(
                            { length: totalPages },
                            (_, i) => i + 1
                          ).map((number) => (
                            <button
                              key={number}
                              onClick={() => paginate(number)}
                              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${
                                currentPage === number
                                  ? 'bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white shadow-lg'
                                  : 'text-white hover:bg-whatsapp-secondaryGreen/30'
                              }`}
                            >
                              {number}
                            </button>
                          ))}

                          <button
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              currentPage === totalPages
                                ? 'text-whatsapp-disabledGray cursor-not-allowed'
                                : 'text-white hover:bg-whatsapp-secondaryGreen/30 hover:shadow-md'
                            }`}
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-16 bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl border border-whatsapp-secondaryGreen/30 backdrop-blur-sm">
                      <div className="p-4 rounded-full bg-whatsapp-gray/20 w-20 h-20 mx-auto mb-5 flex items-center justify-center">
                        <MessageSquare className="h-10 w-10 text-whatsapp-primaryGreen/70" />
                      </div>
                      <p className="text-xl font-medium mb-3 text-white">
                        No threads found
                      </p>
                      <p className="text-sm text-whatsapp-disabledGray max-w-md mx-auto px-6">
                        {filterType === 'starred'
                          ? "You haven't starred any threads yet. Star threads to find them quickly later."
                          : searchQuery
                          ? `No results found for "${searchQuery}". Try a different search term.`
                          : 'Start your first thread to get help with your codebase!'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Drawer with enhanced styling */}
          <AnimatePresence>
            {isDrawerOpen && currentThread && (
              <>
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="fixed top-0 right-0 w-[40vw] h-full bg-gradient-to-b from-whatsapp-gray to-whatsapp-gray/95 border-l border-whatsapp-secondaryGreen/30 z-20 shadow-xl"
                >
                  <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-whatsapp-secondaryGreen/30 bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-secondaryGreen/90 backdrop-blur-lg">
                      <button
                        onClick={() => setIsDrawerOpen(false)}
                        className="p-2 rounded-full hover:bg-whatsapp-gray/20 transition-colors group"
                      >
                        <X className="h-5 w-5 text-white group-hover:rotate-90 transition-transform duration-300" />
                      </button>
                      <h3 className="font-medium truncate flex-1 mx-3 text-white">
                        {currentThread?.title || 'Thread'}
                      </h3>
                    </div>

                    <div className="flex-1 overflow-auto">
                      <div className="flex flex-col-reverse p-6 space-y-reverse space-y-6">
                        {currentThread?.questions?.map((q, index) => (
                          <motion.div
                            key={q.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl overflow-hidden border border-whatsapp-secondaryGreen/30 shadow-lg backdrop-blur-sm"
                          >
                            <div className="p-4">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-2 text-whatsapp-primaryGreen">
                                  <div className="p-1.5 rounded-full bg-whatsapp-primaryGreen/20">
                                    <Bot className="h-4 w-4" />
                                  </div>
                                  <span className="font-medium">
                                    Question{' '}
                                    {(currentThread?.questions?.length || 0) -
                                      index}
                                  </span>
                                </div>
                                <span className="flex items-center text-xs text-whatsapp-disabledGray bg-whatsapp-gray/20 px-2 py-1 rounded-full">
                                  {formatDate(q.createdAt)}
                                  <button
                                    onClick={(e) =>
                                      handleStarQuestion(e, q.id, q.isStarred)
                                    }
                                    className="p-1.5 rounded-full hover:bg-whatsapp-gray/20 transition-colors ml-1"
                                  >
                                    <Star
                                      className={`h-4 w-4 ${
                                        q.isStarred
                                          ? 'text-yellow-300 fill-yellow-300'
                                          : 'text-whatsapp-disabledGray hover:text-white'
                                      }`}
                                    />
                                  </button>
                                </span>
                              </div>
                              <div className="bg-whatsapp-gray/20 rounded-lg p-4 mb-4">
                                <p className="text-white">{q.question}</p>
                              </div>
                              <div className="prose prose-invert prose-headings:text-whatsapp-primaryGreen prose-a:text-whatsapp-primaryGreen max-w-none bg-whatsapp-gray/10 rounded-lg p-4">
                                <ReactMarkdown components={markdownComponents}>
                                  {sanitizeMarkdown(q.answer.response)}
                                </ReactMarkdown>
                              </div>

                              {q.relatedFiles && q.relatedFiles.length > 0 && (
                                <div className="mt-4 bg-whatsapp-gray/10 rounded-lg p-4">
                                  <button
                                    onClick={() => toggleFiles(q.id)}
                                    className="flex items-center gap-2 text-whatsapp-primaryGreen hover:text-white transition-colors"
                                  >
                                    <FileCode className="h-4 w-4" />
                                    <span className="text-sm">
                                      {expandedFiles.has(q.id)
                                        ? 'Hide'
                                        : 'Show'}{' '}
                                      Related Files ({q.relatedFiles.length})
                                    </span>
                                  </button>

                                  <AnimatePresence>
                                    {expandedFiles.has(q.id) && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="mt-3 space-y-2"
                                      >
                                        {q.relatedFiles.map(
                                          (file, fileIndex) => (
                                            <div
                                              key={fileIndex}
                                              className="bg-whatsapp-gray/30 rounded-lg p-3 border border-whatsapp-secondaryGreen/30"
                                            >
                                              <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                  <FileText className="h-4 w-4 text-whatsapp-primaryGreen" />
                                                  <span className="text-sm text-white">
                                                    {file.name ||
                                                      'Unnamed file'}
                                                  </span>
                                                </div>
                                              </div>
                                              <pre className="text-sm font-mono text-white/80 overflow-x-auto p-2 bg-whatsapp-gray/20 rounded">
                                                <code>
                                                  {file.content ||
                                                    'No content available'}
                                                </code>
                                              </pre>
                                            </div>
                                          )
                                        )}
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Follow-up section with enhanced styling */}
                    <div className="p-4 border-t border-whatsapp-secondaryGreen/30 bg-gradient-to-r from-whatsapp-secondaryGreen/50 to-whatsapp-secondaryGreen/30 backdrop-blur-lg">
                      <form
                        onSubmit={handleFollowUpQuestion}
                        className="space-y-3"
                      >
                        <div className="rounded-xl bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 p-4 backdrop-blur-sm border border-whatsapp-secondaryGreen/30">
                          <div className="relative">
                            <textarea
                              value={followUpQuestion}
                              onChange={(e) =>
                                setFollowUpQuestion(e.target.value)
                              }
                              onKeyDown={(e) =>
                                handleKeyDown(e, handleFollowUpQuestion)
                              }
                              placeholder={getFollowUpPlaceholderForMode(
                                analysisMode
                              )}
                              rows={Math.min(
                                Math.max(
                                  followUpQuestion.split('\n').length,
                                  3
                                ),
                                6
                              )}
                              className="w-full bg-whatsapp-gray/10 text-white rounded-lg py-3 px-6 transition-all duration-300 resize-none placeholder-white/50 focus:ring-0 focus:outline-none border border-whatsapp-secondaryGreen/20 focus:border-none"
                            />
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-1 bg-whatsapp-gray/10 rounded-lg p-1 border border-whatsapp-secondaryGreen/20">
                              {analysisOptions.map((option) => {
                                const Icon = option.icon;
                                const isSelected =
                                  analysisMode === option.value;
                                const isHovered = hoveredIcon === option.value;

                                return (
                                  <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                      setAnalysisMode(option.value)
                                    }
                                    onMouseEnter={() =>
                                      setHoveredIcon(option.value)
                                    }
                                    onMouseLeave={() => setHoveredIcon(null)}
                                    className="relative p-1.5 rounded-lg transition-all duration-300 hover:bg-whatsapp-gray/20"
                                  >
                                    <Icon
                                      className={`h-3.5 w-3.5 transition-all duration-300 ${
                                        isSelected ? 'scale-110' : ''
                                      }`}
                                      color={
                                        isSelected
                                          ? option.color
                                          : 'rgba(255,255,255,0.5)'
                                      }
                                      strokeWidth={isSelected ? 2.5 : 2}
                                    />
                                    {isHovered && (
                                      <div className="absolute bottom-full right-0 mb-2 min-w-max bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-secondaryGreen/90 px-3 py-1.5 rounded-lg text-xs font-medium text-white shadow-xl animate-fade-in">
                                        {option.label}
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            <button
                              type="submit"
                              disabled={isLoading || !followUpQuestion.trim()}
                              className="bg-whatsapp-primaryGreen text-white px-4 py-1.5 rounded-lg flex items-center gap-2 transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:hover:shadow-none disabled:cursor-not-allowed group text-sm"
                            >
                              {isLoading ? (
                                <Loader className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <span>Send</span>
                                  <Zap className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="md:hidden fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-10"
                  onClick={() => setIsDrawerOpen(false)}
                />
              </>
            )}
          </AnimatePresence>
        </div>
      ) : repositoryStats.repositoryScanStatus ? (
        <div className="flex h-screen items-center justify-center bg-gradient-to-b from-whatsapp-gray to-whatsapp-gray/95 text-white p-6">
          <div className="max-w-md w-full bg-whatsapp-secondaryGreen rounded-lg shadow-xl p-10 text-center border border-whatsapp-secondaryGreen/50">
            <div className="relative mb-8">
              {/* Scanning animation */}
              <div className="relative w-28 h-36 mx-auto border border-whatsapp-primaryGreen rounded-lg bg-whatsapp-gray/70 overflow-hidden">
                {/* Document lines */}
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="h-2 rounded-sm mx-3 my-2.5"
                    style={{
                      width: `${70 + Math.random() * 20}%`,
                      opacity: 0.7,
                      background:
                        'linear-gradient(to right, rgba(0,168,132,0.3), rgba(0,168,132,0.1))',
                    }}
                  ></div>
                ))}

                {/* Scanning line */}
                <div
                  className="absolute left-0 right-0 h-1.5 bg-whatsapp-primaryGreen"
                  style={{
                    animation: 'scanMove 2.5s ease-in-out infinite',
                    boxShadow: '0 0 10px #00A884',
                  }}
                ></div>
              </div>

              {/* Orbiting elements */}
              <div className="absolute inset-0 flex items-center justify-center">
                {[Code, Database, FileCode].map((Icon, i) => (
                  <div
                    key={i}
                    className="absolute w-10 h-10 flex items-center justify-center bg-whatsapp-secondaryGreen rounded-full border border-whatsapp-primaryGreen/50"
                    style={{
                      animation: `orbit ${3 + i * 0.5}s linear infinite`,
                      animationDelay: `${i * 0.3}s`,
                    }}
                  >
                    <Icon className="h-5 w-5 text-whatsapp-primaryGreen" />
                  </div>
                ))}
              </div>
            </div>

            <h2 className="text-2xl font-bold mb-4 text-white">
              Repository Scan in Progress
            </h2>

            <p className="text-lg mb-6 text-white/90">
              Please wait while we analyze your codebase. This process may take
              a few minutes.
            </p>

            <div className="flex items-center justify-center space-x-3 py-3 px-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/50 mb-5">
              <Loader className="h-5 w-5 text-whatsapp-primaryGreen animate-spin" />
              <span className="text-whatsapp-primaryGreen font-medium">
                Scanning repository...
              </span>
            </div>

            <p className="mt-4 text-sm text-white/70">
              We're analyzing your code structure, dependencies, and patterns to
              provide intelligent answers about your codebase.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex h-screen items-center justify-center bg-gradient-to-b from-whatsapp-gray to-whatsapp-gray/95 text-white p-6">
          <div className="max-w-md w-full bg-whatsapp-secondaryGreen rounded-lg shadow-xl p-10 text-center border border-whatsapp-secondaryGreen/50">
            <div className="relative mb-8">
              <div className="w-20 h-20 mx-auto rounded-full bg-whatsapp-primaryGreen flex items-center justify-center">
                <FileCode className="h-10 w-10 text-white" />
              </div>
            </div>

            <h2 className="text-2xl font-bold mb-4 text-white">
              Repository Not Scanned
            </h2>

            <p className="text-lg mb-6 text-white/90">
              Your repository needs to be scanned before you can use the AI
              assistant to ask questions about your code.
            </p>

            <div className="bg-whatsapp-gray/30 p-5 rounded-lg text-sm text-white/80 mb-6 border border-whatsapp-secondaryGreen/50">
              <p>
                The scanning process analyzes your code structure, dependencies,
                and patterns to provide intelligent answers about your codebase.
              </p>
            </div>

            <div className="inline-flex items-center justify-center gap-2 py-3 px-6 bg-whatsapp-primaryGreen rounded-lg text-white font-medium transition-all duration-300 hover:bg-opacity-90 cursor-pointer">
              <Zap className="h-5 w-5" />
              <span>Scan your repository to get started</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProjectQA;
