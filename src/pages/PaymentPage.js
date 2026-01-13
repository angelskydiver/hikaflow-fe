import { format } from 'date-fns';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  DollarSign,
  History,
  Loader,
  Package,
  Receipt,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { InvoiceModal } from '../components/Modals/InvoiceModal';
import Table from '../components/Table/Table';
import { Error, Success } from '../config/helpers/toast-helper';
import {
  cancelSubscription,
  getPaymentMethod,
  payInvoice,
  removePaymentMethod,
} from '../service/pricingPlansService';
import { useOrganizationStore } from '../store/organization';
import { usePricingPlansStore } from '../store/pricingPlansStore';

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
    <div className="space-y-6">
      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-xl p-6 border border-whatsapp-gray/20 animate-pulse"
          >
            <div className="flex items-center mb-3">
              <div className="h-10 w-10 rounded-full bg-whatsapp-primaryGreen/20 mr-3" />
              <div className="h-8 w-16 bg-whatsapp-gray/40 rounded" />
            </div>
            <div className="h-4 w-24 bg-whatsapp-gray/30 rounded" />
          </div>
        ))}
      </div>

      {/* Subscription Plan Section Skeleton */}
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg animate-pulse">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
          <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30"
            >
              <div className="h-4 w-24 bg-whatsapp-gray/30 rounded mb-2" />
              <div className="h-6 w-32 bg-whatsapp-gray/30 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Current Month Usage Section Skeleton */}
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg animate-pulse">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
          <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30"
            >
              <div className="h-4 w-24 bg-whatsapp-gray/30 rounded mb-2" />
              <div className="h-6 w-32 bg-whatsapp-gray/30 rounded" />
            </div>
          ))}
        </div>

        {/* Active Members Skeleton */}
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-whatsapp-primaryGreen/20" />
            <div className="h-5 w-40 bg-whatsapp-gray/20 rounded" />
          </div>
          <div className="space-y-4 max-h-[400px] overflow-y-auto scroll-bar">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30"
              >
                <div className="h-5 w-32 bg-whatsapp-gray/30 rounded mb-2" />
                <div className="h-4 w-24 bg-whatsapp-gray/30 rounded mb-1" />
                <div className="h-3 w-40 bg-whatsapp-gray/30 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Previous Invoices Section Skeleton */}
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg animate-pulse">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
          <div className="h-6 w-48 bg-whatsapp-gray/20 rounded" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 bg-whatsapp-gray/20 rounded-lg border border-whatsapp-gray/30"
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);

