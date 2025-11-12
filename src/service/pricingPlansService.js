import { baseUrl, Delete, Get, Post, Put } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const getPricingPlans = async () => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Get(
      `${baseUrl}/billing/pricing-plans`,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error fetching pricing plans:', error);
    throw error;
  }
};

export const createPaymentMethod = async (organizationId, paymentMethodId) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Post(
      `${baseUrl}/billing/payment-methods/organization/${organizationId}`,
      { paymentMethodId },
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error creating payment method:', error);
    throw error;
  }
};

export const getPaymentMethod = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Get(
      `${baseUrl}/billing/payment-methods/organization/${organizationId}`,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error fetching payment method:', error);
    throw error;
  }
};

export const createSubscription = async (data) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Post(
      `${baseUrl}/billing/subscriptions`,
      data,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
};

export const updateSubscription = async (subscriptionId, data) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Put(
      `${baseUrl}/billing/subscriptions/${subscriptionId}`,
      data,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error updating subscription:', error);
    throw error;
  }
};

export const generateImmediateInvoice = async (payload) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Post(
      `${baseUrl}/billing/invoices/generate`,
      payload,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error generating invoice:', error);
    throw error;
  }
};

export const getMonthlyUsage = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Get(
      `${baseUrl}/billing/monthly-usage/${organizationId}`,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error fetching monthly usage:', error);
    throw error;
  }
};

export const payInvoice = async (invoiceId, data = {}) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Post(
      `${baseUrl}/billing/invoices/${invoiceId}/pay`,
      data,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error paying invoice:', error);
    throw error;
  }
};

export const getInvoices = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Get(
      `${baseUrl}/billing/invoices/organization/${organizationId}`,
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error fetching invoices:', error);
    throw error;
  }
};

export const removePaymentMethod = async (
  organizationId,
  cancelSubscription = false
) => {
  try {
    let { Authorization } = UserCredentials();
    const url = `${baseUrl}/billing/payment-methods/organization/${organizationId}${
      cancelSubscription ? '?cancelSubscription=true' : ''
    }`;
    const response = await Delete(url, {}, Authorization);
    return response;
  } catch (error) {
    console.error('Error removing payment method:', error);
    throw error;
  }
};

export const cancelSubscription = async (subscriptionId, immediate = false) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Post(
      `${baseUrl}/billing/subscriptions/${subscriptionId}/cancel`,
      { immediate },
      Authorization
    );
    return response;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw error;
  }
};
