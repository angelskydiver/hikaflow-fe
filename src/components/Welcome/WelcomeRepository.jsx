import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code,
  GitBranch,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import React from 'react';
import { useNavigate } from 'react-router-dom';

const WelcomeRepository = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Code,
      title: 'Smart Code Analysis',
      description:
        'Get detailed insights about your code quality and structure',
    },
    {
      icon: Zap,
      title: 'Automated PR Reviews',
      description: 'Receive intelligent feedback on every pull request',
    },
    {
      icon: Shield,
      title: 'Security Scanning',
      description: 'Identify potential security vulnerabilities early',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-whatsapp-gray via-whatsapp-secondaryGreen/10 to-whatsapp-gray flex items-center justify-center p-6">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-20 -right-20 w-96 h-96 bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute -bottom-20 -left-20 w-80 h-80 bg-gradient-to-tr from-whatsapp-secondaryGreen/15 to-whatsapp-primaryGreen/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.5, 0.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 5,
          }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-12"
        >
          <motion.div
            className="inline-flex items-center gap-3 mb-6"
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className="relative p-4 rounded-2xl bg-gradient-to-br from-whatsapp-primaryGreen/30 to-whatsapp-secondaryGreen/20 border border-whatsapp-primaryGreen/40 shadow-xl">
              <GitBranch className="h-12 w-12 text-whatsapp-primaryGreen" />
              <div className="absolute inset-0 rounded-2xl bg-whatsapp-primaryGreen/20 blur-xl -z-10" />
            </div>
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-8 w-8 text-yellow-400" />
            </motion.div>
          </motion.div>

          <h1 className="text-5xl font-bold text-white mb-4 leading-tight">
            Welcome aboard!
          </h1>
          <p className="text-xl text-gray-200 leading-relaxed max-w-2xl mx-auto">
            Connect your repository and we'll automatically analyze your
            upcoming PRs, providing valuable insights about your code.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="grid md:grid-cols-3 gap-6 mb-12"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
              className="bg-whatsapp-gray/40 backdrop-blur-sm border border-whatsapp-primaryGreen/20 rounded-2xl p-6 hover:border-whatsapp-primaryGreen/40 transition-all duration-300"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <div className="flex flex-col items-center text-center">
                <div className="p-3 rounded-xl bg-whatsapp-primaryGreen/20 mb-4">
                  <feature.icon className="h-6 w-6 text-whatsapp-primaryGreen" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8, ease: 'easeOut' }}
        >
          <motion.button
            onClick={() => navigate('/connect-repository')}
            className="inline-flex items-center gap-3 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-secondaryGreen hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-secondaryGreen/90 px-8 py-4 rounded-full font-semibold text-white shadow-2xl hover:shadow-whatsapp-primaryGreen/25 transition-all duration-300 text-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <GitBranch className="h-6 w-6" />
            <span>Connect Repository</span>
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRight className="h-5 w-5" />
            </motion.div>
          </motion.button>
        </motion.div>

        {/* Floating Elements */}
        <motion.div
          className="absolute top-20 left-10 w-3 h-3 bg-whatsapp-primaryGreen/60 rounded-full"
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-32 right-16 w-2 h-2 bg-whatsapp-secondaryGreen/60 rounded-full"
          animate={{
            y: [0, -15, 0],
            opacity: [0.4, 0.9, 0.4],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        />
      </div>
    </div>
  );
};

export default WelcomeRepository;
