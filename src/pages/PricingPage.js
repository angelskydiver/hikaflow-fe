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
  Check,
  ChevronRight,
  CreditCard,
  Loader,
  Package,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import config from '../config';
import { Success } from '../config/helpers/toast-helper';
import { usePricingPlansStore } from '../store/pricingPlansStore';

let currentEnv = window.location.hostname === 'localhost' ? 'DEV' : 'PROD';
const stripePromise = loadStripe(config[currentEnv].STRIPE_PUBLIC_KEY);

const steps = [
  { id: 'select-plan', name: 'Select Plan' },
  { id: 'payment', name: 'Payment' },
  { id: 'confirmation', name: 'Confirmation' },
];

const CheckoutForm = ({ plan, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    try {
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

      await onSuccess(paymentMethod.id);
      setProcessing(false);
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gradient-to-br from-whatsapp-gray/50 to-whatsapp-gray/20 p-6 rounded-xl border border-whatsapp-gray/30 shadow-lg">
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
        disabled={!stripe || processing}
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
            <span>Subscribe Now</span>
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
  const navigate = useNavigate();

  useEffect(() => {
    fetchPricingPlans();
  }, [fetchPricingPlans]);

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setCurrentStep(1);
  };

  const handlePaymentSuccess = async (paymentMethodId) => {
    try {
      const organizationId = localStorage.getItem('organizationId');
      if (!organizationId) {
        throw new Error('No organization ID found');
      }

      let paymentMethodResp = await addPaymentMethod(
        organizationId,
        paymentMethodId
      );
      if (!paymentMethodResp.success) return;
      else {
        Success(
          'A $5 charge has been made to your card and will be refunded within an hour.'
        );
        const subscriptionId = localStorage.getItem('subscriptionId');
        if (!subscriptionId) {
          throw new Error('No subscription ID found');
        }

        let resp = await updateSubscription(subscriptionId, {
          pricingPlanId: selectedPlan.id,
        });
        if (resp?.error) return;
      }
      setCurrentStep(2);
    } catch (err) {
      console.error('Payment processing failed:', err);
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
  // if (error)
  //   return (
  //     <div className="flex justify-center items-center h-screen">
  //       <div className="text-red-400 text-center p-6 bg-red-900/20 rounded-xl border border-red-900/30">
  //         Error: {error}
  //       </div>
  //     </div>
  //   );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-b from-whatsapp-gray to-whatsapp-secondaryGreen/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="max-h-[calc(100vh)] overflow-y-auto scroll-bar no-scrollbar">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl font-bold text-white mb-4">
              Choose Your Plan
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Select the perfect plan for your needs and start building amazing
              projects today
            </p>
          </motion.div>

          {/* Stepper */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-16"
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
                        className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ${
                          index < currentStep
                            ? 'bg-whatsapp-primaryGreen text-white shadow-lg shadow-whatsapp-primaryGreen/20'
                            : index === currentStep
                            ? 'bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen border-2 border-whatsapp-primaryGreen'
                            : 'bg-whatsapp-gray/20 text-whatsapp-gray/30 border-2 border-whatsapp-gray/30'
                        }`}
                      >
                        {index < currentStep ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <span className="text-sm font-medium">
                            {index + 1}
                          </span>
                        )}
                      </div>
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                        <span
                          className={`text-sm font-medium transition-colors duration-300 ${
                            index <= currentStep
                              ? 'text-whatsapp-primaryGreen'
                              : 'text-whatsapp-gray/30'
                          }`}
                        >
                          {step.name}
                        </span>
                      </div>
                    </div>
                    {index !== steps.length - 1 && (
                      <div className="mx-4 sm:mx-8">
                        <ChevronRight
                          className={`h-5 w-5 transition-colors duration-300 ${
                            index < currentStep
                              ? 'text-whatsapp-primaryGreen'
                              : 'text-whatsapp-gray/30'
                          }`}
                        />
                      </div>
                    )}
                  </motion.li>
                ))}
              </ol>
            </nav>
          </motion.div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
              >
                {plans.map((plan) => (
                  <motion.div
                    key={plan.id}
                    whileHover={{ y: -5 }}
                    className={`bg-whatsapp-secondaryGreen/80 backdrop-blur-sm rounded-2xl p-8 border ${
                      selectedPlan?.id === plan.id
                        ? 'border-whatsapp-primaryGreen shadow-lg shadow-whatsapp-primaryGreen/20'
                        : 'border-whatsapp-gray/30 hover:border-whatsapp-primaryGreen/50'
                    } transition-all duration-300`}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-whatsapp-primaryGreen/20 rounded-lg">
                        <Package className="w-6 h-6 text-whatsapp-primaryGreen" />
                      </div>
                      <h3 className="text-xl font-semibold text-white">
                        {plan.name}
                      </h3>
                    </div>
                    <div className="space-y-6">
                      <div className="bg-whatsapp-gray/50 p-6 rounded-xl border border-whatsapp-gray/30">
                        <p className="text-sm text-gray-400 mb-2">Base Price</p>
                        <p className="text-2xl font-bold text-white">
                          ${plan.basePrice}
                          <span className="text-sm text-gray-400">
                            /project
                          </span>
                        </p>
                      </div>
                      <div className="bg-whatsapp-gray/50 p-6 rounded-xl border border-whatsapp-gray/30">
                        <p className="text-sm text-gray-400 mb-2">
                          Evaluation Price
                        </p>
                        <p className="text-2xl font-bold text-white">
                          ${plan.evaluationPrice}
                          <span className="text-sm text-gray-400">
                            /evaluation
                          </span>
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handlePlanSelect(plan)}
                        className="w-full flex items-center justify-center gap-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen py-3 px-6 rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-all duration-300 font-medium text-sm"
                      >
                        <span>Select Plan</span>
                        <ArrowRight size={16} />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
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
                  <Elements stripe={stripePromise}>
                    <CheckoutForm
                      plan={selectedPlan}
                      onSuccess={handlePaymentSuccess}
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
    </motion.div>
  );
};

export default PricingPage;
