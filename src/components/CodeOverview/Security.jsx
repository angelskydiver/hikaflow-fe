import { motion } from 'framer-motion';
import { CheckSquare, Lock, Shield } from 'lucide-react';

export function SecurityIssues({ issues }) {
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
        Security Issues
      </h2>
      <motion.div className="space-y-4" variants={containerVariants}>
        <SecurityItem
          icon={<Shield className="w-6 h-6" />}
          title="Code Security"
          rate={issues.codeSecurity.rate}
          reason={issues.codeSecurity.reason}
          variants={itemVariants}
        />
        <SecurityItem
          icon={<Lock className="w-6 h-6" />}
          title="Encryption Strength"
          rate={issues.encryptionStrength.rate}
          reason={issues.encryptionStrength.reason}
          variants={itemVariants}
        />
        <SecurityItem
          icon={<CheckSquare className="w-6 h-6" />}
          title="Input Validation"
          rate={issues.inputValidation.rate}
          reason={issues.inputValidation.reason}
          variants={itemVariants}
        />
      </motion.div>
    </motion.div>
  );
}

function SecurityItem({ icon, title, rate, reason, variants }) {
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
