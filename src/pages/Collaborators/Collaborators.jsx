import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import React from 'react';
import { Collaborators as CollaboratorComponent } from '../../components/Collaborators/Collaborators';

const Collaborators = (props) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
        className="bg-gradient-to-r from-whatsapp-secondaryGreen/90 to-whatsapp-secondaryGreen/50 border-b border-whatsapp-gray/20 py-4 px-6 mb-6"
      >
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
            <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <h1 className="text-2xl font-bold text-white">Team Collaborators</h1>
        </div>
      </motion.div>

      {/* Page Content */}
      <div className="max-w-7xl mx-auto px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="bg-gradient-to-b from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/40 rounded-lg border border-whatsapp-gray/20 shadow-lg overflow-hidden"
        >
          <CollaboratorComponent />
        </motion.div>
      </div>
    </motion.div>
  );
};

Collaborators.propTypes = {};

export { Collaborators };
