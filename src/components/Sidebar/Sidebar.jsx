import { motion } from 'framer-motion';
import {
  Building2,
  CreditCard,
  LogOut,
  PlusIcon,
  Target,
  User,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import HikaflowLogo from '../../assets/png/hikaflowLogo.png';
import { GetMyDiscounts } from '../../service/discount';
import { GetUserTaskProgress } from '../../service/user';
import { useAuthStore } from '../../store/auth';
import { useModalStore } from '../../store/modal';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';
import { useUserStore } from '../../store/user';
import { AvatarSquare } from '../Avatar/AvatarSquare';
import { RepositoryItem } from '../RepositoryItem/RepositoryItem';
import TodoModal from '../TodoButton/TodoModal';

const Sidebar = () => {
  const { repositories, accountRepositories } = useRepositoryStore();
  const { isAdmin, role, isOrganizationExist } = useOrganizationStore();
  const { logout } = useAuthStore();
  const { user } = useUserStore();
  const { handleRegisterRepositoryModal } = useModalStore();
  const [showDD, setShowDD] = useState(false);
  const [showTodoModal, setShowTodoModal] = useState(false);
  const [taskProgress, setTaskProgress] = useState(null);
  const [hasClaimedDiscount, setHasClaimedDiscount] = useState(false);
  const [isModalHidden, setIsModalHidden] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    fetchAccountRepositories();
    if (role === 'ADMIN') {
      fetchTaskProgress();
      checkClaimedDiscounts();
    }
  }, [role]);

  // Check organization existence on component mount and when role changes
  useEffect(() => {
    const checkOrganizationExistence = async () => {
      try {
        await useOrganizationStore.getState().organizationExist();
      } catch (error) {
        console.error('Error checking organization existence:', error);
      }
    };

    checkOrganizationExistence();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDD(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownRef]);

  // Listen for task progress updates
  useEffect(() => {
    const handleTaskProgressUpdate = (event) => {
      if (role === 'ADMIN') {
        setTaskProgress(event.detail);
        console.log('Task progress updated via event:', event.detail);
      }
    };

    window.addEventListener('taskProgressUpdated', handleTaskProgressUpdate);

    return () => {
      window.removeEventListener(
        'taskProgressUpdated',
        handleTaskProgressUpdate
      );
    };
  }, [role]);

  // Listen for modal hidden event
  useEffect(() => {
    const handleTodoModalHidden = () => {
      setIsModalHidden(() => localStorage.getItem('isTodoModalHidden'));
    };

    handleTodoModalHidden();
  }, [localStorage.getItem('isTodoModalHidden')]);

  // Listen for organization creation events to update UI dynamically
  useEffect(() => {
    const handleOrganizationUpdate = () => {
      // Re-check organization existence when organization is created/updated
      useOrganizationStore.getState().organizationExist();
      // Also refresh repositories to ensure UI is up to date
      fetchAccountRepositories();
    };

    // Listen for custom events that indicate organization changes
    window.addEventListener('organizationCreated', handleOrganizationUpdate);
    window.addEventListener('organizationUpdated', handleOrganizationUpdate);
    window.addEventListener('repositoryAdded', handleOrganizationUpdate);

    return () => {
      window.removeEventListener(
        'organizationCreated',
        handleOrganizationUpdate
      );
      window.removeEventListener(
        'organizationUpdated',
        handleOrganizationUpdate
      );
      window.removeEventListener('repositoryAdded', handleOrganizationUpdate);
    };
  }, []);

  const fetchAccountRepositories = async () => {
    try {
      await accountRepositories();
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTaskProgress = async () => {
    try {
      const progress = await GetUserTaskProgress();
      setTaskProgress(progress);
    } catch (error) {
      console.error('Error fetching task progress:', error);
    }
  };

  const checkClaimedDiscounts = async () => {
    try {
      const discounts = await GetMyDiscounts();
      // Check if user has any claimed task completion discounts
      const hasTaskCompletionDiscount = discounts.some(
        (discount) =>
          discount.name === 'Task Completion Bonus' &&
          (discount.status === 'CLAIMED' ||
            discount.status === 'INACTIVE' ||
            discount.status === 'EXPIRED')
      );
      setHasClaimedDiscount(hasTaskCompletionDiscount);
    } catch (error) {
      console.error('Error checking claimed discounts:', error);
    }
  };

  const handleRepositoryRoute = (id, orgId) => {
    navigate(`/repository/${id}/${orgId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  const handleTaskComplete = async () => {
    await fetchTaskProgress();
    await checkClaimedDiscounts();
  };

  return (
    <div className="flex flex-col w-[326px] h-screen bg-whatsapp-gray border-r border-gray-800">
      {/* Logo Section */}
      <div className="px-4 py-3 border-b border-gray-800">
        <Link to="/" className="block">
          <img
            src={HikaflowLogo}
            alt="Hikaflow Logo"
            className="w-[120px] transition-opacity hover:opacity-90"
          />
        </Link>
      </div>
      {/* Projects Section */}
      <div className="px-4 py-2.5 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-medium text-gray-300">Projects</h2>
          {role !== 'MEMBER' && isOrganizationExist && (
            <button
              onClick={() => handleRegisterRepositoryModal(true)}
              className="p-1.5 rounded-md text-whatsapp-primaryGreen hover:bg-whatsapp-inputField transition-colors duration-200"
              aria-label="Add new project"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      {/* Repositories List */}
      <div className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent px-3 py-2 space-y-3">
        {repositories?.map((data, index) => (
          <div key={index} className="space-y-1.5">
            <div className="flex items-center gap-x-2 text-gray-400">
              <Building2 className="w-3.5 h-3.5" />
              <span className="text-[13px] font-medium">{data?.name}</span>
            </div>
            <div className="ml-5 space-y-1">
              {data?.organizationRepositories.map((repo, repoIndex) => (
                <RepositoryItem
                  key={repoIndex}
                  active={repo.id === id}
                  onClick={() =>
                    handleRepositoryRoute(repo.id, repo.organizationId)
                  }
                  description={repo.description}
                  repository={repo.name}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {/* Premium Tasks Button - Only for Admin and if discount not claimed */}
      {role === 'ADMIN' && !hasClaimedDiscount && !isModalHidden && (
        <div className="px-3 py-2 border-t border-gray-800">
          {/* Outer container with animated gradient border */}
          <motion.div
            className="relative p-[2px] rounded-xl overflow-hidden group cursor-pointer"
            onClick={() => setShowTodoModal(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Animated gradient border background */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-whatsapp-primaryGreen via-whatsapp-secondaryGreen to-whatsapp-primaryGreen"
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                backgroundSize: '200% 200%',
              }}
            />

            {/* Pulsing glow effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-whatsapp-primaryGreen/30 via-whatsapp-secondaryGreen/30 to-whatsapp-primaryGreen/30 blur-md"
              animate={{
                opacity: [0.3, 0.7, 0.3],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Inner button */}
            <div className="relative bg-whatsapp-gray rounded-[10px] p-3 group-hover:bg-whatsapp-secondaryGreen/20 transition-all duration-300">
              {/* Animated shimmer overlay */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-[10px]"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="p-2 rounded-full bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/20 group-hover:from-whatsapp-primaryGreen/30 group-hover:to-whatsapp-secondaryGreen/30 transition-all duration-300"
                    animate={{
                      rotate: [0, 360],
                    }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    <Target className="w-4 h-4 text-whatsapp-primaryGreen" />
                  </motion.div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-white group-hover:text-whatsapp-primaryGreen transition-colors duration-300">
                      Complete Tasks
                    </div>
                    <div className="text-xs text-gray-400">
                      Earn $20 discount
                    </div>
                  </div>
                </div>

                {taskProgress && (
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-medium text-whatsapp-primaryGreen">
                      {taskProgress.progressPercentage}%
                    </div>
                    <div className="w-8 h-1 bg-whatsapp-gray/50 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-secondaryGreen rounded-full"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${taskProgress.progressPercentage}%`,
                        }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Floating sparkle effects */}
              <motion.div
                className="absolute top-1 right-1 w-1 h-1 bg-whatsapp-primaryGreen rounded-full"
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: 0,
                }}
              />
              <motion.div
                className="absolute bottom-1 left-1 w-1 h-1 bg-whatsapp-secondaryGreen rounded-full"
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: 1,
                }}
              />
            </div>
          </motion.div>
        </div>
      )}
      {/* User Profile Section */}
      <div className="px-3 py-2 border-t border-gray-800">
        {user && (
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setShowDD(!showDD)}
              className="w-full p-1.5 rounded-md flex items-center gap-x-2 hover:bg-whatsapp-inputField transition-colors duration-200"
            >
              <div className="w-8 h-8">
                <AvatarSquare width={32} name={user.firstName} />
              </div>
              <div className="flex-1 text-left">
                <div className="text-[13px] font-medium text-whatsapp-primaryGreen">
                  {user.firstName}
                </div>
                <div className="text-[11px] text-gray-400">{user.email}</div>
              </div>
            </button>

            {showDD && (
              <div className="absolute bottom-full left-0 w-full mb-2 bg-whatsapp-secondaryGreen rounded-md shadow-xl border border-gray-800 overflow-hidden">
                <ul className="py-1">
                  <li>
                    <Link
                      to="/profile"
                      onClick={() => setShowDD(false)}
                      className="flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Profile</span>
                    </Link>
                  </li>
                  {role !== 'MEMBER' && isOrganizationExist && (
                    <li>
                      <Link
                        to="/settings?tab=teams"
                        onClick={() => setShowDD(false)}
                        className="flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Settings</span>
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link
                      to="/payment"
                      onClick={() => setShowDD(false)}
                      className="flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Payment</span>
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Todo Modal */}
      <TodoModal
        isOpen={showTodoModal}
        onClose={() => setShowTodoModal(false)}
        taskProgress={taskProgress}
        onTaskComplete={handleTaskComplete}
      />
    </div>
  );
};

export { Sidebar };
