import { motion } from 'framer-motion';
import {
  CreditCard,
  DollarSign,
  History,
  Receipt,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import React, { useState } from 'react';

const BillingOverviewSkeleton = () => (
  <div className="w-full">
    {/* Header Skeleton */}
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20 animate-pulse" />
        <div className="space-y-2">
          <div className="h-6 w-48 bg-whatsapp-gray/20 rounded animate-pulse" />
          <div className="h-4 w-64 bg-whatsapp-gray/20 rounded animate-pulse" />
        </div>
      </div>
      <div className="h-10 w-24 bg-whatsapp-gray/20 rounded animate-pulse" />
    </div>

    {/* Stats Grid Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-5 flex items-center space-x-4 shadow-md border border-whatsapp-gray/20 animate-pulse"
        >
          <div className="h-12 w-12 rounded-full bg-whatsapp-primaryGreen/20 flex items-center justify-center">
            <div className="h-6 w-6 rounded-full bg-whatsapp-primaryGreen/40" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-6 bg-whatsapp-gray/40 rounded w-16" />
            <div className="h-4 bg-whatsapp-gray/30 rounded w-24" />
          </div>
        </div>
      ))}
    </div>

    {/* Recent Transactions Skeleton */}
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-xl p-6 border border-whatsapp-gray/20 animate-pulse">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
        <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-whatsapp-gray/20 rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

export const BillingOverview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const billingStats = {
    totalSpent: '$1,234.56',
    currentMonth: '$345.67',
    lastMonth: '$234.56',
    nextBillingDate: '2024-03-15',
    paymentMethod: 'Visa ending in 4242',
  };

  const recentTransactions = [
    {
      id: 1,
      date: '2024-02-15',
      description: 'Monthly Subscription',
      amount: '$99.99',
      status: 'completed',
    },
    {
      id: 2,
      date: '2024-02-10',
      description: 'Additional Evaluations',
      amount: '$45.00',
      status: 'completed',
    },
    {
      id: 3,
      date: '2024-02-05',
      description: 'Project Credits',
      amount: '$150.00',
      status: 'completed',
    },
  ];

  const handleRefresh = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  if (isLoading)
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="h-full flex flex-col"
      >
        <BillingOverviewSkeleton />
      </motion.div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
            <DollarSign className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Billing Overview</h2>
            <p className="text-gray-400 text-sm">
              Manage your billing and payments
            </p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleRefresh}
          className="flex items-center gap-2 px-3 py-2 bg-whatsapp-gray/30 hover:bg-whatsapp-gray/50 rounded-md text-gray-300 text-sm transition-colors"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </motion.button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-emerald-500/20 to-emerald-400/5 rounded-lg p-5 border border-whatsapp-gray/30 shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-center mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-emerald-400">
              <DollarSign className="h-5 w-5" />
            </div>
            <h3 className="text-2xl font-bold text-white">
              {billingStats.totalSpent}
            </h3>
          </div>
          <p className="text-gray-300 text-sm">Total Spent</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-blue-500/20 to-blue-400/5 rounded-lg p-5 border border-whatsapp-gray/30 shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-center mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-blue-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="text-2xl font-bold text-white">
              {billingStats.currentMonth}
            </h3>
          </div>
          <p className="text-gray-300 text-sm">This Month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500/20 to-purple-400/5 rounded-lg p-5 border border-whatsapp-gray/30 shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-center mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-purple-400">
              <History className="h-5 w-5" />
            </div>
            <h3 className="text-2xl font-bold text-white">
              {billingStats.lastMonth}
            </h3>
          </div>
          <p className="text-gray-300 text-sm">Last Month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-amber-500/20 to-amber-400/5 rounded-lg p-5 border border-whatsapp-gray/30 shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-center mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-amber-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <h3 className="text-2xl font-bold text-white">
              {billingStats.nextBillingDate}
            </h3>
          </div>
          <p className="text-gray-300 text-sm">Next Billing Date</p>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex-1 bg-whatsapp-gray/50 rounded-xl border border-whatsapp-gray/30 shadow-lg overflow-hidden"
      >
        <div className="p-6 border-b border-whatsapp-gray/30">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
              <Receipt className="h-5 w-5 text-whatsapp-primaryGreen" />
            </div>
            <h3 className="text-xl font-semibold text-white">
              Recent Transactions
            </h3>
          </div>
        </div>
        <div className="overflow-y-auto max-h-[400px]">
          <div className="divide-y divide-whatsapp-gray/30">
            {recentTransactions.map((transaction) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="p-6 hover:bg-whatsapp-gray/30 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">
                      {transaction.description}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {transaction.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-medium">
                      {transaction.amount}
                    </p>
                    <p className="text-emerald-400 text-sm mt-1 capitalize">
                      {transaction.status}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
