import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  CreditCard,
  FolderGit2,
  Info,
  Loader,
  Package,
  Star,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import config from '../config';
import { Error, Success } from '../config/helpers/toast-helper';
import { GetOrganizationMembers } from '../service/organization';
import {
  cancelSubscription,
  createPaymentMethod,
  createSubscription,
  generateImmediateInvoice,
  getMonthlyUsage,
  getPaymentMethod,
  payInvoice,
} from '../service/pricingPlansService';
import { AccountRepositories } from '../service/repository';
import { usePricingPlansStore } from '../store/pricingPlansStore';

let currentEnv = window.location.hostname === 'localhost' ? 'DEV' : 'PROD';
const stripePromise = loadStripe(config[currentEnv].STRIPE_PUBLIC_KEY);

const steps = [
  { id: 'select-plan', name: 'Select Plan' },
  { id: 'payment', name: 'Payment' },
  { id: 'confirmation', name: 'Confirmation' },
];

// Company recommendations based on plan type
const getCompanyRecommendation = (planType) => {
  switch (planType) {
    case 'BASIC':
      return {
        title: 'Perfect for Small Teams',
        description: 'Ideal for startups and small teams with 1-5 repositories',
        features: [
          'Up to 5 repositories',
          '10-20 PRs per month',
          'Basic AI assistance',
        ],
        teamSize: '1-10 developers',
        icon: Users,
      };
    case 'STANDARD':
      return {
        title: 'Great for Growing Companies',
        description: 'Best for mid-sized teams with 5-15 repositories',
        features: [
          'Up to 15 repositories',
          '50-100 PRs per month',
          'Enhanced AI support',
        ],
        teamSize: '10-50 developers',
        icon: Building2,
      };
    case 'PREMIUM':
      return {
        title: 'Enterprise Solution',
        description: 'Perfect for large organizations with 15+ repositories',
        features: [
          'Unlimited repositories',
          '100+ PRs per month',
          'Priority AI assistance',
        ],
        teamSize: '50+ developers',
        icon: Star,
      };
    default:
      return null;
  }
};

const PLAN_MEMBER_BOUNDS = {
  BASIC: { min: 1, max: 49, label: '1-49 users' },
  STANDARD: { min: 50, max: 150, label: '50-150 users' },
  PREMIUM: { min: 151, max: Infinity, label: '151+ users' },
};

const getPlanBounds = (planType) => PLAN_MEMBER_BOUNDS[planType] || null;

const formatBoundsLabel = (bounds) => {
  if (!bounds) return '';
  if (bounds.max === Infinity) {
    return `${bounds.min}+ users`;
  }
  return `${bounds.min}-${bounds.max} users`;
};

const isMemberCountWithinBounds = (planType, memberCount) => {
  const bounds = getPlanBounds(planType);
  if (!bounds) return true;
  const upper = bounds.max === Infinity ? Number.POSITIVE_INFINITY : bounds.max;
  return memberCount >= bounds.min && memberCount <= upper;
};

const CheckoutForm = ({
  plan,
  onSuccess,
  memberCount,
  projectCount,
  savedPaymentMethod,
  pricingModelType,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [useSavedCard, setUseSavedCard] = useState(!!savedPaymentMethod);

  // Calculate estimated total based on pricing model
  const isProjectBased =
    pricingModelType === 'PROJECT_BASED' ||
    plan?.pricingModelType === 'PROJECT_BASED';
  const unitPrice = isProjectBased
    ? plan?.projectBasePrice || 0
    : plan?.basePrice || 0;
  const unitCount = isProjectBased ? projectCount || 0 : memberCount || 0;
  const estimatedTotal = unitPrice * Math.max(unitCount, 0);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe) return;

    setProcessing(true);
    setError(null);

    try {
      let paymentMethodId;

      if (useSavedCard && savedPaymentMethod) {
        // Use saved payment method
        paymentMethodId = savedPaymentMethod.id;
      } else {
        // Create new payment method
        if (!elements) {
          setError('Please enter card details');
          setProcessing(false);
          return;
        }

        const { error: stripeError, paymentMethod } =
          await stripe.createPaymentMethod({
            type: 'card',
            card: elements.getElement(CardElement),
          });

        if (stripeError) {
          setError(stripeError.message);
          setProcessing(false);
          return;
        }

        paymentMethodId = paymentMethod.id;
      }

      await onSuccess(paymentMethodId);
      setProcessing(false);
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/40 to-whatsapp-gray/20 p-6 rounded-xl border border-whatsapp-gray/30 shadow-lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-gray-400">
              {isProjectBased ? 'Active Projects' : 'Active Members'}
            </p>
            <p className="text-xl font-semibold text-white">{unitCount || 0}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">
              {isProjectBased ? 'Price per Project' : 'Price per User'}
            </p>
            <p className="text-xl font-semibold text-white">
              ${Number(unitPrice).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Estimated Monthly Total</p>
            <p className="text-xl font-semibold text-whatsapp-primaryGreen">
              ${estimatedTotal.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Saved Payment Method Option */}
      {savedPaymentMethod && (
        <div className="bg-gradient-to-br from-whatsapp-primaryGreen/10 to-whatsapp-primaryGreen/5 p-6 rounded-xl border border-whatsapp-primaryGreen/20 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="useSavedCard"
                checked={useSavedCard}
                onChange={(e) => setUseSavedCard(e.target.checked)}
                className="w-5 h-5 rounded border-whatsapp-primaryGreen/30 bg-whatsapp-gray/50 text-whatsapp-primaryGreen focus:ring-whatsapp-primaryGreen focus:ring-2"
              />
              <label
                htmlFor="useSavedCard"
                className="text-white font-medium cursor-pointer"
              >
                Use saved payment method
              </label>
            </div>
          </div>
          {useSavedCard && (
            <div className="bg-whatsapp-gray/30 p-4 rounded-lg border border-whatsapp-primaryGreen/20">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-whatsapp-primaryGreen" />
                <div>
                  <p className="text-white font-semibold">
                    {savedPaymentMethod.card.maskedNumber}
                  </p>
                  <p className="text-sm text-gray-400">
                    {savedPaymentMethod.card.brand.toUpperCase()} • Expires{' '}
                    {savedPaymentMethod.card.expiryDate}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Card Input - Only show if not using saved card */}
      {!useSavedCard && (
        <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-6 rounded-xl border border-whatsapp-gray/30 shadow-lg">
          <p className="text-sm text-gray-400 mb-3">Enter new card details</p>
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#fff',
                  '::placeholder': {
                    color: '#6b7280',
                  },
                  iconColor: '#25D366',
                },
              },
            }}
          />
        </div>
      )}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-400 text-sm bg-red-900/20 p-3 rounded-lg border border-red-900/30"
        >
          {error}
        </motion.div>
      )}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={
          (!stripe && !useSavedCard) ||
          processing ||
          unitCount <= 0 ||
          (useSavedCard && !savedPaymentMethod)
        }
        className="w-full bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen py-3 px-6 rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            Processing
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <Loader size={16} />
            </motion.div>
          </>
        ) : (
          <>
            <span>
              {useSavedCard && savedPaymentMethod
                ? 'Activate Plan with Saved Card'
                : 'Activate Plan'}
            </span>
            <ArrowRight size={16} />
          </>
        )}
      </motion.button>
    </form>
  );
};

