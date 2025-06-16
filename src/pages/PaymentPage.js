import { format } from 'date-fns';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CreditCard,
  DollarSign,
  History,
  Loader,
  Package,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { InvoiceModal } from '../components/Modals/InvoiceModal';
import Table from '../components/Table/Table';
import { payInvoice } from '../service/pricingPlansService';
import { useOrganizationStore } from '../store/organization';
import { usePricingPlansStore } from '../store/pricingPlansStore';

const repositoryColumns = [
  {
    header: 'Name',
    accessorKey: 'name',
    cell: ({ row }) => (
      <div className="text-white cursor-pointer transition-colors hover:text-whatsapp-primaryGreen">
        {row.original.name}
      </div>
    ),
  },
  {
    header: 'Evaluations',
    accessorKey: 'evaluations',
  },
  {
    header: 'Types',
    accessorKey: 'evaluationTypes',
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-2">
        {row.original.evaluationTypes?.map((type) => (
          <span
            key={type.type}
            className="px-2 py-1 text-xs font-medium rounded-full bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/20"
          >
            {type.type}: {type.count}
          </span>
        ))}
      </div>
    ),
  },
];

const darkTheme = {
  tableWrapper:
    'overflow-x-auto bg-whatsapp-gray rounded-md overflow-hidden shadow-lg border border-gray-800',
  tableStyle: 'min-w-full divide-y divide-whatsapp-secondaryGreen',
  headerStyle: 'bg-whatsapp-secondaryGreen/30 text-left',
  bodyStyle:
    'bg-whatsapp-gray divide-y divide-gray-700 font-normal text-[14px]',
  rowStyle: 'hover:bg-whatsapp-inputField transition-colors duration-150',
  cellStyle: 'px-6 py-4 whitespace-nowrap text-gray-300',
};

const InvoiceActions = ({ invoice, onRefresh }) => {
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handlePay = async () => {
    try {
      setIsPaying(true);
      setError(null);
      await payInvoice(invoice.id);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {error && <div className="text-red-400 text-xs">{error}</div>}
      {invoice.status === 'PAID' ? (
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-colors flex items-center gap-2"
        >
          <Receipt size={16} />
          View Invoice
        </button>
      ) : (
        <button
          onClick={handlePay}
          disabled={isPaying}
          className="px-4 py-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <CreditCard size={16} />
          Pay Now
          {isPaying && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-4 h-4"
            >
              <Loader size={16} />
            </motion.div>
          )}
        </button>
      )}
      <InvoiceModal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        invoice={invoice}
      />
    </div>
  );
};

const PaymentPageSkeleton = () => (
  <div className="w-full">
    {/* Header Skeleton */}
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20 animate-pulse" />
      <div className="space-y-2">
        <div className="h-6 w-48 bg-whatsapp-gray/20 rounded animate-pulse" />
        <div className="h-4 w-64 bg-whatsapp-gray/20 rounded animate-pulse" />
      </div>
    </div>

    {/* Stats Grid Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-lg p-6 flex items-center space-x-4 shadow-md border border-whatsapp-gray/20 animate-pulse"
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

    {/* Subscription Plan Section Skeleton */}
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-xl p-6 mb-6 border border-whatsapp-gray/20 animate-pulse">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
        <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-whatsapp-gray/20 p-4 rounded-lg">
            <div className="h-4 w-24 bg-whatsapp-gray/30 rounded mb-2" />
            <div className="h-6 w-32 bg-whatsapp-gray/30 rounded" />
          </div>
        ))}
      </div>
    </div>

    {/* Current Month Usage Section Skeleton */}
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-xl p-6 mb-6 border border-whatsapp-gray/20 animate-pulse">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
        <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-whatsapp-gray/20 p-4 rounded-lg">
            <div className="h-4 w-24 bg-whatsapp-gray/30 rounded mb-2" />
            <div className="h-6 w-32 bg-whatsapp-gray/30 rounded" />
          </div>
        ))}
      </div>
    </div>

    {/* Previous Invoices Section Skeleton */}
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

