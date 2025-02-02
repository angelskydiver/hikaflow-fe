import { motion } from 'framer-motion';
import { Book, Code, Scale, PenToolIcon as Tool, Zap } from 'lucide-react';

export function CodeQualityMetrics({ metrics }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <motion.div
      className="bg-whatsapp-secondaryGreen rounded-lg p-6 shadow-lg"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h2 className="text-2xl font-semibold text-white mb-4">
        Code Quality Metrics
      </h2>
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
        variants={containerVariants}
      >
        <QualityMetric
          icon={<Code className="w-6 h-6" />}
          title="Consistency"
          rate={metrics.consistency.rate}
          reason={metrics.consistency.reason}
          variants={itemVariants}
        />
        <QualityMetric
          icon={<Book className="w-6 h-6" />}
          title="Readability"
          rate={metrics.readability.rate}
          reason={metrics.readability.reason}
          variants={itemVariants}
        />
        <QualityMetric
          icon={<Zap className="w-6 h-6" />}
          title="Efficiency"
          rate={metrics.efficiency.rate}
          reason={metrics.efficiency.reason}
          variants={itemVariants}
        />
        <QualityMetric
          icon={<Tool className="w-6 h-6" />}
          title="Maintainability"
          rate={metrics.maintainability.rate}
          reason={metrics.maintainability.reason}
          variants={itemVariants}
        />
        <QualityMetric
          icon={<Scale className="w-6 h-6" />}
          title="Scalability"
          rate={metrics.scalability.rate}
          reason={metrics.scalability.reason}
          variants={itemVariants}
        />
      </motion.div>
    </motion.div>
  );
}

function QualityMetric({ icon, title, rate, reason, variants }) {
  return (
    <motion.div className="flex items-start space-x-4" variants={variants}>
      <div className="text-whatsapp-primaryGreen">{icon}</div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <div className="mt-1 bg-whatsapp-gray rounded-full h-2">
          <motion.div
            className="bg-whatsapp-primaryGreen h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${rate * 10}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <p className="mt-2 text-sm text-whatsapp-disabledGray">{reason}</p>
      </div>
      <span className="text-lg font-semibold text-whatsapp-primaryGreen">
        {rate}/10
      </span>
    </motion.div>
  );
}