const InvoiceStatusBadge = ({ status }) => {
  const statusColors = {
    PAID: 'bg-green-500/10 text-green-400 border-green-500/20',
    PENDING: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    FAILED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColors[status]}`}
    >
      {status}
    </span>
  );
};

const InvoiceSkeleton = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-4 bg-whatsapp-gray/20 rounded w-3/4"></div>
    <div className="h-4 bg-whatsapp-gray/20 rounded w-1/2"></div>
    <div className="h-4 bg-whatsapp-gray/20 rounded w-2/3"></div>
  </div>
);

const InvoiceItem = ({ invoice, onPayInvoice }) => {
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState(null);

  const handlePay = async () => {
    try {
      setIsPaying(true);
      setError(null);
      await onPayInvoice(invoice.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="bg-whatsapp-secondaryGreen/80 backdrop-blur-sm rounded-xl p-6 border border-whatsapp-gray/30">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Invoice #{invoice.invoiceNumber}
          </h3>
          <p className="text-sm text-gray-400 mt-1">{invoice.description}</p>
        </div>
        <InvoiceStatusBadge status={invoice.status} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-400">Amount</p>
          <p className="text-white font-medium">${invoice.amount.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Tax</p>
          <p className="text-white font-medium">${invoice.tax.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Total</p>
          <p className="text-white font-medium">${invoice.total.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Due Date</p>
          <p className="text-white font-medium">
            {new Date(invoice.dueDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      {error && <div className="text-red-400 text-sm mb-4">{error}</div>}

      <div className="flex justify-end gap-2">
        {invoice.status === 'PAID' ? (
          <button
            onClick={() =>
              window.open(`/billing/invoices/${invoice.id}/view`, '_blank')
            }
            className="px-4 py-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-colors"
          >
            View Invoice
          </button>
        ) : invoice.status === 'PENDING' ? (
          <button
            onClick={handlePay}
            disabled={isPaying}
            className="px-4 py-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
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
        ) : null}
      </div>
    </div>
  );
};

const PricingCard = ({
  plan,
  isSelected,
  onSelect,
  isPopular = false,
  memberCount = 0,
  projectCount = 0,
  bounds,
  isCurrentPlan = false,
  isQueuedPlan = false,
  queuedStartDate = null,
  pricingModelType = 'USER_BASED',
}) => {
  const recommendation = getCompanyRecommendation(plan.planType);
  const RecommendationIcon = recommendation?.icon || Building2;
  const [showTooltip, setShowTooltip] = useState(false);

  // Determine if this is a project-based plan
  const isProjectBased =
    plan.pricingModelType === 'PROJECT_BASED' ||
    pricingModelType === 'PROJECT_BASED';
  const unitCount = isProjectBased ? projectCount : memberCount;
  const unitPrice = isProjectBased
    ? plan.projectBasePrice || 0
    : plan.basePrice || 0;

  // For project-based plans, don't check bounds (always allow selection)
  // For user-based plans, check if member count is within bounds
  const withinRange = isProjectBased
    ? true // Always allow project-based plan selection
    : !bounds
    ? true
    : isMemberCountWithinBounds(plan.planType, unitCount);
  const estimatedTotal = unitCount > 0 ? unitPrice * unitCount : 0;

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      className={`relative bg-gradient-to-br from-whatsapp-secondaryGreen/90 to-whatsapp-gray/80 backdrop-blur-sm rounded-3xl p-8 border-2 ${
        isSelected
          ? 'border-whatsapp-primaryGreen shadow-2xl shadow-whatsapp-primaryGreen/20'
          : isCurrentPlan
          ? 'border-blue-500/60 shadow-xl shadow-blue-500/10'
          : isPopular
          ? 'border-whatsapp-primaryGreen/60 shadow-xl shadow-whatsapp-primaryGreen/10'
          : 'border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/40'
      } transition-all duration-500 overflow-hidden`}
      style={{ marginTop: isPopular ? '20px' : '0px' }}
    >
      {/* Current Plan Badge */}
      {isCurrentPlan && (
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="bg-blue-500 text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-2">
            <Check size={14} />
            <span>Current Plan</span>
          </div>
        </div>
      )}

      {/* Queued Plan Badge */}
      {isQueuedPlan && !isCurrentPlan && (
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="bg-yellow-500 text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-2">
            <Package size={14} />
            <span>Queued for Next Cycle</span>
          </div>
        </div>
      )}

      {/* Popular Badge */}
      {isPopular && !isCurrentPlan && (
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-gradient-to-r from-whatsapp-primaryGreen to-green-400 text-white px-6 py-2 rounded-full text-sm font-semibold flex items-center gap-2 shadow-lg">
            <Zap size={14} />
            Most Popular
          </div>
        </div>
      )}

      {/* Info Icon with Tooltip */}
      <div className="absolute top-4 right-4">
        <div className="relative">
          <motion.div
            className="p-2 bg-whatsapp-primaryGreen/10 rounded-full cursor-pointer hover:bg-whatsapp-primaryGreen/20 transition-colors"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            whileHover={{ scale: 1.1 }}
          >
            <Info className="w-4 h-4 text-whatsapp-primaryGreen" />
          </motion.div>

          {/* Tooltip */}
          <AnimatePresence>
            {showTooltip && recommendation && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 10 }}
                transition={{ duration: 0.2 }}
                className="absolute top-12 right-0 w-72 bg-whatsapp-gray/95 backdrop-blur-sm rounded-2xl p-4 border border-whatsapp-primaryGreen/30 shadow-xl z-20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <RecommendationIcon className="w-4 h-4 text-whatsapp-primaryGreen" />
                  <h4 className="font-semibold text-whatsapp-primaryGreen text-sm">
                    {recommendation.title}
                  </h4>
                </div>
                <p className="text-gray-300 text-xs mb-2">
                  {recommendation.description}
                </p>
                <div className="text-xs text-whatsapp-primaryGreen font-medium mb-2">
                  Team Size: {recommendation.teamSize}
                </div>
                <div className="space-y-1">
                  {recommendation.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-xs text-gray-300"
                    >
                      <Check className="w-3 h-3 text-whatsapp-primaryGreen flex-shrink-0" />
                      {feature}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Plan Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div
            className={`p-3 rounded-2xl ${
              isPopular
                ? 'bg-whatsapp-primaryGreen/20 shadow-lg'
                : 'bg-whatsapp-primaryGreen/10'
            }`}
          >
            <Package className="w-8 h-8 text-whatsapp-primaryGreen" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">{plan.name}</h3>
            <p className="text-sm text-gray-400 capitalize">
              {plan.planType.toLowerCase()} Plan
            </p>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="space-y-6 mb-8">
        {!isProjectBased && (
          <div className="bg-whatsapp-gray/30 p-4 rounded-xl border border-whatsapp-gray/40">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-400">
                Recommended Team Size
              </p>
              {bounds ? (
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    withinRange
                      ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}
                >
                  {withinRange ? 'Within range' : 'Outside range'}
                </span>
              ) : null}
            </div>
            <p className="text-lg font-semibold text-white">
              {bounds ? formatBoundsLabel(bounds) : 'Flexible'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Current active members: {memberCount}
            </p>
          </div>
        )}

        {isProjectBased && (
          <div className="bg-whatsapp-gray/30 p-4 rounded-xl border border-whatsapp-gray/40">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-400">
                Active Projects
              </p>
            </div>
            <p className="text-lg font-semibold text-white">
              {projectCount} project{projectCount === 1 ? '' : 's'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {projectCount === 0
                ? 'Add projects to your organization to get started'
                : `Each project includes ${
                    plan.prAnalysisQuota || 0
                  } PR analyses and ${
                    plan.assistantQuota || 0
                  } assistant questions per month`}
            </p>
          </div>
        )}

        {/* Base Price */}
        <div className="bg-gradient-to-r from-whatsapp-gray/40 to-whatsapp-gray/20 p-6 rounded-2xl border border-whatsapp-gray/30">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-400">
              {isProjectBased ? 'Price Per Project' : 'Price Per User'}
            </p>
            {isProjectBased ? (
              <FolderGit2 className="w-4 h-4 text-whatsapp-primaryGreen" />
            ) : (
              <Package className="w-4 h-4 text-whatsapp-primaryGreen" />
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              ${Number(unitPrice).toFixed(2)}
            </span>
            <span className="text-sm text-gray-400">
              {isProjectBased ? '/project/month' : '/user/month'}
            </span>
          </div>
          {unitCount > 0 && (
            <p className="text-sm text-gray-400 mt-3">
              Estimated monthly total:{' '}
              <span className="text-whatsapp-primaryGreen font-semibold">
                ${estimatedTotal.toFixed(2)}
              </span>{' '}
              for {unitCount} {isProjectBased ? 'project' : 'user'}
              {unitCount === 1 ? '' : 's'}
            </p>
          )}
        </div>

        {/* Project-based plan features */}
        {isProjectBased && (
          <div className="bg-gradient-to-r from-amber-500/10 to-amber-400/5 p-6 rounded-2xl border border-amber-500/20">
            <div className="flex items-center gap-3 mb-2">
              <Info className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium text-amber-400">
                Project-Based Plan Features
              </span>
            </div>
            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <Check className="w-3 h-3 text-green-400 flex-shrink-0" />
                <span>
                  {plan.prAnalysisQuota || 0} PR analyses per project/month
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3 h-3 text-green-400 flex-shrink-0" />
                <span>
                  {plan.assistantQuota || 0} assistant questions per
                  project/month
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Info className="w-3 h-3 text-amber-400 flex-shrink-0" />
                <span className="text-amber-300">
                  No weekly reports or collaborator analysis
                </span>
              </div>
            </div>
          </div>
        )}

        {/* User-based plan features */}
        {!isProjectBased && (
          <div className="bg-gradient-to-r from-whatsapp-primaryGreen/10 to-whatsapp-primaryGreen/5 p-6 rounded-2xl border border-whatsapp-primaryGreen/20">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="w-4 h-4 text-whatsapp-primaryGreen" />
              <span className="text-sm font-medium text-whatsapp-primaryGreen">
                Unlimited Usage
              </span>
            </div>
            <p className="text-sm text-gray-300">
              Every seat includes unlimited PR analyses, AI assistant questions,
              weekly reports, and collaborator analysis—no overages, meters, or
              surprise fees.
            </p>
          </div>
        )}

        {/* Unlimited usage callout */}
        {/* <div className="bg-gradient-to-r from-whatsapp-primaryGreen/10 to-whatsapp-primaryGreen/5 p-6 rounded-2xl border border-whatsapp-primaryGreen/20">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-4 h-4 text-whatsapp-primaryGreen" />
            <span className="text-sm font-medium text-whatsapp-primaryGreen">
              Unlimited Intelligent Assistance
            </span>
          </div>
          <p className="text-sm text-gray-300">
            Every seat includes unlimited PR analyses and AI assistant
            questions—no overages, meters, or surprise fees.
          </p>
        </div> */}
      </div>

      {/* Queued Plan Info */}
      {isQueuedPlan && queuedStartDate && (
        <div className="mb-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
          <p className="text-xs text-yellow-400 text-center">
            Scheduled to start:{' '}
            <span className="font-semibold">
              {new Date(queuedStartDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </p>
        </div>
      )}

      {/* CTA Button */}
      {isCurrentPlan ? (
        <div className="w-full py-4 px-6 rounded-xl font-semibold text-sm bg-blue-500/20 text-blue-400 border-2 border-blue-500/40 flex items-center justify-center gap-2">
          <Check size={18} />
          <span>Your Current Plan</span>
        </div>
      ) : isQueuedPlan ? (
        <div className="w-full py-4 px-6 rounded-xl font-semibold text-sm bg-yellow-500/20 text-yellow-400 border-2 border-yellow-500/40 flex items-center justify-center gap-2">
          <Package size={18} />
          <span>Queued for Next Billing Cycle</span>
        </div>
      ) : (
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => withinRange && !isCurrentPlan && onSelect(plan)}
          disabled={!withinRange || isCurrentPlan}
          className={`w-full py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
            isPopular
              ? 'bg-whatsapp-primaryGreen text-white shadow-lg hover:shadow-xl hover:bg-whatsapp-primaryGreen/90'
              : 'bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/20'
          } ${!withinRange ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <span>Choose {plan.name}</span>
          <ArrowRight size={16} />
        </motion.button>
      )}
      {/* {!withinRange && bounds && (
        <p className="text-xs text-red-400 text-center mt-3">
          Adjust your active members to {formatBoundsLabel(bounds)} to enable
          this plan.
        </p>
      )} */}
    </motion.div>
  );
};

