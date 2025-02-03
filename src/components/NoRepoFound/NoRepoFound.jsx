import { motion } from 'framer-motion';
import { GitBranch, Rocket, Stars } from 'lucide-react';
import { useModalStore } from '../../store/modal';
import { useOrganizationStore } from '../../store/organization';

const NoRepoFound = () => {
  let { handleRegisterRepositoryModal, handleCreateOrganizationModal } =
    useModalStore();
  let { isAdmin } = useOrganizationStore();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[400px] rounded-lg p-8 shadow-lg"
    >
      <div className="flex justify-center items-center mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 20,
            repeat: Number.POSITIVE_INFINITY,
            ease: 'linear',
          }}
        >
          <Stars size={64} className="text-whatsapp-primaryGreen" />
        </motion.div>
        <Rocket size={80} className="text-whatsapp-primaryGreen mx-4" />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 20,
            repeat: Number.POSITIVE_INFINITY,
            ease: 'linear',
          }}
        >
          <GitBranch size={64} className="text-whatsapp-primaryGreen" />
        </motion.div>
      </div>
      <h2 className="text-3xl font-bold mb-4 text-whatsapp-primaryGreen text-center">
        Welcome aboard!
      </h2>
      <p className="text-whatsapp-disabledGray text-center mb-8 max-w-md text-lg">
        Connect your repository and we'll automatically analyze your upcoming
        PRs, providing valuable insights about your code.
      </p>
      {isAdmin ? (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleRegisterRepositoryModal(true)}
          className="bg-whatsapp-primaryGreen text-white font-semibold py-3 px-6 rounded-full text-lg shadow-md hover:bg-whatsapp-primaryGreenDarkShade transition-colors duration-300"
        >
          Connect Repository
        </motion.button>
      ) : (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleCreateOrganizationModal(true)}
          className="bg-whatsapp-primaryGreen text-white font-semibold py-3 px-6 rounded-full text-lg shadow-md hover:bg-whatsapp-primaryGreenDarkShade transition-colors duration-300"
        >
          Create Organization
        </motion.button>
      )}
    </motion.div>
  );
};

export default NoRepoFound;
