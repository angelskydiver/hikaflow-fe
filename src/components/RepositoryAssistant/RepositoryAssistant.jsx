'use client';

// import { useDocumentationStore } from '@/store/documentation';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Database,
  FileCode,
  FileText,
  Loader,
  Search,
  Sparkles,
  Star,
  StarOff,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import { useDocumentationStore } from './../../store/documentation';

// Add this loading skeleton component after the imports
function AssistantLoadingSkeleton() {
  return (
    <div className="flex h-screen items-center justify-center bg-whatsapp-gray text-white p-6 animate-pulse">
      <div className="max-w-3xl w-full bg-whatsapp-secondaryGreen rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-8 w-8 bg-whatsapp-primaryGreen/30 rounded-full"></div>
          <div className="h-8 w-64 bg-whatsapp-primaryGreen/30 rounded-lg"></div>
        </div>

        {/* Question input */}
        <div className="mb-10">
          <div className="h-12 w-full bg-whatsapp-gray/50 rounded-lg mb-4"></div>
          <div className="h-10 w-40 bg-whatsapp-primaryGreen/30 rounded-md ml-auto"></div>
        </div>

        {/* Questions section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="h-7 w-48 bg-whatsapp-primaryGreen/30 rounded-md"></div>
            <div className="h-8 w-64 bg-whatsapp-gray/50 rounded-md"></div>
          </div>

          {/* Question cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-36 bg-whatsapp-secondaryGreen/70 border border-gray-700 rounded-lg p-4"
              >
                <div className="h-6 w-3/4 bg-whatsapp-primaryGreen/30 rounded mb-3"></div>
                <div className="h-4 w-full bg-whatsapp-gray/30 rounded mb-2"></div>
                <div className="h-4 w-5/6 bg-whatsapp-gray/30 rounded mb-4"></div>
                <div className="flex justify-between">
                  <div className="h-4 w-24 bg-whatsapp-gray/20 rounded"></div>
                  <div className="h-4 w-16 bg-whatsapp-gray/20 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-2 mt-8">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-8 w-8 bg-whatsapp-gray/30 rounded-md"
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectQA() {
  const {
    askQuestion,
    answer,
    savedQuestions,
    fetchSavedQuestion,
    savedAssistedQuestion,
    starQuestion,
    unstarQuestion,
  } = useDocumentationStore();

  let { repositoryStats } = useRepositoryStore();

  // State for the question input
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true); // New state for initial page loading
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [activeTab, setActiveTab] = useState('answer');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [questionsPerPage] = useState(6);

  // Filter state
  const [filterType, setFilterType] = useState('all'); // "all" or "starred"
  const [searchQuery, setSearchQuery] = useState('');

  // Get the repository ID from URL params
  const { id } = useParams();

  // Fetch saved questions on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsPageLoading(true);
      await fetchSavedQuestion(id);
      // Add a small delay for smooth transition
      setTimeout(() => setIsPageLoading(false), 500);
    };

    loadData();
  }, [id, fetchSavedQuestion]);

  // Filter questions based on current filter and search
  const filteredQuestions = (() => {
    let result = savedQuestions || [];

    // Apply star filter
    if (filterType === 'starred') {
      result = result.filter((q) => q.isStarred);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (q) =>
          q.question.toLowerCase().includes(query) ||
          (q.answer && q.answer.toLowerCase().includes(query))
      );
    }

    return result;
  })();

  // Get current questions for pagination
  const indexOfLastQuestion = currentPage * questionsPerPage;
  const indexOfFirstQuestion = indexOfLastQuestion - questionsPerPage;
  const currentQuestions = filteredQuestions.slice(
    indexOfFirstQuestion,
    indexOfLastQuestion
  );
  const totalPages = Math.ceil(filteredQuestions.length / questionsPerPage);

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
      // Call the API to ask a question
      const analyzedContent = await askQuestion(id, { query: question });

      // Set the current question with the response
      setCurrentQuestion({
        id: analyzedContent.id,
        question: question,
        answer: analyzedContent.response,
        relatedFiles: analyzedContent.filteredFiles,
        timestamp: new Date(),
        isStarred: false,
      });

      setIsDrawerOpen(true);
      setSelectedFileIndex(0);
      setActiveTab('answer');
      setQuestion('');

      // Reset to first page and show all questions to include the new one
      setCurrentPage(1);
      setFilterType('all');
      await fetchSavedQuestion(id);
    } catch (error) {
      console.error('Error asking question:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle star status for a question
  const toggleStarQuestion = async (questionId, isCurrentlyStarred) => {
    try {
      await savedAssistedQuestion(questionId, !isCurrentlyStarred);
      // if (isCurrentlyStarred) {
      // } else {
      //   await savedAssistedQuestion(questionId, !isCurrentlyStarred);
      // }

      // If the current question is being toggled, update its state
      if (currentQuestion && currentQuestion.id === questionId) {
        setCurrentQuestion({
          ...currentQuestion,
          isStarred: !isCurrentlyStarred,
        });
      }
    } catch (error) {
      console.error('Error toggling star status:', error);
    }
  };

  const openSavedQuestion = (question) => {
    setCurrentQuestion(question);
    setSelectedFileIndex(0);
    setActiveTab('answer');
    setIsDrawerOpen(true);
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

  return (
    <>
      {/* bg-whatsapp-gray */}
      {repositoryStats.repositoryScanStatus == 'COMPLETED' ? (
        <div className="flex h-[calc(100vh - 3vh)]  text-white">
          {/* Main content */}
          <div className="flex-1 flex flex-col">
            <header className="h-14 flex items-center justify-between border-b border-whatsapp-secondaryGreen px-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-whatsapp-primaryGreen" />
                <h1 className="text-lg font-semibold">Project Assistant</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setFilterType(filterType === 'all' ? 'starred' : 'all')
                  }
                  className={`p-2 rounded-md flex items-center gap-1 transition-colors ${
                    filterType === 'starred'
                      ? 'bg-whatsapp-primaryGreen text-white'
                      : 'bg-whatsapp-secondaryGreen text-white hover:bg-opacity-80'
                  }`}
                  title={
                    filterType === 'starred'
                      ? 'Show all questions'
                      : 'Show starred questions'
                  }
                >
                  {filterType === 'starred' ? (
                    <StarOff className="h-4 w-4" />
                  ) : (
                    <Star className="h-4 w-4" />
                  )}
                  <span className="text-sm">
                    {filterType === 'starred' ? 'All' : 'Starred'}
                  </span>
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-auto p-6 scrollbar-hide mb-10">
              <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-6 text-whatsapp-primaryGreen flex items-center gap-2">
                    <Bot className="h-6 w-6" />
                    Ask About This Project
                  </h2>

                  <form onSubmit={handleQuestionSubmit} className="mb-8">
                    <div className="w-full group focus-within:relative focus-within:p-[1px] focus-within:rounded-lg focus-within:bg-gradient-to-r focus-within:from-whatsapp-primaryGreen focus-within:via-emerald-400 focus-within:to-teal-300">
                      <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask anything about the codebase, architecture, or workflows..."
                        className="w-full bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen rounded-lg p-4 pl-5 focus:outline-none focus:border-transparent group-focus-within:rounded-lg"
                      />
                    </div>
                    <div className="w-full flex justify-end">
                      <button
                        type="submit"
                        disabled={isLoading || !question.trim()}
                        className="mt-4 relative overflow-hidden bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-800 text-white font-medium py-3 px-6 rounded-md flex items-center gap-2 transition-all duration-300 shadow-lg hover:shadow-whatsapp-primaryGreen/5 hover:scale-[1.02] active:scale-[0.98] group cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        {/* Background glow effect */}
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-400 to-teal-700 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-1000"></div>

                        {/* Animated gradient border */}
                        <div className="absolute inset-0 w-full h-full rounded-md bg-gradient-to-r from-emerald-600 to-teal-700 opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-500"></div>

                        <span className="relative z-10">
                          {isLoading ? 'Processing...' : 'Ask Question'}
                        </span>
                        <div className="relative z-10 flex items-center justify-center">
                          <div className="relative flex items-start justify-center">
                            <Sparkles className="h-4 w-4 absolute left-0 group-hover:animate-ping opacity-0 group-hover:opacity-70" />
                            <Sparkles className="h-4 w-4 relative" />
                          </div>
                          <div className="absolute inset-0 bg-white rounded-full opacity-0 group-hover:opacity-30 group-hover:animate-ping"></div>
                        </div>
                      </button>
                    </div>
                  </form>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-whatsapp-primaryGreen" />
                      {filterType === 'starred'
                        ? 'Starred Questions'
                        : 'All Questions'}
                    </h3>

                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1); // Reset to first page on search
                        }}
                        placeholder="Search questions..."
                        className="w-64 bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen rounded-md py-1.5 px-3 pl-9 text-sm focus:outline-none focus:border-whatsapp-primaryGreen"
                      />
                      <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-whatsapp-disabledGray" />
                    </div>
                  </div>

                  {currentQuestions.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {currentQuestions.map((q) => (
                          <div
                            key={q.id}
                            onClick={() => openSavedQuestion(q)}
                            className="bg-whatsapp-secondaryGreen hover:bg-opacity-90 rounded-lg p-4 cursor-pointer transition-all duration-200 border border-transparent hover:border-whatsapp-primaryGreen relative group"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium text-whatsapp-primaryGreen line-clamp-1 pr-8">
                                {q.question}
                              </h4>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleStarQuestion(q.id, q.isStarred);
                                }}
                                className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-whatsapp-gray transition-colors"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    q.isStarred
                                      ? 'text-yellow-400 fill-yellow-400'
                                      : 'text-whatsapp-disabledGray group-hover:text-white'
                                  }`}
                                />
                              </button>
                            </div>
                            <p className="text-sm text-white/80 line-clamp-2 mb-2">
                              {q.answer
                                ? q.answer
                                    .replace(/[#*`]/g, '')
                                    .split('\n')
                                    .filter((line) => line.trim())
                                    .slice(0, 2)
                                    .join(' ')
                                : 'No answer available'}
                            </p>
                            <div className="flex justify-between items-center text-xs text-whatsapp-disabledGray">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>
                                  {formatDate(q.timestamp || new Date())}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                <span>
                                  {q.relatedFiles ? q.relatedFiles.length : 0}{' '}
                                  file
                                  {!q.relatedFiles ||
                                  q.relatedFiles.length !== 1
                                    ? 's'
                                    : ''}
                                </span>
                              </div>
                            </div>

                            {/* Hover effect */}
                            <div className="absolute inset-0 bg-whatsapp-primaryGreen opacity-0 group-hover:opacity-5 rounded-lg transition-opacity duration-200"></div>
                          </div>
                        ))}
                      </div>

                      {/* Pagination */}
                      {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-6">
                          <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className={`p-1.5 rounded-md ${
                              currentPage === 1
                                ? 'text-whatsapp-disabledGray cursor-not-allowed'
                                : 'text-white hover:bg-whatsapp-secondaryGreen'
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
                              className={`w-8 h-8 rounded-md flex items-center justify-center ${
                                currentPage === number
                                  ? 'bg-whatsapp-primaryGreen text-white'
                                  : 'text-white hover:bg-whatsapp-secondaryGreen'
                              }`}
                            >
                              {number}
                            </button>
                          ))}

                          <button
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className={`p-1.5 rounded-md ${
                              currentPage === totalPages
                                ? 'text-whatsapp-disabledGray cursor-not-allowed'
                                : 'text-white hover:bg-whatsapp-secondaryGreen'
                            }`}
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-12 bg-whatsapp-secondaryGreen rounded-lg">
                      <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-lg mb-2">No questions found</p>
                      <p className="text-sm text-whatsapp-disabledGray max-w-md mx-auto">
                        {filterType === 'starred'
                          ? "You haven't starred any questions yet. Star questions to find them quickly later."
                          : searchQuery
                          ? `No results found for "${searchQuery}". Try a different search term.`
                          : 'Ask your first question to get started!'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Side drawer for answers - 40vw width and doesn't push content */}
          <div
            className={`fixed top-0 right-0 w-[40vw] h-full bg-whatsapp-gray border-l border-whatsapp-secondaryGreen transform transition-transform duration-300 ease-in-out z-20 ${
              isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {currentQuestion && (
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b border-whatsapp-secondaryGreen">
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-2 rounded-full hover:bg-whatsapp-secondaryGreen"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <h3 className="font-medium truncate flex-1 mx-2">
                    {currentQuestion.question}
                  </h3>
                  <button
                    onClick={() =>
                      toggleStarQuestion(
                        currentQuestion.id,
                        currentQuestion.isStarred
                      )
                    }
                    className="p-2 rounded-full hover:bg-whatsapp-secondaryGreen"
                    title={
                      currentQuestion.isStarred
                        ? 'Unstar question'
                        : 'Star question'
                    }
                  >
                    <Star
                      className={`h-5 w-5 ${
                        currentQuestion.isStarred
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-whatsapp-primaryGreen'
                      }`}
                    />
                  </button>
                </div>

                {/* Tabs for Answer and Related Files */}
                <div className="border-b border-whatsapp-secondaryGreen">
                  <div className="flex">
                    <button
                      className={`px-6 py-3 font-medium ${
                        activeTab === 'answer'
                          ? 'text-whatsapp-primaryGreen border-b-2 border-whatsapp-primaryGreen'
                          : 'text-white hover:bg-whatsapp-secondaryGreen'
                      }`}
                      onClick={() => setActiveTab('answer')}
                    >
                      Answer
                    </button>
                    <button
                      className={`px-6 py-3 font-medium ${
                        activeTab === 'files'
                          ? 'text-whatsapp-primaryGreen border-b-2 border-whatsapp-primaryGreen'
                          : 'text-white hover:bg-whatsapp-secondaryGreen'
                      }`}
                      onClick={() => setActiveTab('files')}
                    >
                      Related Files
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-auto scrollbar-hide">
                  {/* Answer Tab */}
                  {activeTab === 'answer' && (
                    <div className="p-6">
                      <div className="prose prose-invert max-w-none">
                        <ReactMarkdown>
                          {currentQuestion.answer || 'No answer available'}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {/* Related Files Tab */}
                  {activeTab === 'files' &&
                    currentQuestion.relatedFiles &&
                    currentQuestion.relatedFiles.length > 0 && (
                      <div className="p-6">
                        <h4 className="font-medium text-whatsapp-primaryGreen mb-4">
                          Related Files
                        </h4>

                        <div className="flex border-b border-whatsapp-secondaryGreen overflow-x-auto scrollbar-hide">
                          {currentQuestion.relatedFiles.map((file, index) => (
                            <button
                              key={index}
                              className={`px-4 py-2 flex items-center whitespace-nowrap ${
                                selectedFileIndex === index
                                  ? 'bg-whatsapp-primaryGreen text-white border-b-2 border-white'
                                  : 'text-white hover:bg-whatsapp-secondaryGreen'
                              }`}
                              onClick={() => setSelectedFileIndex(index)}
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              {file.name}
                            </button>
                          ))}
                        </div>

                        <div className="mt-4 bg-whatsapp-secondaryGreen rounded-md p-4 overflow-auto max-h-[calc(100vh-250px)] scrollbar-hide">
                          <pre className="text-sm font-mono text-white">
                            <code>
                              {
                                currentQuestion.relatedFiles[selectedFileIndex]
                                  .content
                              }
                            </code>
                          </pre>
                        </div>
                      </div>
                    )}
                </div>

                {/* Back to Answer button - only shown in files tab */}
                {activeTab === 'files' && (
                  <div className="p-3 border-t border-whatsapp-secondaryGreen">
                    <button
                      onClick={() => setActiveTab('answer')}
                      className="w-full py-2 flex items-center justify-center gap-2 bg-whatsapp-secondaryGreen hover:bg-opacity-80 rounded-md text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back to Answer</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Backdrop for mobile */}
          {isDrawerOpen && (
            <div
              className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-10"
              onClick={() => setIsDrawerOpen(false)}
            ></div>
          )}
        </div>
      ) : repositoryStats.repositoryScanStatus ? (
        <>
          <div className="flex h-screen items-center justify-center bg-whatsapp-gray text-white p-6">
            <div className="max-w-md w-full bg-whatsapp-secondaryGreen rounded-lg shadow-lg p-8 text-center">
              <div className="relative mb-6">
                {/* Animated scanning effect */}
                <div className="relative w-24 h-32 mx-auto border-2 border-whatsapp-primaryGreen rounded-md bg-whatsapp-gray overflow-hidden">
                  {/* Document lines */}
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="h-2 bg-whatsapp-secondaryGreen rounded-sm mx-2 my-2"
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
                      animation: 'scanMove 2s ease-in-out infinite',
                      boxShadow: '0 0 10px #00A884, 0 0 20px #00A884',
                    }}
                  ></div>
                </div>

                {/* Orbiting elements */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {[Code, Database, FileCode].map((Icon, i) => (
                    <div
                      key={i}
                      className="absolute w-8 h-8 flex items-center justify-center bg-whatsapp-gray rounded-full border border-whatsapp-primaryGreen"
                      style={{
                        animation: `orbit ${3 + i * 0.5}s linear infinite`,
                        animationDelay: `${i * 0.3}s`,
                      }}
                    >
                      <Icon className="h-4 w-4 text-whatsapp-primaryGreen" />
                    </div>
                  ))}
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                Repository Scan in Progress
              </h2>

              <p className="text-lg mb-6">
                Please wait while we analyze your codebase. This process may
                take a few minutes.
              </p>

              <div className="flex items-center justify-center space-x-2 text-whatsapp-primaryGreen">
                <Loader className="h-5 w-5 animate-spin" />
                <span>Scanning repository...</span>
              </div>

              <p className="mt-4 text-sm text-whatsapp-disabledGray">
                We're analyzing your code structure, dependencies, and patterns
                to provide intelligent answers about your codebase.
              </p>
            </div>
          </div>
        </>
      ) : (
        <div className="flex h-screen items-center justify-center bg-whatsapp-gray text-white p-6">
          <div className="max-w-md w-full bg-whatsapp-secondaryGreen rounded-lg shadow-lg p-8 text-center">
            <div className="relative mb-6">
              <FileCode className="h-20 w-20 mx-auto text-whatsapp-primaryGreen" />
              <div className="absolute top-0 right-0 left-0 bottom-0 flex items-center justify-center opacity-30">
                <div className="w-32 h-32 rounded-full bg-whatsapp-primaryGreen blur-xl animate-pulse"></div>
              </div>
            </div>

            <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
              Repository Not Scanned
            </h2>

            <p className="text-lg mb-6">
              Your repository needs to be scanned before you can use the AI
              assistant to ask questions about your code.
            </p>

            <div className="bg-whatsapp-gray p-4 rounded-lg text-sm text-whatsapp-disabledGray mb-6">
              <p>
                The scanning process analyzes your code structure, dependencies,
                and patterns to provide intelligent answers about your codebase.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-whatsapp-primaryGreen">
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
