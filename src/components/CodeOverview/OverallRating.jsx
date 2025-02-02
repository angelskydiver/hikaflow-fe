import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export function OverallRating({ rating }) {
  return (
    <motion.div
      className="bg-whatsapp-secondaryGreen rounded-lg p-6 shadow-lg text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <h2 className="text-2xl font-semibold text-white mb-4">Overall Rating</h2>
      <div className="flex justify-center items-center space-x-2">
        <Star
          className="w-8 h-8 text-whatsapp-primaryGreen"
          fill="currentColor"
        />
        <motion.span
          className="text-4xl font-bold text-whatsapp-primaryGreen"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 260,
            damping: 20,
            delay: 0.7,
          }}
        >
          {rating}/10
        </motion.span>
      </div>
      <motion.p
        className="mt-2 text-whatsapp-disabledGray"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        {getRatingDescription(rating)}
      </motion.p>
    </motion.div>
  );
}

function getRatingDescription(rating) {
  if (rating >= 9) return 'Excellent code quality and security practices!';
  if (rating >= 7)
    return 'Good overall performance with room for minor improvements.';
  if (rating >= 5)
    return 'Average code quality. Consider addressing key areas for enhancement.';
  return 'Significant improvements needed in code quality and security.';
}
