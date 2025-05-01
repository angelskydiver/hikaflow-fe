import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';

const SubscriptionAlert = () => {
  const { hasActiveSubscription } = useRepositoryStore();
  const { isAdmin } = useOrganizationStore();

  if (hasActiveSubscription) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-yellow-500/10 border-l-4 border-yellow-500 p-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
          <p className="text-yellow-500">
            Your evaluations are paused due to a pending invoice. Please resolve
            the payment to continue using the service.
          </p>
        </div>
        {isAdmin && (
          <Link
            to="/pricing"
            className="px-4 py-2 bg-yellow-500/20 text-yellow-500 rounded-lg hover:bg-yellow-500/30 transition-colors"
          >
            Resolve Payment
          </Link>
        )}
      </div>
    </motion.div>
  );
};

export default SubscriptionAlert;
