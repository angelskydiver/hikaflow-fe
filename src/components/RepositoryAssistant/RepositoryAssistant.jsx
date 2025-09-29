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
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router-dom';
import { RefreshTaskProgress } from '../../service/user';
import { useGamificationStore } from '../../store/gamification';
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

// Helper functions for streaming progress
const getProgressWidth = (step) => {
  const progressMap = {
    initializing: '10%',
    preparing: '20%',
    validating: '30%',
    enhancing: '40%',
    categorizing: '50%',
    processing: '70%',
    analyzing: '85%',
    finalizing: '95%',
    completed: '100%',
    error: '100%',
  };
  return progressMap[step] || '5%';
};

const getProgressPercentage = (step) => {
  const progressMap = {
    thinking: 5,
    initializing: 15,
    preparing: 25,
    validating: 35,
    enhancing: 45,
    categorizing: 55,
    processing: 75,
    analyzing: 85,
    finalizing: 95,
    completed: 100,
    error: 100,
  };
  return progressMap[step] || 5;
};

// Simple background process component
const ThinkingMessage = ({
  step,
  message,
  timestamp,
  isLatest,
  progress = null,
}) => {
  const isCompleted = !isLatest || step === 'completed';

  const getStepColor = (stepType, completed) => {
    if (completed) {
      return 'border-whatsapp-primaryGreen/40 bg-whatsapp-primaryGreen/8';
    }
    switch (stepType) {
      case 'thinking':
        return 'border-blue-400/40 bg-blue-400/8';
      case 'initializing':
        return 'border-yellow-400/40 bg-yellow-400/8';
      case 'finalizing':
        return 'border-green-400/40 bg-green-400/8';
      default:
        return 'border-whatsapp-primaryGreen/40 bg-whatsapp-primaryGreen/8';
    }
  };

  const getStepIcon = (stepType, completed) => {
    if (completed) {
      return (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 500 }}
          className="w-5 h-5 rounded-full bg-whatsapp-primaryGreen flex items-center justify-center"
        >
          <motion.svg
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.4, duration: 0.3 }}
            className="w-3 h-3 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </motion.svg>
        </motion.div>
      );
    }

    return (
      <div className="w-5 h-5 rounded-full bg-whatsapp-primaryGreen/30 flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-whatsapp-primaryGreen animate-pulse" />
      </div>
    );
  };

  const getStatusColor = (stepType, completed) => {
    if (completed) return 'text-whatsapp-primaryGreen';
    switch (stepType) {
      case 'thinking':
        return 'text-blue-400';
      case 'initializing':
        return 'text-yellow-400';
      case 'finalizing':
        return 'text-green-400';
      default:
        return 'text-whatsapp-primaryGreen';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className={`border rounded-lg p-3 transition-all duration-300 ${getStepColor(
        step,
        isCompleted
      )}`}
    >
      <div className="flex items-center gap-3">
        {getStepIcon(step, isCompleted)}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/90 font-medium">{message}</span>
            <span className="text-xs text-whatsapp-disabledGray">
              {new Date(timestamp).toLocaleTimeString()}
            </span>
          </div>

          <div className="flex items-center justify-between mt-1">
            <span
              className={`text-xs font-medium capitalize ${getStatusColor(
                step,
                isCompleted
              )}`}
            >
              {isCompleted ? 'Completed' : step.replace('_', ' ')}
            </span>
            {isCompleted && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-xs text-whatsapp-primaryGreen font-medium"
              >
                ✓ Done
              </motion.span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Collapsible thinking container
const CollapsibleThinking = ({
  isCollapsed,
  onToggle,
  children,
  title,
  questionText,
  analysisMode,
}) => {
  return (
    <div className="bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl border border-whatsapp-secondaryGreen/30 backdrop-blur-sm mb-4">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-whatsapp-gray/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-full bg-whatsapp-primaryGreen/20">
            <Bot className="h-4 w-4 text-whatsapp-primaryGreen" />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-medium text-whatsapp-primaryGreen">
              {title}
            </h4>
            <p className="text-xs text-white/70 truncate max-w-xs">
              {questionText}
            </p>
          </div>
          {analysisMode && (
            <span className="text-xs bg-whatsapp-primaryGreen/20 px-2 py-1 rounded-full text-whatsapp-primaryGreen">
              {analysisMode}
            </span>
          )}
        </div>
        <div
          className={`transform transition-transform duration-200 ${
            isCollapsed ? 'rotate-0' : 'rotate-180'
          }`}
        >
          <ChevronRight className="h-4 w-4 text-white/70" />
        </div>
      </button>

      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: '100%', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function ProjectQA() {
  const {
    askQuestion,
    askQuestionStream,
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
    setCurrentThread,
  } = useRepositoryStore();

  const { completeTask } = useGamificationStore();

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

  // Streaming progress state
  const [streamingProgress, setStreamingProgress] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState([]);

  // Individual collapse states for each question's analysis
  const [collapsedAnalysis, setCollapsedAnalysis] = useState({});

  // Track current processing question in drawer
  const [processingQuestion, setProcessingQuestion] = useState(null);
  const [processingSteps, setProcessingSteps] = useState([]);

  // Track current question being processed in main view
  const [currentQuestionData, setCurrentQuestionData] = useState(null);

  // State for collapsible thinking in main view
  const [isThinkingCollapsed, setIsThinkingCollapsed] = useState(false);

  // Ref for auto-scroll to new answers
  const drawerContentRef = useRef(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [threadsPerPage] = useState(6);

  // Filter state
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Get the repository ID from URL params
  const { id } = useParams();

  // Smooth scroll to latest content
  const scrollToLatest = () => {
    if (drawerContentRef.current) {
      const drawerContent = drawerContentRef.current;
      drawerContent.scrollTo({
        top: drawerContent.scrollHeight, // Scroll to bottom to show the latest question/answer
        behavior: 'smooth',
      });
    }
  };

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

    const currentQuestionText = question;
    setQuestion(''); // Reset input immediately when user submits

    // Store current question for thinking display
    const questionData = {
      text: currentQuestionText,
      timestamp: new Date().toISOString(),
      analysisMode: analysisMode,
    };
    setCurrentQuestionData(questionData);

    setIsLoading(true);
    setIsStreaming(true);
    setStreamingProgress(null);
    setThinkingSteps([]);
    setIsThinkingCollapsed(true); // Default collapsed for new questions

    // Clear previous thread data when asking new question
    setCurrentThread(null);
    setProcessingQuestion(null);
    setProcessingSteps([]);

    // Open drawer immediately when question is submitted
    setIsDrawerOpen(true);
    setCurrentPage(1);
    setFilterType('all');

    // Create a temporary question for immediate display
    const tempQuestionId = `temp_${Date.now()}`;
    const tempQuestion = {
      id: tempQuestionId,
      question: currentQuestionText,
      answer: { response: '' }, // Empty response initially
      createdAt: new Date().toISOString(),
      analysisMode: analysisMode,
      isProcessing: true,
      analysisSteps: [],
    };

    // Add temporary question to processing state
    setProcessingQuestion(tempQuestion);
    setProcessingSteps([]);

    try {
      // Handle progress updates from streaming
      const onProgress = (progressData) => {
        // setStreamingProgress(progressData);

        // Handle text chunk streaming with smaller chunks for smoother appearance
        if (progressData.step === 'text_chunk') {
          // Split large chunks into smaller pieces for smoother streaming
          const chunk = progressData.chunk || '';
          const accumulatedText = progressData.accumulatedText || '';

          // If chunk is too large, split it into smaller pieces
          if (chunk.length > 50) {
            const words = chunk.split(' ');
            const chunkSize = 10; // Process 10 words at a time
            for (let i = 0; i < words.length; i += chunkSize) {
              const smallChunk = words.slice(i, i + chunkSize).join(' ');
              setTimeout(() => {
                setProcessingQuestion((prev) =>
                  prev
                    ? {
                        ...prev,
                        answer: {
                          response:
                            (prev.answer.response || '') + smallChunk + ' ',
                        },
                      }
                    : null
                );
              }, i * 10); // Small delay between chunks
            }
          } else {
            // For smaller chunks, update immediately
            setProcessingQuestion((prev) =>
              prev
                ? {
                    ...prev,
                    answer: {
                      response: (prev.answer.response || '') + chunk,
                    },
                  }
                : null
            );
          }
          return;
        }

        // Add to thinking steps for all progress updates (thinking, progress, completion)
        if (
          progressData.thinking ||
          progressData.step === 'thinking' ||
          progressData.step === 'completed' ||
          progressData.step === 'finalizing'
        ) {
          setThinkingSteps((prev) => [
            ...prev,
            {
              ...progressData,
              id: Date.now() + Math.random(),
            },
          ]);

          // Update processing question with thinking steps
          setProcessingQuestion((prev) =>
            prev
              ? {
                  ...prev,
                  analysisSteps: [
                    ...(prev.analysisSteps || []),
                    {
                      ...progressData,
                      id: Date.now() + Math.random(),
                      completed: true,
                    },
                  ],
                }
              : null
          );
        }

        // Auto-complete thinking when stream completes for initial questions
        if (progressData.step === 'completed') {
          // Mark processing question as completed
          setProcessingQuestion((prev) =>
            prev
              ? {
                  ...prev,
                  isCompleted: true,
                  completedAt: new Date().toISOString(),
                }
              : null
          );

          // Clear streaming state immediately
          setIsStreaming(false);
          setStreamingProgress(null);
          // Auto-collapse thinking after completion
          setIsThinkingCollapsed(true);
        }
      };

      const analyzedContent = await askQuestionStream(
        id,
        {
          query: currentQuestionText,
          analysisMode: analysisMode,
        },
        onProgress
      );

      // Check if we have valid response and extract threadId from various possible locations
      let threadId = null;
      if (analyzedContent) {
        threadId =
          analyzedContent.threadId ||
          analyzedContent.data?.threadId ||
          analyzedContent.data?.thread?.id ||
          analyzedContent.thread?.id ||
          (analyzedContent.response && analyzedContent.response.threadId);
      }

      // Check if we have valid threadId
      if (threadId) {
        // Store analysis steps for this question in the thread data
        if (thinkingSteps.length > 0) {
          sessionStorage.setItem(
            `analysis_steps_${threadId}_latest`,
            JSON.stringify(thinkingSteps)
          );
        }

        // Fetch thread details and refresh threads list in parallel
        try {
          const [threadDetails] = await Promise.all([
            fetchThreadDetails(threadId),
            fetchRepositoryThreads(id),
          ]);

          console.log('Thread details fetched:', threadDetails);
          console.log('Drawer opened and data fetched successfully');

          // Clear processing question once thread is loaded
          setProcessingQuestion(null);

          // Ensure streaming state is cleared
          setIsStreaming(false);
          setStreamingProgress(null);

          // Refresh task progress when a new thread is created (first question)
          try {
            await RefreshTaskProgress();
            console.log(
              'Task progress updated after creating thread/asking question'
            );
          } catch (taskError) {
            console.error('Failed to update task progress:', taskError);
            // Don't fail the whole operation if task progress update fails
          }
        } catch (fetchError) {
          console.error('Error fetching thread details:', fetchError);
          // Even if fetch fails, keep drawer open
        }
      } else {
        console.error(
          'No valid thread ID received from stream:',
          analyzedContent
        );
        console.error(
          'Full analyzedContent structure:',
          JSON.stringify(analyzedContent, null, 2)
        );
      }

      // Mark the ask question task as completed
      completeTask('askQuestion');
    } catch (error) {
      console.error('Error asking question:', error);
      const errorStep = {
        step: 'error',
        message: 'An error occurred during analysis',
        timestamp: new Date().toISOString(),
        id: Date.now(),
      };
      setStreamingProgress(errorStep);
      setThinkingSteps((prev) => [...prev, errorStep]);
    } finally {
      // Clean up loading and thinking states, but don't close drawer
      setIsLoading(false);
      // Only clear streaming and thinking after a longer delay to ensure drawer has time to open
      setTimeout(() => {
        // Only clear if drawer opened successfully or if we're still in main view
        if (isDrawerOpen || !currentQuestionData) {
          setIsStreaming(false);
          setStreamingProgress(null);
          setThinkingSteps([]);
          setCurrentQuestionData(null);
        }
      }, 3000); // Give more time for drawer to open and load
    }
  };

  const handleFollowUpQuestion = async (e) => {
    e.preventDefault();
    if (!followUpQuestion.trim() || !currentThread) return;

    const currentQuestionText = followUpQuestion;
    const questionId = `temp_${Date.now()}`;
    setFollowUpQuestion(''); // Reset input immediately when user submits
    setTimeout(() => {
      scrollToLatest();
    }, 100);

    // Clear previous processing data
    setProcessingQuestion(null);
    setProcessingSteps([]);

    // Immediately create a temporary question block in the UI
    const tempQuestion = {
      id: questionId,
      question: currentQuestionText,
      answer: { response: '' }, // Empty response initially
      createdAt: new Date().toISOString(),
      analysisMode: analysisMode,
      isProcessing: true,
      analysisSteps: [],
    };

    // Add temporary question to current thread for immediate display
    setProcessingQuestion(tempQuestion);
    setProcessingSteps([]);
    setIsLoading(true);
    setIsStreaming(true);
    setStreamingProgress(null);

    try {
      // Handle progress updates from streaming
      const onProgress = (progressData) => {
        setStreamingProgress(progressData);

        // Handle text chunk streaming with smaller chunks for smoother appearance
        if (progressData.step === 'text_chunk') {
          // Split large chunks into smaller pieces for smoother streaming
          const chunk = progressData.chunk || '';
          const accumulatedText = progressData.accumulatedText || '';

          // If chunk is too large, split it into smaller pieces
          if (chunk.length > 50) {
            const words = chunk.split(' ');
            const chunkSize = 10; // Process 10 words at a time
            for (let i = 0; i < words.length; i += chunkSize) {
              const smallChunk = words.slice(i, i + chunkSize).join(' ');
              setTimeout(() => {
                setProcessingQuestion((prev) =>
                  prev
                    ? {
                        ...prev,
                        answer: {
                          response:
                            (prev.answer.response || '') + smallChunk + ' ',
                        },
                      }
                    : null
                );
              }, i * 10); // Small delay between chunks
            }
          } else {
            // For smaller chunks, update immediately
            setProcessingQuestion((prev) =>
              prev
                ? {
                    ...prev,
                    answer: {
                      response: (prev.answer.response || '') + chunk,
                    },
                  }
                : null
            );
          }

          // Auto-scroll to show new content
          setTimeout(() => {
            scrollToLatest();
          }, 100);

          return;
        }

        // Add completed thinking steps to processing question for all progress types
        if (
          progressData.thinking ||
          progressData.step === 'thinking' ||
          progressData.step === 'completed' ||
          progressData.step === 'finalizing'
        ) {
          const newStep = {
            ...progressData,
            id: Date.now() + Math.random(),
            completed: true,
          };

          setProcessingSteps((prev) => [...prev, newStep]);

          // Update the processing question with completed steps
          setProcessingQuestion((prev) =>
            prev
              ? {
                  ...prev,
                  analysisSteps: [...(prev.analysisSteps || []), newStep],
                }
              : null
          );
        }

        // Auto-complete when stream finishes and update response
        if (progressData.step === 'completed') {
          // Mark processing question as completed immediately
          setProcessingQuestion((prev) =>
            prev
              ? {
                  ...prev,
                  isCompleted: true,
                  completedAt: new Date().toISOString(),
                }
              : null
          );

          // Clear streaming state immediately
          setIsStreaming(false);
          setStreamingProgress(null);
        }
      };

      const analyzedContent = await askQuestionStream(
        id,
        {
          query: currentQuestionText,
          threadId: currentThread.id,
          analysisMode: analysisMode,
        },
        onProgress
      );

      // Update processing question with completed response immediately
      if (analyzedContent?.response) {
        setProcessingQuestion((prev) =>
          prev
            ? {
                ...prev,
                answer: { response: analyzedContent.response },
                isCompleted: true,
                completedAt: new Date().toISOString(),
              }
            : null
        );

        // Ensure streaming state is cleared
        setIsStreaming(false);
        setStreamingProgress(null);

        // Store analysis steps for the new question with the response
        if (currentThread.id && processingSteps.length > 0) {
          const finalSteps = [
            ...processingSteps,
            {
              step: 'completed',
              message: 'Analysis completed successfully',
              timestamp: new Date().toISOString(),
              id: Date.now() + Math.random(),
              completed: true,
            },
          ];

          sessionStorage.setItem(
            `analysis_steps_${currentThread.id}_latest`,
            JSON.stringify(finalSteps)
          );
        }

        // Immediately refresh thread details to show the completed question
        setTimeout(async () => {
          setProcessingQuestion(null);
          setProcessingSteps([]);
          await fetchThreadDetails(currentThread.id);
          // Auto-scroll to show the new answer
          setTimeout(() => {
            scrollToLatest();
          }, 300);
        }, 1000);
      } else {
        // If no response, refresh immediately
        setTimeout(async () => {
          setProcessingQuestion(null);
          setProcessingSteps([]);
          await fetchThreadDetails(currentThread.id);
          // Auto-scroll to show the refreshed content
          setTimeout(() => {
            scrollToLatest();
          }, 300);
        }, 1000);
      }
    } catch (error) {
      console.error('Error asking follow-up question:', error);
      const errorStep = {
        step: 'error',
        message: 'An error occurred during analysis',
        timestamp: new Date().toISOString(),
        id: Date.now(),
        completed: true,
      };

      setProcessingSteps((prev) => [...prev, errorStep]);
      setProcessingQuestion((prev) =>
        prev
          ? {
              ...prev,
              analysisSteps: [...(prev.analysisSteps || []), errorStep],
              answer: {
                response:
                  'An error occurred while processing your question. Please try again.',
              },
            }
          : null
      );
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingProgress(null);
    }
  };

  const openThread = async (thread) => {
    setIsLoading(true);
    try {
      await fetchThreadDetails(thread.id);
      setIsDrawerOpen(true);
      // Auto-scroll to top of thread when opened
      setTimeout(() => {
        scrollToLatest();
      }, 300);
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
    // Add keyframe animation for floating particles and thinking effects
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
      
      @keyframes thinking-pulse {
        0%, 100% { opacity: 0.4; transform: scale(0.95); }
        50% { opacity: 1; transform: scale(1.1); }
      }
      
      @keyframes fade-in {
        0% { opacity: 0; transform: translateY(10px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      
      .animate-fade-in {
        animation: fade-in 0.3s ease-out;
      }
      
      .thinking-pulse {
        animation: thinking-pulse 2s ease-in-out infinite;
      }
      
      .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
      
      .scrollbar-hide::-webkit-scrollbar {
        display: none;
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
                              className="w-full bg-transparent text-white rounded-lg py-2 px-2 transition-all duration-300 resize-none placeholder-white/50 outline-none"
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

                  {/* Simple Background Process Display */}
                  {isStreaming && currentQuestionData && (
                    <CollapsibleThinking
                      isCollapsed={isThinkingCollapsed}
                      onToggle={() =>
                        setIsThinkingCollapsed(!isThinkingCollapsed)
                      }
                      title="Background Processing"
                      questionText={currentQuestionData.text}
                      analysisMode={currentQuestionData.analysisMode}
                    >
                      <div className="p-4 border-t border-whatsapp-secondaryGreen/30 bg-whatsapp-gray/5">
                        {/* Main Progress Bar */}
                        {streamingProgress && (
                          <div className="mb-4 p-3 bg-whatsapp-gray/10 rounded-lg border border-whatsapp-secondaryGreen/20">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm text-whatsapp-primaryGreen font-medium">
                                Overall Progress
                              </span>
                              <span className="text-xs text-whatsapp-primaryGreen">
                                {getProgressPercentage(streamingProgress.step)}%
                              </span>
                            </div>
                            <div className="w-full bg-whatsapp-gray/30 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 h-2 rounded-full transition-all duration-1000 shadow-lg"
                                style={{
                                  width: getProgressWidth(
                                    streamingProgress.step
                                  ),
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Background Process Steps */}
                        <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-hide">
                          {thinkingSteps.map((step, index, array) => (
                            <ThinkingMessage
                              key={step.id}
                              step={step.step}
                              message={step.message}
                              timestamp={step.timestamp}
                              isLatest={index === array.length - 1}
                              progress={
                                streamingProgress && index === array.length - 1
                                  ? getProgressPercentage(
                                      streamingProgress.step
                                    )
                                  : null
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </CollapsibleThinking>
                  )}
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
            {isDrawerOpen && (currentThread || processingQuestion) && (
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
                        className={`p-2 rounded-full transition-colors group ${
                          isStreaming && !processingQuestion
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:bg-whatsapp-gray/20'
                        }`}
                        // disabled={isStreaming && !processingQuestion}
                        title={
                          isStreaming && !processingQuestion
                            ? 'Processing in progress...'
                            : 'Close'
                        }
                      >
                        <X
                          className={`h-5 w-5 text-white transition-transform duration-300 ${
                            isStreaming && !processingQuestion
                              ? ''
                              : 'group-hover:rotate-90'
                          }`}
                        />
                      </button>
                      <h3 className="font-medium truncate flex-1 mx-3 text-white">
                        {currentThread?.title ||
                          processingQuestion?.question ||
                          'Processing Question'}
                      </h3>
                      {isStreaming && (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-whatsapp-primaryGreen rounded-full animate-pulse"></div>
                          <span className="text-xs text-whatsapp-primaryGreen">
                            Processing
                          </span>
                        </div>
                      )}
                    </div>

                    <div
                      className="flex-1 overflow-auto scrollbar-hide"
                      ref={drawerContentRef}
                    >
                      <div className="flex flex-col-reverse p-6 space-y-reverse space-y-6">
                        {/* Processing Question Display */}
                        {processingQuestion && (
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gradient-to-r from-whatsapp-secondaryGreen/30 to-whatsapp-secondaryGreen/20 rounded-xl overflow-hidden border border-whatsapp-secondaryGreen/30 shadow-lg backdrop-blur-sm"
                          >
                            <div className="p-4">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-2 text-whatsapp-primaryGreen">
                                  <div className="p-1.5 rounded-full bg-whatsapp-primaryGreen/20">
                                    <Bot
                                      className={`h-4 w-4 ${
                                        processingQuestion.isCompleted
                                          ? ''
                                          : 'animate-pulse'
                                      }`}
                                    />
                                  </div>
                                  <span className="font-medium">
                                    {processingQuestion.isCompleted
                                      ? 'Question Completed'
                                      : 'Processing Question...'}
                                  </span>
                                  {processingQuestion.isCompleted && (
                                    <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                                      ✓ Done
                                    </span>
                                  )}
                                </div>
                                <span className="flex items-center text-xs text-whatsapp-disabledGray bg-whatsapp-gray/20 px-2 py-1 rounded-full">
                                  {new Date(
                                    processingQuestion.createdAt
                                  ).toLocaleTimeString()}
                                </span>
                              </div>

                              <div className="bg-whatsapp-gray/20 rounded-lg p-4 mb-4">
                                <p className="text-white">
                                  {processingQuestion.question}
                                </p>
                              </div>

                              {/* Real-time Thinking Display */}
                              {processingQuestion.analysisSteps &&
                                processingQuestion.analysisSteps.length > 0 && (
                                  <div className="mb-4">
                                    <CollapsibleThinking
                                      isCollapsed={
                                        processingQuestion.isCompleted
                                      }
                                      onToggle={() => {}}
                                      title={
                                        processingQuestion.isCompleted
                                          ? 'Completed Analysis Process'
                                          : 'Live Analysis Process'
                                      }
                                      questionText={processingQuestion.question}
                                      analysisMode={
                                        processingQuestion.analysisMode ||
                                        'standard'
                                      }
                                    >
                                      <div className="p-4 border-t border-whatsapp-secondaryGreen/30 bg-whatsapp-gray/5">
                                        <div className="space-y-3">
                                          <div className="flex items-center gap-2 mb-4">
                                            <Bot className="h-4 w-4 text-whatsapp-primaryGreen animate-pulse" />
                                            <h6 className="text-sm text-whatsapp-primaryGreen font-medium">
                                              {processingQuestion.isCompleted
                                                ? 'Analysis Completed'
                                                : 'Processing in real-time'}
                                            </h6>
                                            <span className="text-xs bg-whatsapp-primaryGreen/20 px-2 py-1 rounded-full text-whatsapp-primaryGreen">
                                              {
                                                processingQuestion.analysisSteps
                                                  .length
                                              }{' '}
                                              steps
                                            </span>
                                          </div>

                                          {/* Live Progress Bar for Processing Question */}
                                          {!processingQuestion.isCompleted &&
                                            streamingProgress && (
                                              <div className="mb-4 p-3 bg-whatsapp-gray/10 rounded-lg border border-whatsapp-secondaryGreen/20">
                                                <div className="flex items-center justify-between mb-2">
                                                  <span className="text-xs text-whatsapp-primaryGreen font-medium">
                                                    Processing Progress
                                                  </span>
                                                  <span className="text-xs text-whatsapp-primaryGreen">
                                                    {getProgressPercentage(
                                                      streamingProgress.step
                                                    )}
                                                    %
                                                  </span>
                                                </div>
                                                <div className="w-full bg-whatsapp-gray/30 rounded-full">
                                                  <div
                                                    className="bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 rounded-full transition-all duration-1000 shadow-lg"
                                                    style={{
                                                      width: getProgressWidth(
                                                        streamingProgress.step
                                                      ),
                                                    }}
                                                  />
                                                </div>
                                              </div>
                                            )}
                                          <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-hide">
                                            {processingQuestion.analysisSteps.map(
                                              (step, stepIndex, array) => (
                                                <ThinkingMessage
                                                  key={step.id}
                                                  step={step.step}
                                                  message={step.message}
                                                  timestamp={step.timestamp}
                                                  isLatest={
                                                    stepIndex ===
                                                      array.length - 1 &&
                                                    !processingQuestion.isCompleted
                                                  }
                                                  progress={
                                                    stepIndex ===
                                                      array.length - 1 &&
                                                    !processingQuestion.isCompleted &&
                                                    streamingProgress
                                                      ? getProgressPercentage(
                                                          streamingProgress.step
                                                        )
                                                      : null
                                                  }
                                                />
                                              )
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </CollapsibleThinking>
                                  </div>
                                )}

                              {/* Answer Block */}
                              <div className="prose prose-invert prose-headings:text-whatsapp-primaryGreen prose-a:text-whatsapp-primaryGreen max-w-none bg-whatsapp-gray/10 rounded-lg p-4">
                                {processingQuestion.answer.response ? (
                                  <div>
                                    <ReactMarkdown
                                      components={markdownComponents}
                                    >
                                      {sanitizeMarkdown(
                                        processingQuestion.answer.response
                                      )}
                                    </ReactMarkdown>
                                    {processingQuestion.isCompleted && (
                                      <div className="mt-4 pt-4 border-t border-whatsapp-gray/20 text-center">
                                        <span className="inline-flex items-center gap-2 text-xs text-whatsapp-primaryGreen bg-whatsapp-primaryGreen/20 px-3 py-1 rounded-full">
                                          <div className="w-2 h-2 bg-whatsapp-primaryGreen rounded-full"></div>
                                          Response completed • Analysis
                                          preserved in question history
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-center py-8">
                                    <div className="flex items-center gap-3 text-whatsapp-primaryGreen">
                                      <Loader className="h-5 w-5 animate-spin" />
                                      <span className="text-sm">
                                        {isStreaming
                                          ? streamingProgress?.step ===
                                            'completed'
                                            ? 'Finalizing response...'
                                            : streamingProgress?.message ||
                                              'Generating response...'
                                          : 'Generating response...'}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}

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

                              {/* Analysis Steps Between Question and Answer */}
                              {q.analysisSteps &&
                                q.analysisSteps.length > 0 && (
                                  <div className="mb-4 h-full">
                                    <CollapsibleThinking
                                      isCollapsed={
                                        collapsedAnalysis[q.id] !== false
                                      }
                                      onToggle={() =>
                                        setCollapsedAnalysis((prev) => ({
                                          ...prev,
                                          [q.id]:
                                            prev[q.id] === false ? true : false,
                                        }))
                                      }
                                      title="Analysis Process"
                                      questionText={q.question}
                                      analysisMode={
                                        q.analysisMode || 'standard'
                                      }
                                    >
                                      <div className="p-4 border-t border-whatsapp-secondaryGreen/30 bg-whatsapp-gray/5">
                                        <div className="space-y-3">
                                          <div className="flex items-center gap-2 mb-4">
                                            <Bot className="h-4 w-4 text-whatsapp-primaryGreen" />
                                            <h6 className="text-sm text-whatsapp-primaryGreen font-medium">
                                              How I analyzed this question:
                                            </h6>
                                            <span className="text-xs bg-whatsapp-primaryGreen/20 px-2 py-1 rounded-full text-whatsapp-primaryGreen">
                                              {q.analysisSteps.length} steps
                                            </span>
                                          </div>
                                          <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide">
                                            {q.analysisSteps.map(
                                              (step, stepIndex) => (
                                                <ThinkingMessage
                                                  key={stepIndex}
                                                  step={step.step}
                                                  message={step.message}
                                                  timestamp={step.timestamp}
                                                  isLatest={false}
                                                  progress={null}
                                                />
                                              )
                                            )}
                                          </div>
                                          <div className="text-xs text-whatsapp-disabledGray text-center pt-2 border-t border-whatsapp-gray/20">
                                            Analysis completed • Total
                                            processing time: ~
                                            {Math.ceil(
                                              q.analysisSteps.length * 0.5
                                            )}
                                            s
                                          </div>
                                        </div>
                                      </div>
                                    </CollapsibleThinking>
                                  </div>
                                )}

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
                                  2
                                ),
                                4
                              )}
                              className="w-full bg-transparent text-white rounded-lg py-2 px-2 transition-all duration-300 resize-none placeholder-white/50 outline-none"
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

          {/* Floating button to reopen sidebar when closed */}
          {!isDrawerOpen && (currentThread || processingQuestion) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => setIsDrawerOpen(true)}
              className="fixed bottom-6 right-6 z-30 p-4 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group"
            >
              <MessageSquare className="h-6 w-6 group-hover:rotate-12 transition-transform duration-300" />
            </motion.button>
          )}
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
