import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Gift,
  GitBranch,
  GitPullRequestArrow,
  Lock,
  MessageCircle,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClaimTaskCompletionDiscount } from '../../service/discount';
import { useModalStore } from '../../store/modal';

const TodoModal = ({ isOpen, onClose, taskProgress, onTaskComplete }) => {
  const navigate = useNavigate();
  const { handleCreateOrganizationModal, handleRegisterRepositoryModal } =
    useModalStore();
  const [isClaimingDiscount, setIsClaimingDiscount] = useState(false);
  const [discountClaimed, setDiscountClaimed] = useState(false);
  const [localTaskProgress, setLocalTaskProgress] = useState(taskProgress);

  // Update local state when prop changes
  useEffect(() => {
    setLocalTaskProgress(taskProgress);
  }, [taskProgress]);

  // Listen for task progress updates
  useEffect(() => {
    const handleTaskProgressUpdate = (event) => {
      setLocalTaskProgress(event.detail);
      console.log('TodoModal: Task progress updated via event:', event.detail);
    };

    window.addEventListener('taskProgressUpdated', handleTaskProgressUpdate);

    return () => {
      window.removeEventListener(
        'taskProgressUpdated',
        handleTaskProgressUpdate
      );
    };
  }, []);

  // Use local task progress for calculations
  const currentTaskProgress = localTaskProgress || taskProgress;

  const tasks = [
    {
      id: 1,
      title: 'Connect Git Account',
      description:
        'Link your GitHub account to get started with repository analysis',
      icon: GitBranch,
      completed: currentTaskProgress?.hasConnectedGit,
      action: () => navigate('/connect/gitRepository'),
      disabled: false,
      dependency: null,
    },
    {
      id: 2,
      title: 'Create Organization',
      description: 'Set up your organization to manage your team and projects',
      icon: Users,
      completed: currentTaskProgress?.hasCreatedOrganization,
      action: () => handleCreateOrganizationModal(true),
      disabled: !currentTaskProgress?.hasConnectedGit,
      dependency: 'Connect Git Account first',
    },
    {
      id: 3,
      title: 'Connect Repository',
      description:
        'Link your GitHub repository to start comprehensive analysis',
      icon: GitBranch,
      completed: currentTaskProgress?.hasConnectedRepository,
      action: () => handleRegisterRepositoryModal(true),
      disabled: !currentTaskProgress?.hasCreatedOrganization,
      dependency: 'Create Organization first',
    },
    {
      id: 4,
      title: 'Scan Repository',
      description: 'Run initial analysis to discover insights in your codebase',
      icon: GitPullRequestArrow,
      completed: currentTaskProgress?.hasScannedRepository,
      action: null,
      disabled: !currentTaskProgress?.hasConnectedRepository,
      dependency: 'Connect Repository first',
    },
    {
      id: 5,
      title: 'Ask Question with Assistance',
      description:
        'Get help from our AI assistant and create your first thread',
      icon: MessageCircle,
      completed: currentTaskProgress?.hasAskedQuestion,
      action: null,
      disabled: !currentTaskProgress?.hasScannedRepository,
      dependency: 'Scan Repository first',
    },
    {
      id: 6,
      title: 'Create 3 Pull Requests',
      description: `Make three pull requests to your base branch (${
        currentTaskProgress?.prCount || 0
      }/3 completed)`,
      icon: GitPullRequestArrow,
      completed: currentTaskProgress?.prCount >= 3,
      action: null,
      disabled: !currentTaskProgress?.hasAskedQuestion,
      dependency: 'Ask Question first',
    },
  ];

  const handleTaskClick = (task) => {
    if (!task.disabled && !task.completed && task.action) {
      task.action();
      onClose();
    }
  };

  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;
  const isAllCompleted = completedTasks === totalTasks;
  const isFiftyPercentCompleted = completedTasks >= totalTasks * 0.5;

  const handleClaimDiscount = async () => {
    if (discountClaimed || isClaimingDiscount) return;

    setIsClaimingDiscount(true);
    try {
      const result = await ClaimTaskCompletionDiscount();
      setDiscountClaimed(true);
      console.log('Discount claimed successfully:', result);

      // Notify parent component to refresh state
      if (onTaskComplete) {
        await onTaskComplete();
      }

      // You could show a success toast here
    } catch (error) {
      console.error('Failed to claim discount:', error);
      // You could show an error toast here
    } finally {
      setIsClaimingDiscount(false);
    }
  };

  const handleHideModal = () => {
    // Store the preference in localStorage
    localStorage.setItem('isTodoModalHidden', 'true');
    // Close the modal
    onClose();
    // Dispatch custom event to notify Sidebar
    window.dispatchEvent(new CustomEvent('todoModalHidden'));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={onClose}
          />

          {/* Modal Container - Perfectly Centered */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 100 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 100 }}
              transition={{
                type: 'spring',
                damping: 20,
                stiffness: 300,
                mass: 0.8,
              }}
              className="w-full max-w-5xl max-h-[85vh] bg-gradient-to-br from-whatsapp-secondaryGreen/98 to-whatsapp-gray/98 backdrop-blur-2xl border border-whatsapp-primaryGreen/30 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Elegant background effects */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.div
                  className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-whatsapp-primaryGreen/15 to-whatsapp-secondaryGreen/10 rounded-full blur-3xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                <motion.div
                  className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-tr from-whatsapp-secondaryGreen/10 to-whatsapp-primaryGreen/8 rounded-full blur-3xl"
                  animate={{
                    scale: [1.2, 1, 1.2],
                    opacity: [0.2, 0.5, 0.2],
                    rotate: [360, 180, 0],
                  }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 2,
                  }}
                />
              </div>

              {/* Header */}
              <div className="relative p-6 border-b border-whatsapp-primaryGreen/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <motion.div
                      className="relative p-3 rounded-xl bg-gradient-to-br from-whatsapp-primaryGreen/25 to-whatsapp-secondaryGreen/15 border border-whatsapp-primaryGreen/30 shadow-lg"
                      animate={{
                        rotate: [0, 5, -5, 0],
                        scale: [1, 1.02, 1],
                      }}
                      transition={{
                        duration: 6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      {isAllCompleted ? (
                        <Trophy className="h-7 w-7 text-yellow-400" />
                      ) : (
                        <Target className="h-7 w-7 text-whatsapp-primaryGreen" />
                      )}
                      {/* Glow effect */}
                      <div className="absolute inset-0 rounded-xl bg-whatsapp-primaryGreen/15 blur-lg -z-10" />
                    </motion.div>
                    <div>
                      <motion.h2
                        className="text-xl font-bold text-white flex items-center gap-3"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                      >
                        {isAllCompleted ? (
                          <>
                            Congratulations!
                            <motion.div
                              animate={{ rotate: [0, 15, -15, 0] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            >
                              <Sparkles className="h-5 w-5 text-yellow-400" />
                            </motion.div>
                          </>
                        ) : (
                          'Complete Tasks & Earn $20 Off'
                        )}
                      </motion.h2>
                      <motion.p
                        className="text-gray-200 mt-1 text-sm leading-relaxed"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, type: 'spring' }}
                      >
                        {isAllCompleted
                          ? 'You have earned a $20 discount on your first billing!'
                          : 'Complete all tasks to receive a $20 discount on your first billing'}
                      </motion.p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Claim Discount Button - Moved to Header */}
                    {isAllCompleted && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5, type: 'spring' }}
                      >
                        {!discountClaimed ? (
                          <motion.button
                            onClick={handleClaimDiscount}
                            disabled={isClaimingDiscount}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-secondaryGreen hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-secondaryGreen/90 px-6 py-2.5 rounded-full font-semibold text-white shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            {isClaimingDiscount ? (
                              <>
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{
                                    duration: 1,
                                    repeat: Infinity,
                                    ease: 'linear',
                                  }}
                                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                                />
                                <span>Claiming...</span>
                              </>
                            ) : (
                              <>
                                <Gift className="h-4 w-4" />
                                <span>Claim $20 Discount</span>
                              </>
                            )}
                          </motion.button>
                        ) : (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="inline-flex items-center gap-2 bg-whatsapp-primaryGreen/20 px-4 py-2.5 rounded-full border border-whatsapp-primaryGreen/40"
                          >
                            <CheckCircle2 className="h-4 w-4 text-whatsapp-primaryGreen" />
                            <span className="text-whatsapp-primaryGreen font-semibold text-sm">
                              Claimed!
                            </span>
                          </motion.div>
                        )}
                      </motion.div>
                    )}

                    <motion.button
                      onClick={onClose}
                      className="p-2 hover:bg-whatsapp-gray/40 rounded-xl transition-all duration-300 group border border-transparent hover:border-whatsapp-primaryGreen/30"
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
                    </motion.button>
                  </div>
                </div>

                {/* Enhanced Progress section */}
                <motion.div
                  className="mt-4"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, type: 'spring' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-200 font-medium text-sm">
                      Progress to $20 discount
                    </span>
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      >
                        <Star className="h-4 w-4 text-yellow-400" />
                      </motion.div>
                      <span className="text-xl font-bold text-whatsapp-primaryGreen">
                        {currentTaskProgress?.progressPercentage || 0}%
                      </span>
                    </div>
                  </div>
                  <div className="relative h-3 bg-whatsapp-gray/50 rounded-full overflow-hidden border border-whatsapp-primaryGreen/30 shadow-inner">
                    <motion.div
                      className="h-full bg-gradient-to-r from-whatsapp-primaryGreen via-whatsapp-secondaryGreen to-whatsapp-primaryGreen rounded-full relative overflow-hidden shadow-lg"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${
                          currentTaskProgress?.progressPercentage || 0
                        }%`,
                      }}
                      transition={{ duration: 2, ease: 'easeOut', delay: 0.6 }}
                    >
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        animate={{
                          x: ['-100%', '200%'],
                        }}
                        transition={{
                          duration: 2.5,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                    </motion.div>
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-gray-300">
                    <span className="font-medium">
                      {completedTasks} of {totalTasks} completed
                    </span>
                    <span>{totalTasks - completedTasks} remaining</span>
                  </div>
                </motion.div>
              </div>

              {/* Tasks list */}
              <div className="p-6 space-y-3 max-h-[45vh] overflow-y-auto custom-scrollbar">
                {tasks.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -60, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{
                      delay: 0.7 + index * 0.1,
                      type: 'spring',
                      damping: 20,
                      stiffness: 300,
                    }}
                    onClick={() => handleTaskClick(task)}
                    className={`relative group rounded-xl border transition-all duration-500 overflow-hidden
                      ${
                        task.completed
                          ? 'bg-gradient-to-r from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/15 border-whatsapp-primaryGreen/40 shadow-lg shadow-whatsapp-primaryGreen/10'
                          : task.disabled
                          ? 'bg-whatsapp-gray/10 border-whatsapp-gray/30 cursor-not-allowed opacity-50'
                          : task.action
                          ? 'bg-whatsapp-gray/15 border-whatsapp-secondaryGreen/30 hover:bg-whatsapp-secondaryGreen/10 hover:border-whatsapp-primaryGreen/50 hover:shadow-lg hover:shadow-whatsapp-primaryGreen/5 cursor-pointer'
                          : 'bg-whatsapp-gray/10 border-whatsapp-gray/25 cursor-default'
                      }`}
                    whileHover={
                      !task.disabled && !task.completed && task.action
                        ? {
                            scale: 1.01,
                            y: -2,
                            boxShadow: '0 10px 25px rgba(0, 168, 132, 0.1)',
                          }
                        : {}
                    }
                    whileTap={
                      !task.disabled && !task.completed && task.action
                        ? { scale: 0.99 }
                        : {}
                    }
                  >
                    {/* Task content */}
                    <div className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-4 flex-1">
                        <div
                          className={`relative p-2.5 rounded-lg transition-all duration-500 ${
                            task.completed
                              ? 'bg-whatsapp-primaryGreen/30 shadow-lg shadow-whatsapp-primaryGreen/20'
                              : task.disabled
                              ? 'bg-whatsapp-gray/25'
                              : 'bg-whatsapp-gray/30 group-hover:bg-whatsapp-primaryGreen/20 group-hover:shadow-md'
                          }`}
                        >
                          <task.icon
                            className={`h-5 w-5 transition-all duration-500 ${
                              task.completed
                                ? 'text-whatsapp-primaryGreen'
                                : task.disabled
                                ? 'text-gray-500'
                                : 'text-gray-200 group-hover:text-whatsapp-primaryGreen group-hover:scale-105'
                            }`}
                          />
                          {task.completed && (
                            <motion.div
                              className="absolute -top-1 -right-1 w-4 h-4 bg-whatsapp-primaryGreen rounded-full flex items-center justify-center shadow-lg"
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{
                                type: 'spring',
                                delay: 0.9 + index * 0.1,
                                damping: 15,
                                stiffness: 300,
                              }}
                            >
                              <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                            </motion.div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h3
                            className={`font-semibold text-base transition-all duration-500 ${
                              task.completed
                                ? 'text-whatsapp-primaryGreen'
                                : task.disabled
                                ? 'text-gray-500'
                                : 'text-white group-hover:text-whatsapp-primaryGreen'
                            }`}
                          >
                            {task.title}
                          </h3>
                          <p
                            className={`text-sm mt-1 leading-relaxed transition-colors duration-500 ${
                              task.disabled ? 'text-gray-500' : 'text-gray-300'
                            }`}
                          >
                            {task.description}
                          </p>
                          {task.disabled && task.dependency && (
                            <motion.div
                              className="flex items-center gap-2 mt-2 p-1.5 bg-whatsapp-gray/25 rounded-md"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 1 + index * 0.1 }}
                            >
                              <Lock className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-400 font-medium">
                                {task.dependency}
                              </span>
                            </motion.div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {task.completed ? (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              type: 'spring',
                              delay: 0.9 + index * 0.1,
                              damping: 15,
                              stiffness: 300,
                            }}
                            className="flex items-center gap-2 bg-whatsapp-primaryGreen/15 px-3 py-1.5 rounded-full border border-whatsapp-primaryGreen/30"
                          >
                            <CheckCircle2 className="h-4 w-4 text-whatsapp-primaryGreen" />
                            <span className="text-sm font-medium text-whatsapp-primaryGreen">
                              Complete
                            </span>
                          </motion.div>
                        ) : task.disabled ? (
                          <div className="p-2 rounded-full bg-whatsapp-gray/25">
                            <Lock className="h-4 w-4 text-gray-500" />
                          </div>
                        ) : task.action ? (
                          <motion.div
                            className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-whatsapp-primaryGreen/15 px-3 py-1.5 rounded-full border border-whatsapp-primaryGreen/30"
                            whileHover={{ scale: 1.05 }}
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-whatsapp-primaryGreen" />
                            <span className="text-sm text-whatsapp-primaryGreen font-medium">
                              Start
                            </span>
                          </motion.div>
                        ) : (
                          <div className="p-2 rounded-full bg-whatsapp-gray/20">
                            <div className="h-4 w-4 rounded-full bg-whatsapp-gray/40" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Enhanced hover effect overlay */}
                    {!task.disabled && !task.completed && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-whatsapp-primaryGreen/5 to-whatsapp-secondaryGreen/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"
                        initial={false}
                      />
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Hide Modal Button - Show when 50% tasks completed */}
              {isFiftyPercentCompleted && !isAllCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1, type: 'spring' }}
                  className="px-6 py-4 border-t border-whatsapp-primaryGreen/20 bg-gradient-to-r from-whatsapp-gray/20 to-whatsapp-secondaryGreen/10"
                >
                  <div className="text-center">
                    <motion.button
                      onClick={handleHideModal}
                      className="inline-flex items-center gap-2 bg-whatsapp-gray/30 hover:bg-whatsapp-gray/40 px-6 py-2.5 rounded-full font-medium text-gray-200 hover:text-white border border-whatsapp-primaryGreen/30 hover:border-whatsapp-primaryGreen/50 transition-all duration-300 shadow-lg hover:shadow-xl relative z-[9999] pointer-events-auto"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <EyeOff className="h-4 w-4" />
                      <span>Ignore This Offer</span>
                    </motion.button>
                    {/* <p className="text-xs text-gray-400 mt-2">
                      You can always access this from the sidebar later
                    </p> */}
                  </div>
                </motion.div>
              )}

              {/* Enhanced Footer */}
              {isAllCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, type: 'spring' }}
                  className="p-6 border-t border-whatsapp-primaryGreen/30 bg-gradient-to-r from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/8"
                >
                  <div className="text-center">
                    <motion.div
                      animate={{
                        rotate: [0, 15, -15, 0],
                        scale: [1, 1.1, 1],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="inline-block text-4xl mb-3"
                    >
                      🎉
                    </motion.div>
                    <p className="text-white font-semibold text-base leading-relaxed mb-4">
                      Amazing work! You've completed all tasks and earned a $20
                      discount!
                    </p>

                    <motion.div
                      className="mt-3 inline-flex items-center gap-2 bg-whatsapp-primaryGreen/15 px-4 py-2 rounded-full border border-whatsapp-primaryGreen/30"
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Trophy className="h-4 w-4 text-yellow-400" />
                      <span className="text-whatsapp-primaryGreen font-medium text-sm">
                        Mission Complete!
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TodoModal;
