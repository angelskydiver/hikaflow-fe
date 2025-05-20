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
        <div className="flex h-[calc(100vh - 3vh)] text-white">
          {/* Main content */}
          <div className="flex-1 flex flex-col">
            <header className="h-16 flex items-center justify-between border-b border-whatsapp-secondaryGreen/50 px-6 bg-whatsapp-secondaryGreen">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h1 className="text-xl font-semibold text-white">
                  Project Assistant
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setFilterType(filterType === 'all' ? 'starred' : 'all')
                  }
                  className={`py-2 px-4 rounded-md flex items-center gap-2 transition-all duration-300 ${
                    filterType === 'starred'
                      ? 'bg-whatsapp-primaryGreen text-white'
                      : 'bg-whatsapp-gray/40 text-white hover:bg-whatsapp-gray/60'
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
                  <span className="text-sm font-medium">
                    {filterType === 'starred'
                      ? 'All Questions'
                      : 'Starred Only'}
                  </span>
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-auto p-6 scrollbar-hide mb-10 bg-whatsapp-gray">
              <div className="max-w-5xl mx-auto">
                <div className="mb-10">
                  <h2 className="text-2xl font-bold mb-8 text-white flex items-center gap-3">
                    <div className="p-2 rounded-full bg-whatsapp-primaryGreen text-white">
                      <Bot className="h-6 w-6" />
                    </div>
                    <span className="text-white">Ask About This Project</span>
                  </h2>

                  <form onSubmit={handleQuestionSubmit} className="mb-10">
                    <div className="w-full relative group transition-all duration-300">
                      <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask anything about the codebase, architecture, or workflows..."
                        className="w-full bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen/30 rounded-xl p-5 pl-6 focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-transparent"
                      />
                    </div>
                    <div className="w-full flex justify-end">
                      <button
                        type="submit"
                        disabled={isLoading || !question.trim()}
                        className="mt-5 bg-whatsapp-primaryGreen text-white font-medium py-3.5 px-8 rounded-xl flex items-center gap-3 transition-all duration-300 hover:bg-opacity-90 disabled:opacity-50 disabled:hover:bg-whatsapp-primaryGreen disabled:cursor-not-allowed"
                      >
                        <span className="relative z-10 text-base">
                          {isLoading ? 'Processing...' : 'Ask Question'}
                        </span>
                        <Sparkles className="h-5 w-5" />
                      </button>
                    </div>
                  </form>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <span className="text-white">
                        {filterType === 'starred'
                          ? 'Starred Questions'
                          : 'All Questions'}
                      </span>
                    </h3>

                    <div className="relative">
                      <div className="relative">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1); // Reset to first page on search
                          }}
                          placeholder="Search questions..."
                          className="w-72 bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen/30 rounded-lg py-2 px-4 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-transparent"
                        />
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60" />
                      </div>
                    </div>
                  </div>

                  {currentQuestions.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                        {currentQuestions.map((q) => (
                          <div
                            key={q.id}
                            onClick={() => openSavedQuestion(q)}
                            className="relative group flex flex-col h-full bg-whatsapp-secondaryGreen rounded-xl p-5 cursor-pointer transition-all duration-300 border border-whatsapp-secondaryGreen/50 hover:border-whatsapp-primaryGreen/50 hover:translate-y-[-2px]"
                          >
                            <div className="relative flex justify-between items-start mb-3">
                              <h4 className="font-medium text-whatsapp-primaryGreen line-clamp-1 pr-8 group-hover:text-white transition-colors duration-300">
                                {q.question}
                              </h4>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleStarQuestion(q.id, q.isStarred);
                                }}
                                className="absolute top-0 right-0 p-2 rounded-full hover:bg-whatsapp-gray/30 transition-colors"
                              >
                                <Star
                                  className={`h-5 w-5 transition-all duration-300 ${
                                    q.isStarred
                                      ? 'text-yellow-300 fill-yellow-300'
                                      : 'text-whatsapp-disabledGray group-hover:text-white'
                                  }`}
                                />
                              </button>
                            </div>
                            <p className="text-sm text-white/80 line-clamp-2 mb-3 flex-grow">
                              {q.answer
                                ? q.answer
                                    .replace(/[#*`]/g, '')
                                    .split('\n')
                                    .filter((line) => line.trim())
                                    .slice(0, 2)
                                    .join(' ')
                                : 'No answer available'}
                            </p>
                            <div className="flex justify-between items-center text-xs text-whatsapp-disabledGray group-hover:text-white/70 transition-colors duration-300">
                              <div className="flex items-center gap-1.5">
                                <div className="p-1 rounded-full bg-whatsapp-gray/20 group-hover:bg-whatsapp-primaryGreen/20 transition-colors duration-300">
                                  <Clock className="h-3 w-3" />
                                </div>
                                <span>
                                  {formatDate(q.timestamp || new Date())}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <div className="p-1 rounded-full bg-whatsapp-gray/20 group-hover:bg-whatsapp-primaryGreen/20 transition-colors duration-300">
                                  <FileText className="h-3 w-3" />
                                </div>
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
                          </div>
                        ))}
                      </div>

                      {/* Pagination */}
                      {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-8">
                          <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              currentPage === 1
                                ? 'text-whatsapp-disabledGray cursor-not-allowed'
                                : 'text-white hover:bg-whatsapp-secondaryGreen hover:shadow-md'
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
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              currentPage === totalPages
                                ? 'text-whatsapp-disabledGray cursor-not-allowed'
                                : 'text-white hover:bg-whatsapp-secondaryGreen hover:shadow-md'
                            }`}
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-16 bg-whatsapp-secondaryGreen rounded-xl border border-whatsapp-secondaryGreen/50">
                      <div className="p-4 rounded-full bg-whatsapp-gray/20 w-20 h-20 mx-auto mb-5 flex items-center justify-center">
                        <Search className="h-10 w-10 text-whatsapp-primaryGreen/70" />
                      </div>
                      <p className="text-xl font-medium mb-3 text-white">
                        No questions found
                      </p>
                      <p className="text-sm text-whatsapp-disabledGray max-w-md mx-auto px-6">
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
            className={`fixed top-0 right-0 w-[40vw] h-full bg-whatsapp-gray border-l border-whatsapp-secondaryGreen/50 transform transition-all duration-300 ease-in-out z-20 shadow-xl ${
              isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {currentQuestion && (
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between px-5 py-4 border-b border-whatsapp-secondaryGreen/50 bg-whatsapp-secondaryGreen">
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-2 rounded-full hover:bg-whatsapp-gray/20 transition-colors"
                  >
                    <X className="h-5 w-5 text-white" />
                  </button>
                  <h3 className="font-medium truncate flex-1 mx-3 text-white">
                    {currentQuestion.question}
                  </h3>
                  <button
                    onClick={() =>
                      toggleStarQuestion(
                        currentQuestion.id,
                        currentQuestion.isStarred
                      )
                    }
                    className="p-2 rounded-full hover:bg-whatsapp-gray/20 transition-colors"
                    title={
                      currentQuestion.isStarred
                        ? 'Unstar question'
                        : 'Star question'
                    }
                  >
                    <Star
                      className={`h-5 w-5 ${
                        currentQuestion.isStarred
                          ? 'text-yellow-300 fill-yellow-300'
                          : 'text-whatsapp-primaryGreen'
                      }`}
                    />
                  </button>
                </div>

                {/* Tabs for Answer and Related Files */}
                <div className="border-b border-whatsapp-secondaryGreen/50 bg-whatsapp-secondaryGreen/50">
                  <div className="flex">
                    <button
                      className={`px-6 py-4 font-medium transition-all duration-300 ${
                        activeTab === 'answer'
                          ? 'text-whatsapp-primaryGreen border-b-2 border-whatsapp-primaryGreen bg-whatsapp-gray/30'
                          : 'text-white hover:bg-whatsapp-secondaryGreen/70'
                      }`}
                      onClick={() => setActiveTab('answer')}
                    >
                      Answer
                    </button>
                    <button
                      className={`px-6 py-4 font-medium transition-all duration-300 ${
                        activeTab === 'files'
                          ? 'text-whatsapp-primaryGreen border-b-2 border-whatsapp-primaryGreen bg-whatsapp-gray/30'
                          : 'text-white hover:bg-whatsapp-secondaryGreen/70'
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
                      <div className="prose prose-invert prose-headings:text-whatsapp-primaryGreen prose-a:text-whatsapp-primaryGreen max-w-none">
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
                        <h4 className="font-medium text-whatsapp-primaryGreen mb-4 flex items-center gap-2">
                          <FileCode className="h-5 w-5" />
                          Related Files
                        </h4>

                        <div className="flex border-b border-whatsapp-secondaryGreen/50 overflow-x-auto scrollbar-hide mb-4">
                          {currentQuestion.relatedFiles.map((file, index) => (
                            <button
                              key={index}
                              className={`px-4 py-3 flex items-center whitespace-nowrap transition-all duration-300 ${
                                selectedFileIndex === index
                                  ? 'bg-whatsapp-primaryGreen text-white border-b-2 border-white'
                                  : 'text-white hover:bg-whatsapp-secondaryGreen/70'
                              }`}
                              onClick={() => setSelectedFileIndex(index)}
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              {file.name}
                            </button>
                          ))}
                        </div>

                        <div className="mt-4 bg-whatsapp-secondaryGreen rounded-lg p-4 overflow-auto max-h-[calc(100vh-250px)] scrollbar-hide border border-whatsapp-secondaryGreen/50">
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
                  <div className="p-4 border-t border-whatsapp-secondaryGreen/50 bg-whatsapp-secondaryGreen/30">
                    <button
                      onClick={() => setActiveTab('answer')}
                      className="w-full py-3 flex items-center justify-center gap-2 bg-whatsapp-primaryGreen hover:bg-opacity-90 rounded-lg text-white transition-all duration-300"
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
              className="md:hidden fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-10 transition-opacity duration-300"
              onClick={() => setIsDrawerOpen(false)}
            ></div>
          )}
        </div>
      ) : repositoryStats.repositoryScanStatus ? (
        <>
          <div className="flex h-screen items-center justify-center bg-whatsapp-gray text-white p-6">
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
                Please wait while we analyze your codebase. This process may
                take a few minutes.
              </p>

              <div className="flex items-center justify-center space-x-3 py-3 px-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/50 mb-5">
                <Loader className="h-5 w-5 text-whatsapp-primaryGreen animate-spin" />
                <span className="text-whatsapp-primaryGreen font-medium">
                  Scanning repository...
                </span>
              </div>

              <p className="mt-4 text-sm text-white/70">
                We're analyzing your code structure, dependencies, and patterns
                to provide intelligent answers about your codebase.
              </p>
            </div>
          </div>
        </>
      ) : (
        <div className="flex h-screen items-center justify-center bg-whatsapp-gray text-white p-6">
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
