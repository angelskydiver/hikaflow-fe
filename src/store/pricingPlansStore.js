import { create } from 'zustand';
import {
  createPaymentMethod,
  getMonthlyUsage,
  getPricingPlans,
  updateSubscription,
} from '../service/pricingPlansService';

export const usePricingPlansStore = create((set, get) => ({
  plans: [],
  loading: false,
  error: null,
  monthlyUsage: null,
  previousInvoices: [],

  fetchPricingPlans: async () => {
    set({ loading: true, error: null });
    try {
      const plans = await getPricingPlans();
      set({ plans: plans || [], loading: false });
    } catch (error) {
      set({
        error: error.message || 'Failed to fetch pricing plans',
        loading: false,
      });
    }
  },

  addPaymentMethod: async (organizationId, paymentMethodId) => {
    set({ loading: true, error: null });
    try {
      if (!organizationId || !paymentMethodId) {
        throw new Error('Organization ID and Payment Method ID are required');
      }
      await createPaymentMethod(organizationId, paymentMethodId);
      set({ loading: false });
      return { success: true };
    } catch (error) {
      set({
        error: error.message || 'Failed to add payment method',
        loading: false,
      });
      return { success: false };
    }
  },

  updateSubscription: async (subscriptionId, data) => {
    set({ loading: true, error: null });
    try {
      if (!subscriptionId) {
        throw new Error('Subscription ID is required');
      }
      await updateSubscription(subscriptionId, data);
      set({ loading: false });
    } catch (error) {
      set({
        error: error.message || 'Failed to update subscription',
        loading: false,
      });
    }
  },

  fetchMonthlyUsage: async (organizationId) => {
    set({ loading: true, error: null });
    try {
      if (!organizationId) {
        throw new Error('Organization ID is required');
      }
      const data = await getMonthlyUsage(organizationId);
      set({
        monthlyUsage: data || null,
        previousInvoices: data?.invoices || [],
        loading: false,
      });
    } catch (error) {
      set({
        error: error.message || 'Failed to fetch monthly usage',
        loading: false,
        monthlyUsage: null,
        previousInvoices: [],
      });
    }
  },
}));
