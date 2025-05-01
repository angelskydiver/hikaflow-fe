import { baseUrl, Get, Post, Put } from '.';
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

export const payInvoice = async (invoiceId) => {
  try {
    let { Authorization } = UserCredentials();
    const response = await Post(
      `${baseUrl}/billing/invoices/${invoiceId}/pay`,
      {},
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