const PricingPageSkeleton = () => (
  <div className="w-full">
    {/* Header Skeleton */}
    <div className="text-center mb-12">
      <div className="h-12 w-64 bg-whatsapp-gray/20 rounded mx-auto mb-4 animate-pulse" />
      <div className="h-4 w-96 bg-whatsapp-gray/20 rounded mx-auto animate-pulse" />
    </div>

    {/* Stepper Skeleton */}
    <div className="mb-16">
      <div className="flex items-center justify-center space-x-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20 animate-pulse" />
            <div className="h-4 w-24 bg-whatsapp-gray/20 rounded mt-2 animate-pulse" />
          </div>
        ))}
      </div>
    </div>

    {/* Plans Grid Skeleton */}
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 rounded-2xl p-8 border border-whatsapp-gray/20 animate-pulse"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20" />
            <div className="h-6 w-32 bg-whatsapp-gray/20 rounded" />
          </div>
          <div className="space-y-6">
            <div className="bg-whatsapp-gray/20 p-6 rounded-xl">
              <div className="h-4 w-24 bg-whatsapp-gray/30 rounded mb-2" />
              <div className="h-8 w-32 bg-whatsapp-gray/30 rounded" />
            </div>
            <div className="bg-whatsapp-gray/20 p-6 rounded-xl">
              <div className="h-4 w-32 bg-whatsapp-gray/30 rounded mb-2" />
              <div className="h-8 w-40 bg-whatsapp-gray/30 rounded" />
            </div>
            <div className="h-12 w-full bg-whatsapp-primaryGreen/20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const PricingPage = () => {
  const {
    plans,
    loading,
    error,
    fetchPricingPlans,
    addPaymentMethod,
    updateSubscription,
  } = usePricingPlansStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [memberCount, setMemberCount] = useState(0);
  const [projectCount, setProjectCount] = useState(0);
  const [membersLoading, setMembersLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [savedPaymentMethod, setSavedPaymentMethod] = useState(null);
  const [currentPlanId, setCurrentPlanId] = useState(null);
  const [pricingModelType, setPricingModelType] = useState('USER_BASED'); // 'USER_BASED' or 'PROJECT_BASED'
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [queuedSubscriptions, setQueuedSubscriptions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPricingPlans();
  }, [fetchPricingPlans]);

  useEffect(() => {
    const loadMembers = async () => {
      const organizationId = localStorage.getItem('organizationId');
      if (!organizationId) {
        setMemberCount(0);
        setMembersLoading(false);
        return;
      }

      try {
        setMembersLoading(true);
        const members = await GetOrganizationMembers(organizationId);
        setMemberCount(Array.isArray(members) ? members.length : 0);
      } catch (err) {
        console.error('Failed to load organization members:', err);
        Error(
          'Unable to load organization members. Please refresh and try again.'
        );
        setMemberCount(0);
      } finally {
        setMembersLoading(false);
      }
    };

    loadMembers();
  }, []);

  useEffect(() => {
    const loadProjects = async () => {
      const organizationId = localStorage.getItem('organizationId');
      if (!organizationId) {
        setProjectCount(0);
        setProjectsLoading(false);
        return;
      }

      try {
        setProjectsLoading(true);
        const response = await AccountRepositories();
        console.log('📦 AccountRepositories Response:', response);

        // The API returns { repositories: [...] } where each item has organizationRepositories
        const organizations = response?.repositories || [];

        // Find the organization that matches the current organizationId
        const currentOrg = organizations.find(
          (org) => org.id === organizationId
        );

        // Get repositories from the matching organization
        const orgRepos = currentOrg?.organizationRepositories || [];

        console.log('📦 Current Organization:', currentOrg);
        console.log('📦 Organization Repositories:', orgRepos);
        console.log('📦 Project Count:', orgRepos.length);

        setProjectCount(orgRepos.length);
      } catch (err) {
        console.error('Failed to load organization projects:', err);
        Error(
          'Unable to load organization projects. Please refresh and try again.'
        );
        setProjectCount(0);
      } finally {
        setProjectsLoading(false);
      }
    };

    loadProjects();
  }, []);

  useEffect(() => {
    const loadPaymentMethod = async () => {
      const organizationId = localStorage.getItem('organizationId');
      if (!organizationId) return;

      try {
        const paymentMethodData = await getPaymentMethod(organizationId);
        if (paymentMethodData?.hasPaymentMethod) {
          setSavedPaymentMethod(paymentMethodData.paymentMethod);
        } else {
          // Clear saved payment method if it doesn't exist
          setSavedPaymentMethod(null);
        }
      } catch (err) {
        console.error('Failed to load payment method:', err);
        // Clear saved payment method on error (might be detached)
        setSavedPaymentMethod(null);
      }
    };

    loadPaymentMethod();
  }, []);

  const loadCurrentPlan = async () => {
    const organizationId = localStorage.getItem('organizationId');
    if (!organizationId) return;

    try {
      const monthlyUsage = await getMonthlyUsage(organizationId);
      console.log('📊 Monthly Usage Response:', monthlyUsage);
      console.log('📊 Subscription:', monthlyUsage?.subscription);
      console.log(
        '📊 Subscription Status:',
        monthlyUsage?.subscription?.status
      );
      console.log('📊 Pricing Plan:', monthlyUsage?.subscription?.pricingPlan);

      // Save subscriptionId to localStorage if not already saved
      if (
        monthlyUsage?.subscription?.id &&
        !localStorage.getItem('subscriptionId')
      ) {
        localStorage.setItem('subscriptionId', monthlyUsage.subscription.id);
        console.log(
          '💾 Saved subscriptionId to localStorage:',
          monthlyUsage.subscription.id
        );
      }

      // Store active subscription info for cancellation check
      const subscription = monthlyUsage?.subscription;
      const isTrial = subscription?.planType === 'TRIAL';
      const isActive = subscription?.status === 'ACTIVE' && !isTrial;

      // Load queued subscriptions - ALWAYS load even if no active subscription
      // This ensures queued plans show even when subscription is cancelled
      if (
        monthlyUsage?.queuedSubscriptions &&
        monthlyUsage.queuedSubscriptions.length > 0
      ) {
        console.log(
          '📋 Queued Subscriptions Found:',
          monthlyUsage.queuedSubscriptions
        );
        console.log(
          '📋 Queued Subscriptions Count:',
          monthlyUsage.queuedSubscriptions.length
        );
        setQueuedSubscriptions(monthlyUsage.queuedSubscriptions);
      } else {
        console.log('📋 No queued subscriptions found in monthlyUsage');
        console.log('📋 MonthlyUsage object:', monthlyUsage);
        setQueuedSubscriptions([]);
      }

      if (isActive && subscription?.pricingPlan?.id) {
        console.log('✅ Setting current plan ID:', subscription.pricingPlan.id);
        setCurrentPlanId(subscription.pricingPlan.id);
        // Store active subscription for cancellation check
        setActiveSubscription({
          id: subscription.id,
          planName: subscription.pricingPlan?.name || 'Current Plan',
          endDate: subscription.endDate,
          pricingPlanId: subscription.pricingPlan.id,
          nextPricingPlanId: subscription.nextPricingPlanId, // Include queued plan info
        });
      } else {
        console.log('❌ No active paid subscription or plan ID found');
        setCurrentPlanId(null);
        // Don't clear activeSubscription if there are queued plans - user might still have a cancelled subscription with queued plan
        if (!monthlyUsage?.queuedSubscriptions?.length) {
          setActiveSubscription(null);
        }
      }
    } catch (err) {
      console.error('Failed to load current plan:', err);
      setCurrentPlanId(null);
      setActiveSubscription(null);
    }
  };

  useEffect(() => {
    loadCurrentPlan();
  }, []);

  const handlePlanSelect = async (plan) => {
    // Check if plan matches selected pricing model
    const planModelType = plan.pricingModelType || 'USER_BASED';
    if (planModelType !== pricingModelType) {
      Error(
        `This plan is for ${
          planModelType === 'PROJECT_BASED' ? 'project-based' : 'user-based'
        } pricing. Please select the correct pricing model.`
      );
      return;
    }

    if (planModelType === 'USER_BASED') {
      if (membersLoading) {
        Error('Please wait until member information is loaded.');
        return;
      }

      if (!memberCount) {
        Error(
          'No active members detected. Add team members before selecting a plan.'
        );
        return;
      }
    } else if (planModelType === 'PROJECT_BASED') {
      if (projectsLoading) {
        Error('Please wait until project information is loaded.');
        return;
      }

      // Allow selection even with 0 projects - user can add projects later
      if (!projectCount) {
        // Show warning but allow selection
        console.warn(
          'No active projects detected. User can still select plan and add projects later.'
        );
      }
    }

    // Only check member bounds for user-based plans
    if (
      planModelType === 'USER_BASED' &&
      !isMemberCountWithinBounds(plan.planType, memberCount)
    ) {
      const bounds = getPlanBounds(plan.planType);
      Error(
        `The ${plan.name} plan is recommended for ${
          bounds ? formatBoundsLabel(bounds) : 'the selected team size'
        }. Your organization currently has ${memberCount} active member${
          memberCount === 1 ? '' : 's'
        }.`
      );
      return;
    }

    // Check if user already has an active subscription
    // First, refresh subscription status to ensure we have the latest state
    const organizationId = localStorage.getItem('organizationId');
    if (organizationId) {
      try {
        const monthlyUsage = await getMonthlyUsage(organizationId);
        const currentSubscription = monthlyUsage?.subscription;
        const hasActiveSubscription =
          currentSubscription?.status === 'ACTIVE' &&
          currentSubscription?.pricingPlan?.id;

        if (hasActiveSubscription) {
          // Check if they're trying to select the same plan
          if (currentSubscription.pricingPlan.id === plan.id) {
            Error('This is already your current plan.');
            return;
          }

          // Update active subscription state with latest data
          setActiveSubscription({
            id: currentSubscription.id,
            planName: currentSubscription.pricingPlan?.name || 'Current Plan',
            endDate: currentSubscription.endDate,
            pricingPlanId: currentSubscription.pricingPlan.id,
          });

          // Show cancellation modal before allowing plan change
          setPendingPlan(plan);
          setShowCancelModal(true);
          return;
        } else {
          // No active subscription, clear state and proceed
          setActiveSubscription(null);
          setCurrentPlanId(null);
        }
      } catch (refreshError) {
        console.warn('Could not refresh subscription status:', refreshError);
        // If refresh fails but we have activeSubscription in state, still show modal
        if (activeSubscription && activeSubscription.id) {
          if (activeSubscription.pricingPlanId === plan.id) {
            Error('This is already your current plan.');
            return;
          }
          setPendingPlan(plan);
          setShowCancelModal(true);
          return;
        }
      }
    } else if (activeSubscription && activeSubscription.id) {
      // Fallback: use cached state if organizationId is missing
      if (activeSubscription.pricingPlanId === plan.id) {
        Error('This is already your current plan.');
        return;
      }
      setPendingPlan(plan);
      setShowCancelModal(true);
      return;
    }

    // No active subscription, proceed with plan selection
    setSelectedPlan(plan);
    setCurrentStep(1);
  };

  const handleCancelAndSelectPlan = async (immediate = true) => {
    if (!activeSubscription || !pendingPlan) return;

    try {
      setCancelling(true);
      const subscriptionId =
        localStorage.getItem('subscriptionId') || activeSubscription.id;

      // First, refresh subscription status to ensure we have the latest state
      const organizationId = localStorage.getItem('organizationId');
      if (organizationId) {
        try {
          const monthlyUsage = await getMonthlyUsage(organizationId);
          const currentSubscription = monthlyUsage?.subscription;

          // Check if subscription is actually active
          if (!currentSubscription || currentSubscription.status !== 'ACTIVE') {
            // Subscription is already cancelled or doesn't exist
            Success(
              'Your subscription is already cancelled. You can now select a new plan.'
            );
            // Clear active subscription state
            setActiveSubscription(null);
            setCurrentPlanId(null);
            // Proceed with new plan selection
            setSelectedPlan(pendingPlan);
            setCurrentStep(1);
            setShowCancelModal(false);
            setPendingPlan(null);
            setCancelling(false);
            return;
          }
        } catch (refreshError) {
          console.warn('Could not refresh subscription status:', refreshError);
          // Continue with cancellation attempt
        }
      }

      if (immediate) {
        // Immediate cancellation - cancel first, then proceed with new plan
        try {
          await cancelSubscription(subscriptionId, true);

          // CRITICAL: Set the NEW plan (pendingPlan) as selectedPlan before proceeding
          // This ensures the payment flow uses the NEW plan, not the old one
          if (!pendingPlan) {
            Error('No plan selected. Please select a plan first.');
            setCancelling(false);
            setShowCancelModal(false);
            setPendingPlan(null);
            return;
          }

          console.log(
            '✅ Cancelled subscription. Setting NEW plan:',
            pendingPlan.id,
            pendingPlan.name
          );

          Success(
            'Your current plan has been cancelled. You can now select a new plan.'
          );
          // Clear active subscription state
          setActiveSubscription(null);
          setCurrentPlanId(null);
          // CRITICAL: Set the NEW plan (pendingPlan) as the selected plan
          // This ensures payment uses the correct plan ID
          setSelectedPlan(pendingPlan);
          setCurrentStep(1);
        } catch (cancelError) {
          // Handle "already cancelled" error gracefully
          if (
            cancelError.response?.data?.message?.includes(
              'already cancelled'
            ) ||
            cancelError.response?.status === 400
          ) {
            Success(
              'Your subscription is already cancelled. You can now select a new plan.'
            );
            // Clear active subscription state
            setActiveSubscription(null);
            setCurrentPlanId(null);
            // Proceed with new plan selection
            setSelectedPlan(pendingPlan);
            setCurrentStep(1);
          } else {
            throw cancelError;
          }
        }
      } else {
        // End of period cancellation - first queue the new plan, then cancel
        // This ensures the queued plan isn't cleared by cancellation
        try {
          // First, queue the new plan before canceling
          await updateSubscription(subscriptionId, {
            nextPricingPlanId: pendingPlan.id,
            pricingModelType: pendingPlan.pricingModelType || pricingModelType,
          });

          // Then cancel at end of period
          try {
            await cancelSubscription(subscriptionId, false);

            Success(
              'Your current plan will be cancelled at the end of the billing period. The new plan has been queued and will activate automatically.'
            );
          } catch (cancelError) {
            // Handle "already cancelled" error - plan is already queued
            if (
              cancelError.response?.data?.message?.includes('already cancelled')
            ) {
              // Get the subscription end date for better messaging
              const organizationId = localStorage.getItem('organizationId');
              let endDateMessage = 'at the start of your next billing cycle';
              if (organizationId) {
                try {
                  const monthlyUsage = await getMonthlyUsage(organizationId);
                  // Try to get end date from active subscription first
                  let endDate = monthlyUsage?.subscription?.endDate;
                  // If no active subscription, try to get from queued subscription
                  if (
                    !endDate &&
                    monthlyUsage?.queuedSubscriptions?.length > 0
                  ) {
                    endDate =
                      monthlyUsage.queuedSubscriptions[0]?.scheduledStartDate;
                  }
                  if (endDate) {
                    const date = new Date(endDate);
                    endDateMessage = `on ${date.toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}`;
                  }
                } catch (e) {
                  // Use default message if we can't get the date
                }
              }
              Success(
                `Your new plan has been queued and will activate ${endDateMessage}. Your current subscription will continue until then.`
              );
            } else {
              throw cancelError;
            }
          }

          // Refresh subscription data to show updated status (queued plan)
          await loadCurrentPlan();
        } catch (updateError) {
          console.error('Error queuing new plan:', updateError);
          Error('Failed to queue new plan. Please try again.');
        }
      }

      // Close modal and reset state
      setShowCancelModal(false);
      setPendingPlan(null);
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      Error(
        error.response?.data?.message ||
          'Failed to cancel subscription. Please try again.'
      );
    } finally {
      setCancelling(false);
    }
  };

  const handlePaymentSuccess = async (paymentMethodId) => {
    try {
      const organizationId = localStorage.getItem('organizationId');
      if (!organizationId) {
        throw new Error('No organization ID found');
      }

      // Step 1: Save payment method (this attaches the card)
      try {
        let paymentMethodResp = await createPaymentMethod(
          organizationId,
          paymentMethodId
        );
        if (!paymentMethodResp.success) {
          Error('Failed to save payment method. Please try again.');
          return;
        }
      } catch (paymentError) {
        // Handle detached payment method error - auto-refresh to retry
        if (
          paymentError.response?.data?.message?.includes(
            'previously removed and cannot be reused'
          ) ||
          paymentError.response?.data?.message?.includes(
            'previously used without being attached'
          ) ||
          paymentError.response?.data?.message?.includes('was removed') ||
          paymentError.response?.data?.code === 'PAYMENT_METHOD_DETACHED' ||
          paymentError.response?.data?.code === 'PAYMENT_METHOD_DELETED_RETRY'
        ) {
          // Clear saved payment method from UI
          setSavedPaymentMethod(null);

          // Show message and auto-refresh
          Success(
            'Payment method cleaned up! Refreshing page - please enter your card again.'
          );

          // Refresh immediately to get fresh Stripe Elements
          setTimeout(() => {
            window.location.reload();
          }, 1500);
          return;
        }
        // Re-throw other errors
        throw paymentError;
      }

      // Step 2: Check if there's an active subscription, create or update accordingly
      let resp;
      let isNewSubscription = false;

      // Check if user has an active subscription by fetching monthly usage
      try {
        const monthlyUsage = await getMonthlyUsage(organizationId);
        const currentSubscription = monthlyUsage?.subscription;
        const hasActiveSubscription = currentSubscription?.status === 'ACTIVE';
        const isTrial = currentSubscription?.planType === 'TRIAL';
        const isCancelled = currentSubscription?.isActive === false;

        // Get subscriptionId from localStorage or from API response
        const subscriptionId =
          localStorage.getItem('subscriptionId') || currentSubscription?.id;

        // CRITICAL: Verify selectedPlan is set before proceeding
        if (!selectedPlan || !selectedPlan.id) {
          Error('No plan selected. Please select a plan first.');
          return;
        }

        console.log(
          '💳 Processing payment for plan:',
          selectedPlan.id,
          selectedPlan.name
        );

        // CRITICAL: If subscription is cancelled (not active), create a NEW subscription
        // Don't try to update a cancelled subscription - it should be a fresh start
        // ALSO: If the subscription we're trying to update is not active, create a new one instead
        if (hasActiveSubscription && subscriptionId && !isCancelled) {
          // Double-check: Verify the subscription ID we have is actually active
          // Sometimes we might have a cancelled subscription ID in localStorage
          const verifySubscription =
            currentSubscription?.id === subscriptionId &&
            currentSubscription?.status === 'ACTIVE';

          if (!verifySubscription) {
            console.log(
              '⚠️ Subscription ID in localStorage is not active - creating new subscription instead'
            );
            // Clear the invalid subscription ID
            if (subscriptionId) {
              localStorage.removeItem('subscriptionId');
            }
            // Fall through to create new subscription
          } else {
            // Update existing subscription (trial or paid)
            console.log(
              'Updating existing subscription:',
              subscriptionId,
              isTrial ? '(TRIAL)' : '(PAID)',
              'to plan:',
              selectedPlan.id,
              selectedPlan.name
            );
            resp = await updateSubscription(subscriptionId, {
              pricingPlanId: selectedPlan.id,
              pricingModelType:
                selectedPlan.pricingModelType || pricingModelType,
              immediateChange: true, // CRITICAL: Always request immediate change when user is paying
            });

            // If update was successful, continue with invoice generation
            if (resp && !resp.error && !resp.queued) {
              // Save subscriptionId to localStorage if not already saved
              if (!localStorage.getItem('subscriptionId') && subscriptionId) {
                localStorage.setItem('subscriptionId', subscriptionId);
              }
              // Skip to invoice generation - don't create new subscription
            } else {
              // Update failed or was queued - fall through to create new subscription
              console.log(
                '⚠️ Subscription update failed or was queued - creating new subscription instead'
              );
              hasActiveSubscription = false; // Force creation of new subscription
            }
          }
        }

        // Create new subscription if no active subscription exists OR update failed
        if (!hasActiveSubscription || !subscriptionId || isCancelled || !resp) {
          // Check if we already have a response from update (and it was queued)
          if (resp?.queued || resp?.isDowngrade) {
            console.log('Subscription change queued - no payment required');
            Success(
              resp?.message ||
                'Your subscription change has been queued and will activate at the start of your next billing cycle.'
            );
            // Refresh queued subscriptions to show the update
            await loadCurrentPlan();
            // Navigate to payment page to see queued subscription
            setTimeout(() => {
              navigate('/payment');
            }, 1500);
            return; // Exit early - no invoice generation needed
          }

          // Create new subscription (no active subscription exists OR subscription is cancelled)
          if (isCancelled) {
            console.log(
              '⚠️ Subscription is cancelled - creating NEW subscription instead of updating:',
              organizationId
            );
            console.log('   - Old subscription ID:', subscriptionId);
            console.log('   - New plan ID:', selectedPlan.id);
            console.log('   - New plan name:', selectedPlan.name);
            // Clear old subscription ID from localStorage since we're creating a new one
            if (subscriptionId) {
              localStorage.removeItem('subscriptionId');
            }
          } else {
            console.log(
              'Creating new subscription for organization:',
              organizationId
            );
          }
          resp = await createSubscription({
            organizationId,
            pricingPlanId: selectedPlan.id,
            pricingModelType: selectedPlan.pricingModelType || pricingModelType,
          });
          isNewSubscription = true;

          // Save new subscription ID to localStorage
          if (resp?.id) {
            localStorage.setItem('subscriptionId', resp.id);
            console.log(
              '✅ Saved new subscription ID to localStorage:',
              resp.id
            );
            console.log(
              '✅ New subscription created with plan:',
              selectedPlan.id,
              selectedPlan.name
            );
          }

          // CRITICAL: Wait a moment to ensure subscription is fully committed to database
          // This prevents race condition where invoice generation might find old subscription
          await new Promise((resolve) => setTimeout(resolve, 500));
        } else {
          // Update was successful - subscription ID should already be saved
          console.log(
            '✅ Subscription updated successfully, using subscription ID:',
            subscriptionId
          );
        }
      } catch (checkError) {
        console.error('Error checking subscription:', checkError);
        // If monthly usage check fails, try to create new subscription
        console.log('Creating new subscription (fallback):', organizationId);
        resp = await createSubscription({
          organizationId,
          pricingPlanId: selectedPlan.id,
          pricingModelType: selectedPlan.pricingModelType || pricingModelType,
        });
        isNewSubscription = true;

        // Save new subscription ID to localStorage
        if (resp?.id) {
          localStorage.setItem('subscriptionId', resp.id);
          console.log(
            '✅ Saved new subscription ID to localStorage (fallback):',
            resp.id
          );
        }

        // CRITICAL: Wait a moment to ensure subscription is fully committed to database
        await new Promise((resolve) => setTimeout(resolve, 500));
      }

      if (resp?.error) {
        Error(
          isNewSubscription
            ? 'Failed to create subscription. Please try again.'
            : 'Failed to update subscription. Please try again.'
        );
        return;
      }

      // Step 3: Generate invoice (backend should auto-pay if payment method exists)
      // CRITICAL: Use the subscription ID from the response to ensure we use the correct subscription
      try {
        const subscriptionIdForInvoice =
          resp?.id || localStorage.getItem('subscriptionId');
        console.log('💰 Generating invoice:');
        console.log('   - Organization ID:', organizationId);
        console.log('   - Subscription ID from response:', resp?.id);
        console.log(
          '   - Subscription ID from localStorage:',
          localStorage.getItem('subscriptionId')
        );
        console.log('   - Using subscription ID:', subscriptionIdForInvoice);
        console.log('   - Expected plan ID:', selectedPlan.id);
        console.log('   - Expected plan name:', selectedPlan.name);
        console.log(
          '   - Expected pricing model:',
          selectedPlan.pricingModelType || pricingModelType
        );

        const invoice = await generateImmediateInvoice({
          organizationId,
          subscriptionId: subscriptionIdForInvoice, // Pass subscription ID to ensure correct subscription is used
        });

        // Step 4: If invoice is still pending, explicitly pay it immediately with the payment method
        if (invoice && invoice.status === 'PENDING' && invoice.id) {
          try {
            // Pay invoice using the payment method that was just saved
            const paidInvoice = await payInvoice(invoice.id, {
              paymentMethodId,
            });
            Success(
              `Your plan is active! $${
                paidInvoice?.total?.toFixed(2) ||
                invoice.total?.toFixed(2) ||
                '0.00'
              } has been charged to your card. Redirecting to billing...`
            );
          } catch (payError) {
            console.error('Failed to pay invoice:', payError);
            Error(
              'Invoice generated but payment failed. Please check your payment method.'
            );
            return;
          }
        } else if (invoice && invoice.status === 'PAID') {
          // Invoice was auto-paid by backend
          Success(
            `Your plan is active! $${
              invoice.total?.toFixed(2) || '0.00'
            } has been charged to your card. Redirecting to billing...`
          );
        } else {
          Success(
            'Your plan is active and payment has been processed. Redirecting to billing...'
          );
        }

        // Navigate to payment page to view the invoice
        setTimeout(() => {
          navigate('/payment');
        }, 1500);
      } catch (invoiceError) {
        console.error('Immediate invoice generation failed:', invoiceError);
        Error('Failed to generate invoice. Please contact support.');
        return;
      }
    } catch (err) {
      console.error('Payment processing failed:', err);
      Error(err.message || 'Payment processing failed. Please try again.');
    }
  };

  if (loading)
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-gradient-to-b from-whatsapp-gray to-whatsapp-secondaryGreen/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <PricingPageSkeleton />
        </div>
      </motion.div>
    );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-b from-whatsapp-gray via-whatsapp-gray to-whatsapp-secondaryGreen/20"
    >
      <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-[150px]">
        {/* Header */}
        <div className="max-h-[calc(100vh)] overflow-y-auto scrollbar-hide">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl font-bold text-white mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Choose Your Plan
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Supercharge your development workflow with AI-powered PR analysis
              and intelligent code assistance. Select the perfect plan that
              scales with your team's needs.
            </p>
            {/* Pricing Model Toggle */}
            <div className="mt-8 flex flex-col items-center gap-4">
              {/* <div className="flex items-center gap-4 bg-whatsapp-gray/30 p-2 rounded-xl border border-whatsapp-gray/40">
                <button
                  onClick={() => setPricingModelType('USER_BASED')}
                  className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${
                    pricingModelType === 'USER_BASED'
                      ? 'bg-whatsapp-primaryGreen text-white shadow-lg'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  User-Based
                </button>
                <button
                  onClick={() => setPricingModelType('PROJECT_BASED')}
                  className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${
                    pricingModelType === 'PROJECT_BASED'
                      ? 'bg-whatsapp-primaryGreen text-white shadow-lg'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <FolderGit2 className="w-4 h-4" />
                  Project-Based
                </button>
              </div> */}
              <div className="flex items-center justify-center gap-3">
                {pricingModelType === 'USER_BASED' ? (
                  <>
                    <Users className="w-5 h-5 text-whatsapp-primaryGreen" />
                    <span className="text-sm text-gray-300">
                      {membersLoading
                        ? 'Loading members...'
                        : `${memberCount} active member${
                            memberCount === 1 ? '' : 's'
                          }`}
                    </span>
                  </>
                ) : (
                  <>
                    <FolderGit2 className="w-5 h-5 text-whatsapp-primaryGreen" />
                    <span className="text-sm text-gray-300">
                      {projectsLoading
                        ? 'Loading projects...'
                        : `${projectCount} active project${
                            projectCount === 1 ? '' : 's'
                          }`}
                    </span>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Stepper */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-20"
          >
            <nav aria-label="Progress">
              <ol className="flex items-center justify-center">
                {steps.map((step, index) => (
                  <motion.li
                    key={step.id}
                    className="relative flex items-center"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 ${
                          index < currentStep
                            ? 'bg-whatsapp-primaryGreen text-white shadow-lg shadow-whatsapp-primaryGreen/30'
                            : index === currentStep
                            ? 'bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen border-2 border-whatsapp-primaryGreen shadow-lg'
                            : 'bg-whatsapp-gray/20 text-whatsapp-gray/40 border-2 border-whatsapp-gray/30'
                        }`}
                      >
                        {index < currentStep ? (
                          <Check className="h-6 w-6" />
                        ) : (
                          <span className="text-sm font-bold">{index + 1}</span>
                        )}
                      </div>
                      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
                        <span
                          className={`text-sm font-semibold transition-colors duration-300 ${
                            index <= currentStep
                              ? 'text-whatsapp-primaryGreen'
                              : 'text-whatsapp-gray/40'
                          }`}
                        >
                          {step.name}
                        </span>
                      </div>
                    </div>
                    {index !== steps.length - 1 && (
                      <div className="mx-6 sm:mx-12">
                        <ChevronRight
                          className={`h-6 w-6 transition-colors duration-300 ${
                            index < currentStep
                              ? 'text-whatsapp-primaryGreen'
                              : 'text-whatsapp-gray/40'
                          }`}
                        />
                      </div>
                    )}
                  </motion.li>
                ))}
              </ol>
            </nav>
          </motion.div>

          {/* Queued Plans Alert */}
          {queuedSubscriptions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8 max-w-4xl mx-auto"
            >
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-500/10 backdrop-blur-sm rounded-xl p-6 border border-yellow-500/30 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-yellow-500/20">
                    <Package className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Upcoming Subscription Changes
                    </h3>
                    <p className="text-sm text-gray-400">
                      You have plans scheduled to activate in the next billing
                      cycle
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {queuedSubscriptions.map((queue) => (
                    <div
                      key={queue.id}
                      className="bg-whatsapp-gray/50 p-4 rounded-lg border border-yellow-500/30"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-white">
                            {queue.pricingPlan?.name || 'Unknown Plan'}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">
                            {queue.pricingPlan?.projectBasePrice
                              ? `$${queue.pricingPlan.projectBasePrice}/project per month`
                              : `$${
                                  queue.pricingPlan?.basePrice || 0
                                }/user per month`}
                          </p>
                          {queue.scheduledStartDate && (
                            <p className="text-xs text-yellow-400 mt-2">
                              Scheduled to start:{' '}
                              {new Date(
                                queue.scheduledStartDate
                              ).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </p>
                          )}
                        </div>
                        <span className="px-3 py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-xs font-medium border border-yellow-500/20">
                          Queued
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Content */}
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 mb-10"
              >
                {(() => {
                  const filteredPlans = plans
                    .filter((plan) => {
                      // Filter plans by selected pricing model type
                      const planModelType =
                        plan.pricingModelType || 'USER_BASED';
                      return planModelType === pricingModelType;
                    })
                    .sort((a, b) => {
                      // Sort by projectBasePrice for project-based, basePrice for user-based
                      const aPrice =
                        pricingModelType === 'PROJECT_BASED'
                          ? a.projectBasePrice || 0
                          : a.basePrice || 0;
                      const bPrice =
                        pricingModelType === 'PROJECT_BASED'
                          ? b.projectBasePrice || 0
                          : b.basePrice || 0;
                      return bPrice - aPrice;
                    });

                  // Debug logging
                  console.log('🔍 Pricing Model Type:', pricingModelType);
                  console.log('🔍 All Plans:', plans);
                  console.log('🔍 Filtered Plans:', filteredPlans);

                  if (filteredPlans.length === 0) {
                    return (
                      <div className="col-span-full text-center py-12">
                        <div className="bg-whatsapp-gray/30 backdrop-blur-sm rounded-2xl p-8 border border-whatsapp-gray/40">
                          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-xl font-semibold text-white mb-2">
                            No{' '}
                            {pricingModelType === 'PROJECT_BASED'
                              ? 'Project-Based'
                              : 'User-Based'}{' '}
                            Plans Available
                          </h3>
                          <p className="text-gray-400 mb-4">
                            {pricingModelType === 'PROJECT_BASED'
                              ? 'Project-based pricing plans are not available yet. Please check back later or contact support.'
                              : 'User-based pricing plans are not available. Please contact support.'}
                          </p>
                          {pricingModelType === 'PROJECT_BASED' && (
                            <p className="text-sm text-gray-500">
                              Make sure project-based plans have been created in
                              the database.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return filteredPlans.map((plan, index) => {
                    // Check if this plan is queued
                    const queuedPlan = queuedSubscriptions.find(
                      (q) => q.pricingPlan?.id === plan.id
                    );
                    const isQueuedPlan = !!queuedPlan;
                    const queuedStartDate = queuedPlan?.scheduledStartDate;

                    return (
                      <motion.div
                        key={plan.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * index }}
                      >
                        <PricingCard
                          plan={plan}
                          isSelected={selectedPlan?.id === plan.id}
                          onSelect={handlePlanSelect}
                          // isPopular={plan.planType === 'STANDARD'}
                          memberCount={memberCount}
                          projectCount={projectCount}
                          bounds={getPlanBounds(plan.planType)}
                          isCurrentPlan={currentPlanId === plan.id}
                          isQueuedPlan={isQueuedPlan}
                          queuedStartDate={queuedStartDate}
                          pricingModelType={pricingModelType}
                        />
                      </motion.div>
                    );
                  });
                })()}
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="max-w-md mx-auto"
              >
                {!selectedPlan ? (
                  <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-2xl p-8 border border-whatsapp-gray/30 shadow-lg text-center">
                    <p className="text-red-400 mb-4">
                      No plan selected. Please go back and select a plan.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setCurrentStep(0)}
                      className="w-full flex items-center justify-center gap-2 bg-whatsapp-gray/50 text-gray-400 py-3 px-6 rounded-lg hover:bg-whatsapp-gray/70 hover:text-white transition-all duration-300 font-medium text-sm"
                    >
                      <ArrowLeft size={16} />
                      <span>Back to Plans</span>
                    </motion.button>
                  </div>
                ) : (
                  <>
                    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-2xl p-8 border border-whatsapp-gray/30 shadow-lg">
                      <div className="flex items-center gap-3 mb-8">
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-whatsapp-primaryGreen/20">
                          <CreditCard className="w-6 h-6 text-whatsapp-primaryGreen" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-semibold text-white">
                            Payment Information
                          </h3>
                          <p className="text-gray-400 text-sm mt-1">
                            Enter your card details to complete the subscription
                          </p>
                        </div>
                      </div>
                      {/* Debug: Show selected plan info */}
                      <div className="mb-4 p-3 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-gray/40">
                        <p className="text-xs text-gray-400 mb-1">
                          Selected Plan:
                        </p>
                        <p className="text-sm font-semibold text-white">
                          {selectedPlan.name} (ID: {selectedPlan.id})
                        </p>
                      </div>
                      <Elements stripe={stripePromise}>
                        <CheckoutForm
                          plan={selectedPlan}
                          onSuccess={handlePaymentSuccess}
                          memberCount={memberCount}
                          projectCount={projectCount}
                          savedPaymentMethod={savedPaymentMethod}
                          pricingModelType={pricingModelType}
                        />
                      </Elements>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setCurrentStep(0)}
                        className="mt-6 w-full flex items-center justify-center gap-2 bg-whatsapp-gray/50 text-gray-400 py-3 px-6 rounded-lg hover:bg-whatsapp-gray/70 hover:text-white transition-all duration-300 font-medium text-sm"
                      >
                        <ArrowLeft size={16} />
                        <span>Back to Plans</span>
                      </motion.button>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="max-w-md mx-auto text-center"
              >
                <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/20 backdrop-blur-sm rounded-2xl p-8 border border-whatsapp-gray/30 shadow-lg">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="flex items-center justify-center mb-6"
                  >
                    <div className="w-20 h-20 bg-whatsapp-primaryGreen/20 rounded-full flex items-center justify-center">
                      <Check className="w-10 h-10 text-whatsapp-primaryGreen" />
                    </div>
                  </motion.div>
                  <h3 className="text-2xl font-semibold text-white mb-3">
                    Subscription Successful!
                  </h3>
                  <p className="text-gray-400 mb-8">
                    Your {selectedPlan?.name} plan has been activated
                    successfully. You can now access all premium features.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/')}
                    className="w-full flex items-center justify-center gap-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen py-3 px-6 rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-all duration-300 font-medium text-sm"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight size={16} />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* Bottom padding to ensure buttons are visible */}
      <div className="mb-[150px]"></div>

      {/* Cancellation Confirmation Modal */}
      <AnimatePresence>
        {showCancelModal && activeSubscription && pendingPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => !cancelling && setShowCancelModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-whatsapp-secondaryGreen/95 to-whatsapp-gray/90 backdrop-blur-sm rounded-2xl p-8 border border-whatsapp-gray/30 shadow-2xl max-w-md w-full"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-500/20 rounded-full">
                    <Info className="w-6 h-6 text-amber-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    Cancel Current Plan?
                  </h3>
                </div>
                {!cancelling && (
                  <button
                    onClick={() => setShowCancelModal(false)}
                    className="p-2 hover:bg-whatsapp-gray/30 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                )}
              </div>

              <div className="space-y-4 mb-6">
                <div className="bg-whatsapp-gray/30 p-4 rounded-xl border border-whatsapp-gray/40">
                  <p className="text-sm text-gray-400 mb-2">Current Plan</p>
                  <p className="text-lg font-semibold text-white">
                    {activeSubscription.planName}
                  </p>
                  {activeSubscription.endDate && (
                    <p className="text-xs text-gray-400 mt-1">
                      Valid until:{' '}
                      {new Date(
                        activeSubscription.endDate
                      ).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div className="bg-whatsapp-primaryGreen/10 p-4 rounded-xl border border-whatsapp-primaryGreen/20">
                  <p className="text-sm text-gray-400 mb-2">New Plan</p>
                  <p className="text-lg font-semibold text-whatsapp-primaryGreen">
                    {pendingPlan.name}
                  </p>
                </div>

                <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20">
                  <p className="text-sm text-amber-300">
                    You already have an active subscription. Please cancel your
                    current plan before selecting a new one.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCancelAndSelectPlan(true)}
                  disabled={cancelling}
                  className="w-full bg-red-500/10 text-red-400 py-3 px-6 rounded-lg hover:bg-red-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm flex items-center justify-center gap-2 border border-red-500/20"
                >
                  {cancelling ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      >
                        <Loader size={16} />
                      </motion.div>
                      Cancelling...
                    </>
                  ) : (
                    <>
                      Cancel Immediately & Select New Plan
                      <ArrowRight size={16} />
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCancelAndSelectPlan(false)}
                  disabled={cancelling}
                  className="w-full bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen py-3 px-6 rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm flex items-center justify-center gap-2 border border-whatsapp-primaryGreen/20"
                >
                  {cancelling ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      >
                        <Loader size={16} />
                      </motion.div>
                      Queuing...
                    </>
                  ) : (
                    <>
                      Cancel at End of Period & Queue New Plan
                      <ArrowRight size={16} />
                    </>
                  )}
                </motion.button>

                {!cancelling && (
                  <button
                    onClick={() => {
                      setShowCancelModal(false);
                      setPendingPlan(null);
                    }}
                    className="w-full text-gray-400 py-2 px-6 rounded-lg hover:text-white transition-colors text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PricingPage;