const PaymentPage = () => {
  const { monthlyUsage, previousInvoices, loading, error, fetchMonthlyUsage } =
    usePricingPlansStore();
  const { role } = useOrganizationStore();
  const [savedPaymentMethod, setSavedPaymentMethod] = useState(null);
  const [loadingPaymentMethod, setLoadingPaymentMethod] = useState(true);
  const [showRemoveCardModal, setShowRemoveCardModal] = useState(false);
  const [showCancelSubscriptionModal, setShowCancelSubscriptionModal] =
    useState(false);
  const [removingCard, setRemovingCard] = useState(false);
  const [cancellingSubscription, setCancellingSubscription] = useState(false);

  useEffect(() => {
    const organizationId = localStorage.getItem('organizationId');
    if (!organizationId) {
      console.error('No organization ID found');
      return;
    }
    fetchMonthlyUsage(organizationId);

    // Fetch saved payment method
    const fetchPaymentMethod = async () => {
      try {
        setLoadingPaymentMethod(true);
        const paymentMethodData = await getPaymentMethod(organizationId);
        if (paymentMethodData?.hasPaymentMethod) {
          setSavedPaymentMethod(paymentMethodData.paymentMethod);
        }
      } catch (err) {
        console.error('Failed to fetch payment method:', err);
      } finally {
        setLoadingPaymentMethod(false);
      }
    };

    fetchPaymentMethod();
  }, [fetchMonthlyUsage]);

  // Handler for removing payment method
  const handleRemovePaymentMethod = async (cancelSub = false) => {
    const organizationId = localStorage.getItem('organizationId');
    if (!organizationId) {
      Error('No organization ID found');
      return;
    }

    try {
      setRemovingCard(true);
      await removePaymentMethod(organizationId, cancelSub);

      // Success - payment method removed
      setSavedPaymentMethod(null);
      setShowRemoveCardModal(false);

      if (cancelSub) {
        Success('Payment method removed and subscription cancelled');
      } else {
        // Check if there's an active subscription
        const hasActiveSubscription =
          monthlyUsage?.subscription?.planType &&
          monthlyUsage.subscription.planType !== 'TRIAL';
        if (hasActiveSubscription) {
          Success(
            'Payment method removed. Your subscription will not renew automatically when it ends.'
          );
        } else {
          Success('Payment method removed successfully');
        }
      }

      // Refresh monthly usage to update subscription status
      fetchMonthlyUsage(organizationId);

      // Refresh payment method
      const paymentMethodData = await getPaymentMethod(organizationId);
      if (paymentMethodData?.hasPaymentMethod) {
        setSavedPaymentMethod(paymentMethodData.paymentMethod);
      } else {
        setSavedPaymentMethod(null);
      }
    } catch (err) {
      Error(err.response?.data?.message || 'Failed to remove payment method');
    } finally {
      setRemovingCard(false);
    }
  };

  // Handler for canceling subscription
  const handleCancelSubscription = async (immediate = false) => {
    const subscriptionId =
      monthlyUsage?.subscription?.id || localStorage.getItem('subscriptionId');
    if (!subscriptionId) {
      Error('No subscription ID found');
      return;
    }

    try {
      setCancellingSubscription(true);
      await cancelSubscription(subscriptionId, immediate);
      Success(
        immediate
          ? 'Subscription cancelled immediately'
          : 'Subscription will be cancelled at the end of the current period'
      );
      setShowCancelSubscriptionModal(false);

      // Refresh monthly usage to update subscription status
      const organizationId = localStorage.getItem('organizationId');
      if (organizationId) {
        fetchMonthlyUsage(organizationId);
      }
    } catch (err) {
      Error(err.response?.data?.message || 'Failed to cancel subscription');
    } finally {
      setCancellingSubscription(false);
    }
  };

  const memberSummary = monthlyUsage?.currentMonthUsage?.members;
  const activeMembers = memberSummary?.total || 0;
  const membersList = memberSummary?.list || [];
  const totalEvaluations = Number(
    monthlyUsage?.currentMonthUsage?.totalEvaluations || 0
  );
  const totalCostValue = Number(
    monthlyUsage?.currentMonthUsage?.totalCost || 0
  );
  const formattedTotalCost = totalCostValue.toFixed(2);
  const memberCost =
    monthlyUsage?.currentMonthUsage?.costBreakdown?.memberCost || 0;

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
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {/* Sticky Header Skeleton */}
          <div className="sticky top-0 z-10 bg-gradient-to-b from-whatsapp-gray to-whatsapp-gray/80 backdrop-blur-sm border-b border-whatsapp-gray/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20 animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-6 w-48 bg-whatsapp-gray/20 rounded animate-pulse" />
                    <div className="h-4 w-64 bg-whatsapp-gray/20 rounded animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Content Skeleton */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 max-h-[calc(100vh-7rem)] overflow-y-auto scroll-bar">
            <PaymentPageSkeleton />
          </div>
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
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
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
                    ${formattedTotalCost}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Current Month Spend</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-blue-500/20 to-blue-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-blue-400">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {activeMembers}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Active Members</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-purple-500/20 to-purple-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-purple-400">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {totalEvaluations}
                  </h3>
                </div>
                <p className="text-gray-300 text-sm">Total Evaluations</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-amber-500/20 to-amber-400/5 rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-gray/20 mr-3 text-amber-400">
                    <History className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Unlimited</h3>
                </div>
                <p className="text-gray-300 text-sm">
                  PR analyses & AI assistance included
                </p>
              </motion.div>
            </div>

            {/* Subscription Plan Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
                    <Package className="h-5 w-5 text-whatsapp-primaryGreen" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    Current Subscription
                  </h3>
                </div>
                {monthlyUsage?.subscription?.planType &&
                  monthlyUsage.subscription.planType !== 'TRIAL' &&
                  role === 'ADMIN' && (
                    <button
                      onClick={() => setShowCancelSubscriptionModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all duration-300 border border-red-500/20"
                    >
                      <X size={16} />
                      Cancel Subscription
                    </button>
                  )}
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

            {/* Saved Payment Method Section */}
            {!loadingPaymentMethod && savedPaymentMethod && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30 shadow-lg"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
                    <CreditCard className="h-5 w-5 text-whatsapp-primaryGreen" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    Saved Payment Method
                  </h3>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-6 rounded-lg border border-whatsapp-gray/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-whatsapp-primaryGreen/10 border border-whatsapp-primaryGreen/20">
                        <CreditCard className="h-6 w-6 text-whatsapp-primaryGreen" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-white">
                          {savedPaymentMethod.card.maskedNumber}
                        </p>
                        <p className="text-sm text-gray-400">
                          {savedPaymentMethod.card.brand.toUpperCase()} •
                          Expires {savedPaymentMethod.card.expiryDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="px-3 py-1 bg-green-500/10 text-green-400 rounded-full text-xs font-medium border border-green-500/20">
                        Active
                      </div>
                      {role === 'ADMIN' && (
                        <button
                          onClick={() => {
                            setShowRemoveCardModal(true);
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all duration-300 border border-red-500/20 text-sm"
                          title="Detach payment method"
                        >
                          <Trash2 size={14} />
                          Detach
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-4">
                    This card will be used for automatic payments and future
                    invoices.
                  </p>
                </div>
              </motion.div>
            )}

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
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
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
                  <p className="text-sm text-gray-400">Active Members</p>
                  <p className="text-lg font-medium text-white">
                    {activeMembers}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Total Evaluations</p>
                  <p className="text-lg font-medium text-white">
                    {totalEvaluations}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30">
                  <p className="text-sm text-gray-400">Total Cost</p>
                  <p className="text-lg font-medium text-white">
                    ${formattedTotalCost}
                  </p>
                </div>
              </div>

              {/* Active Members */}
              <div className="mt-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-whatsapp-primaryGreen/20">
                    <Users className="h-4 w-4 text-whatsapp-primaryGreen" />
                  </div>
                  <h4 className="text-md font-medium text-white">
                    Active Members ({activeMembers})
                  </h4>
                </div>
                <div className="space-y-4 max-h-[400px] overflow-y-auto scroll-bar">
                  {membersList.length > 0 ? (
                    membersList.map((member) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/30 transition-all duration-300"
                      >
                        <div>
                          <p className="font-medium text-white">
                            {member.name || 'Member'}
                          </p>
                          <p className="text-sm text-gray-400">
                            Role: {member.role || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Active for {member.activeDays} day
                            {member.activeDays === 1 ? '' : 's'} this period
                          </p>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center text-gray-400 py-4">
                      No active members found for this billing period
                    </div>
                  )}
                </div>
              </div>

              {/* Evaluation Activity */}
              {/* <div className="mt-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-whatsapp-primaryGreen/20">
                    <Building2 className="h-4 w-4 text-whatsapp-primaryGreen" />
                  </div>
                  <h4 className="text-md font-medium text-white">
                    Evaluation Activity (
                    {monthlyUsage?.currentMonthUsage?.repositories?.total || 0})
                  </h4>
                </div>
                <p className="text-sm text-gray-400 mb-4">
                  All PR analyses and assistant questions are included in your
                  per-user pricing. These metrics are informational only.
                </p>
                <div className="space-y-4">
                  {repositoryUsage.length > 0 ? (
                    repositoryUsage.map((repo) => (
                      <motion.div
                        key={repo.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/30 transition-all duration-300"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <p className="font-medium text-white">
                              {repo.name || 'Unnamed Repository'}
                            </p>
                            <p className="text-sm text-gray-400">
                              {repo.evaluations || 0} evaluations • Connected for{' '}
                              {repo.connectedDays} day
                              {repo.connectedDays === 1 ? '' : 's'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-400">
                              Unlimited usage included
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {repo.evaluations || 0} total interactions this
                              period
                            </p>
                          </div>
                        </div>
                        {repo.evaluationTypes?.length ? (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {repo.evaluationTypes.map((type) => (
                              <span
                                key={`${repo.id}-${type.type}`}
                                className="px-2 py-1 text-xs font-medium rounded-full bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/20"
                              >
                                {type.type}: {type.count}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center text-gray-400 py-4">
                      No evaluation activity recorded for this billing period
                    </div>
                  )}
                </div>
              </div> */}
            </motion.div>

            {/* Queued Subscriptions Section */}
            {monthlyUsage?.queuedSubscriptions?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65 }}
                className="bg-gradient-to-br from-yellow-500/20 to-yellow-500/10 backdrop-blur-sm rounded-xl p-6 border border-yellow-500/30 shadow-lg"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-yellow-500/20">
                    <Package className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      Upcoming Subscription Changes
                    </h3>
                    <p className="text-sm text-gray-400">
                      These changes will activate when your current subscription
                      ends
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  {monthlyUsage.queuedSubscriptions.map((queue) => (
                    <motion.div
                      key={queue.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-4 rounded-lg border border-yellow-500/30"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-white">
                            {queue.pricingPlan.name}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">
                            {queue.pricingPlan.projectBasePrice
                              ? `$${queue.pricingPlan.projectBasePrice}/project per month`
                              : `$${
                                  queue.pricingPlan.basePrice || 0
                                }/user per month`}
                          </p>
                          {queue.scheduledStartDate && (
                            <p className="text-xs text-yellow-400 mt-2">
                              Scheduled to start:{' '}
                              {format(
                                new Date(queue.scheduledStartDate),
                                'MMM d, yyyy'
                              )}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-xs font-medium border border-yellow-500/20">
                            Queued
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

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

      {/* Remove Payment Method Modal */}
      {showRemoveCardModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-whatsapp-gray rounded-xl p-6 border border-whatsapp-gray/30 shadow-xl max-w-md w-full"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500/20">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">
                Detach Payment Method
              </h3>
            </div>

            <div className="space-y-4">
              {monthlyUsage?.subscription?.planType &&
              monthlyUsage.subscription.planType !== 'TRIAL' ? (
                <>
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                    <p className="text-yellow-400 text-sm font-medium mb-2">
                      ⚠️ Active Subscription Detected
                    </p>
                    <p className="text-gray-300 text-sm">
                      You have an active subscription that ends on{' '}
                      {monthlyUsage?.subscription?.endDate
                        ? format(
                            new Date(monthlyUsage.subscription.endDate),
                            'MMM d, yyyy'
                          )
                        : 'the end date'}
                      . Removing your payment method will prevent automatic
                      renewal.
                    </p>
                  </div>
                  <p className="text-gray-300 text-sm">
                    Choose an option below:
                  </p>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        setShowRemoveCardModal(false);
                      }}
                      className="flex-1 px-4 py-2 bg-whatsapp-gray/50 text-gray-300 rounded-lg hover:bg-whatsapp-gray/70 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleRemovePaymentMethod(false)}
                      disabled={removingCard}
                      className="flex-1 px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-lg hover:bg-yellow-500/20 transition-colors border border-yellow-500/20 disabled:opacity-50"
                    >
                      {removingCard ? (
                        <Loader className="animate-spin mx-auto" size={16} />
                      ) : (
                        'Remove Only'
                      )}
                    </button>
                    <button
                      onClick={() => handleRemovePaymentMethod(true)}
                      disabled={removingCard}
                      className="flex-1 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors border border-red-500/20 disabled:opacity-50"
                    >
                      {removingCard ? (
                        <Loader className="animate-spin mx-auto" size={16} />
                      ) : (
                        'Remove & Cancel'
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-gray-300">
                    Are you sure you want to detach this payment method? You
                    will need to add a new payment method for future invoices.
                  </p>
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => {
                        setShowRemoveCardModal(false);
                      }}
                      className="flex-1 px-4 py-2 bg-whatsapp-gray/50 text-gray-300 rounded-lg hover:bg-whatsapp-gray/70 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleRemovePaymentMethod(false)}
                      disabled={removingCard}
                      className="flex-1 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors border border-red-500/20 disabled:opacity-50"
                    >
                      {removingCard ? (
                        <Loader className="animate-spin mx-auto" size={16} />
                      ) : (
                        'Detach'
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Cancel Subscription Modal */}
      {showCancelSubscriptionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-whatsapp-gray rounded-xl p-6 border border-whatsapp-gray/30 shadow-xl max-w-md w-full"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500/20">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">
                Cancel Subscription
              </h3>
            </div>

            <div className="space-y-4">
              <p className="text-gray-300">
                How would you like to cancel your subscription?
              </p>
              <div className="bg-whatsapp-gray/50 p-4 rounded-lg border border-whatsapp-gray/30 space-y-2">
                <p className="text-sm font-medium text-white">
                  End of Period (Recommended)
                </p>
                <p className="text-xs text-gray-400">
                  Your subscription will remain active until{' '}
                  {monthlyUsage?.subscription?.endDate
                    ? format(
                        new Date(monthlyUsage.subscription.endDate),
                        'MMM d, yyyy'
                      )
                    : 'the end date'}
                  . You'll keep access until then.
                </p>
              </div>
              <div className="bg-whatsapp-gray/50 p-4 rounded-lg border border-whatsapp-gray/30 space-y-2">
                <p className="text-sm font-medium text-white">
                  Immediate Cancellation
                </p>
                <p className="text-xs text-gray-400">
                  Your subscription will be cancelled immediately. You'll lose
                  access right away. A final invoice will be generated for the
                  period used.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowCancelSubscriptionModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-whatsapp-gray/50 text-gray-300 rounded-lg hover:bg-whatsapp-gray/70 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleCancelSubscription(false)}
                  disabled={cancellingSubscription}
                  className="flex-1 px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-lg hover:bg-yellow-500/20 transition-colors border border-yellow-500/20 disabled:opacity-50"
                >
                  {cancellingSubscription ? (
                    <Loader className="animate-spin mx-auto" size={16} />
                  ) : (
                    'End of Period'
                  )}
                </button>
                <button
                  onClick={() => handleCancelSubscription(true)}
                  disabled={cancellingSubscription}
                  className="flex-1 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors border border-red-500/20 disabled:opacity-50"
                >
                  {cancellingSubscription ? (
                    <Loader className="animate-spin mx-auto" size={16} />
                  ) : (
                    'Immediate'
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default PaymentPage;