const PaymentPage = () => {
  const { monthlyUsage, previousInvoices, loading, error, fetchMonthlyUsage } =
    usePricingPlansStore();
  const { isAdmin, role } = useOrganizationStore();
  const [hasActiveSubscription, setHasActiveSubscription] = useState(true);

  useEffect(() => {
    const organizationId = localStorage.getItem('organizationId');
    if (!organizationId) {
      console.error('No organization ID found');
      return;
    }
    fetchMonthlyUsage(organizationId);
  }, [fetchMonthlyUsage]);

  useEffect(() => {
    // Check if any subscription is active
    const hasActive = monthlyUsage?.subscription?.status === 'ACTIVE';
    setHasActiveSubscription(hasActive);
  }, [monthlyUsage]);

  const invoiceColumns = [
    {
      header: 'Date',
      accessorKey: 'createdAt',
      cell: ({ row }) => (
        <div className="text-white">
          {format(new Date(row.original.createdAt), 'MMM d, yyyy')}
        </div>
      ),
    },
    {
      header: 'amount',
      accessorKey: 'total',
      cell: ({ row }) => (
        <div className="text-white">
          ${row.original.amount?.toFixed(2) || '0.00'}
        </div>
      ),
    },
    {
      header: 'Total',
      accessorKey: 'total',
      cell: ({ row }) => (
        <div className="text-white">
          ${row.original.total?.toFixed(2) || '0.00'}
        </div>
      ),
    },
    {
      header: 'Discount',
      accessorKey: 'discountAmount',
      cell: ({ row }) => (
        <div className="text-white">
          ${row.original.discountAmount?.toFixed(2) || '0.00'}
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            row.original.status === 'PAID'
              ? 'bg-green-500/10 text-green-400 border-green-500/20'
              : row.original.status === 'PENDING'
              ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
              : 'bg-red-500/10 text-red-400 border-red-500/20'
          } border`}
        >
          {row.original.status || 'unknown'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessorKey: 'actions',
      cell: ({ row }) => {
        const handleRefresh = () => {
          const organizationId = localStorage.getItem('organizationId');
          if (organizationId) {
            fetchMonthlyUsage(organizationId);
          }
        };

        return (
          <InvoiceActions invoice={row.original} onRefresh={handleRefresh} />
        );
      },
    },
  ];

  if (loading)
    return (
      <DashboardLayout>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <PaymentPageSkeleton />
        </motion.div>
      </DashboardLayout>
    );
  if (error)
    return <div className="text-red-400 text-center p-4">Error: {error}</div>;

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-b from-whatsapp-gray to-whatsapp-gray/80 backdrop-blur-sm border-b border-whatsapp-gray/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
                  <DollarSign className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Billing Overview
                  </h2>
                  <p className="text-gray-400 text-sm">
                    Manage your billing and payments
                  </p>
                </div>
              </div>
              {role === 'ADMIN' ? (
                <Link
                  to="/pricing"
                  className="flex items-center gap-2 px-4 py-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-all duration-300"
                >
                  <span>View Pricing Plans</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 max-h-[calc(100vh-7rem)] overflow-y-auto scroll-bar">
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-emerald-500/20 to-emerald-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-emerald-400">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    $
                    {monthlyUsage?.currentMonthUsage?.totalCost?.toFixed(2) ||
                      '0.00'}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Current Month</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-blue-500/20 to-blue-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-blue-400">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {monthlyUsage?.currentMonthUsage?.totalEvaluations || 0}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Total Evaluations</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-purple-500/20 to-purple-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-purple-400">
                    <History className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {monthlyUsage?.subscription?.planType || 'No active plan'}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Current Plan</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-amber-500/20 to-amber-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-amber-400">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {monthlyUsage?.subscription?.endDate
                      ? format(
                          new Date(monthlyUsage.subscription.endDate),
                          'MMM d'
                        )
                      : 'N/A'}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Next Billing Date</p>
              </motion.div>
            </div>

            {/* Subscription Plan Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
                  <Package className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <h3 className="text-xl font-semibold text-white">
                  Current Subscription
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Plan Type</p>
                  <p className="text-lg font-medium text-white">
                    {monthlyUsage?.subscription?.planType || 'No active plan'}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Start Date</p>
                  <p className="text-lg font-medium text-white">
                    {monthlyUsage?.subscription?.startDate
                      ? format(
                          new Date(monthlyUsage.subscription.startDate),
                          'MMM d, yyyy'
                        )
                      : 'N/A'}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">End Date</p>
                  <p className="text-lg font-medium text-white">
                    {monthlyUsage?.subscription?.endDate
                      ? format(
                          new Date(monthlyUsage.subscription.endDate),
                          'MMM d, yyyy'
                        )
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Current Month Usage Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
                  <CreditCard className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <h3 className="text-xl font-semibold text-white">
                  Current Month Usage
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Period</p>
                  <p className="text-lg font-medium text-white">
                    {monthlyUsage?.currentMonthUsage?.startDate
                      ? format(
                          new Date(monthlyUsage.currentMonthUsage.startDate),
                          'MMM d, yyyy'
                        )
                      : 'N/A'}{' '}
                    -{' '}
                    {monthlyUsage?.currentMonthUsage?.endDate
                      ? format(
                          new Date(monthlyUsage.currentMonthUsage.endDate),
                          'MMM d, yyyy'
                        )
                      : 'N/A'}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Total Evaluations</p>
                  <p className="text-lg font-medium text-white">
                    {monthlyUsage?.currentMonthUsage?.totalEvaluations || 0}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Total Cost</p>
                  <p className="text-lg font-medium text-white">
                    $
                    {monthlyUsage?.currentMonthUsage?.totalCost?.toFixed(2) ||
                      '0.00'}
                  </p>
                </div>
              </div>

              {/* Repositories Table */}
              <div className="mt-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-whatsapp-primaryGreen/20">
                    <Building2 className="h-4 w-4 text-whatsapp-primaryGreen" />
                  </div>
                  <h4 className="text-md font-medium text-white">
                    Repositories (
                    {monthlyUsage?.currentMonthUsage?.repositories?.total || 0})
                  </h4>
                </div>
                <div className="space-y-4">
                  {monthlyUsage?.currentMonthUsage?.repositories?.list &&
                  monthlyUsage.currentMonthUsage.repositories.list.length >
                    0 ? (
                    monthlyUsage.currentMonthUsage.repositories.list.map(
                      (repo) => (
                        <motion.div
                          key={repo.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/30 transition-all duration-300"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-medium text-white">
                                {repo.name || 'Unnamed Repository'}
                              </p>
                              <p className="text-sm text-gray-400">
                                {repo.evaluations || 0} evaluations
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-400">
                                {repo.evaluationTypes &&
                                  repo.evaluationTypes.map((type) => (
                                    <span
                                      key={type.type}
                                      className="mr-2 px-2 py-1 rounded-full bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen text-xs"
                                    >
                                      {type.type}: {type.count || 0}
                                    </span>
                                  ))}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )
                    )
                  ) : (
                    <div className="text-center text-gray-400 py-4">
                      No repositories found for this billing period
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Previous Invoices Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
                  <Receipt className="h-5 w-5 text-whatsapp-primaryGreen" />
                </div>
                <h3 className="text-xl font-semibold text-white">
                  Previous Invoices
                </h3>
              </div>
              <Table
                columns={invoiceColumns}
                data={previousInvoices || []}
                theme={darkTheme}
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default PaymentPage;
