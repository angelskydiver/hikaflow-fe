import { motion } from 'framer-motion';
import { List } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { GetUserTaskProgress } from '../../service/user';
import TodoModal from './TodoModal';

const TodoButton = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskProgress, setTaskProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTaskProgress();
  }, []);

  const fetchTaskProgress = async () => {
    try {
      const progress = await GetUserTaskProgress();
      setTaskProgress(progress);
    } catch (error) {
      console.error('Error fetching task progress:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskComplete = async () => {
    await fetchTaskProgress();
  };

  return (
    <>
      <motion.button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-secondaryGreen text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <List className="h-5 w-5" />
        <span className="font-medium">Tasks</span>
        {!isLoading && taskProgress && (
          <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-sm">
            {taskProgress.progressPercentage}%
          </span>
        )}
      </motion.button>

      <TodoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        taskProgress={taskProgress}
        onTaskComplete={handleTaskComplete}
      />
    </>
  );
};

export default TodoButton;
