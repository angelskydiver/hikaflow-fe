import { Get, Post } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';
import { baseUrl } from './index';

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

export const ClaimTaskCompletionDiscount = async () => {
  try {
    console.log('UserCredentials: ');
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/discount/claim-task-completion`,
      null,
      Authorization
    );
  } catch (error) {
    console.error('Error claiming task completion discount:', error);
    throw error;
  }
};

export const GetMyDiscounts = async () => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(`${baseUrl}/discount/my-discounts`, Authorization);
  } catch (error) {
    console.error('Error fetching discounts:', error);
    throw error;
  }
};

export const GetOrganizationDiscounts = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/discount/organization/${organizationId}`,
      Authorization
    );
  } catch (error) {
    console.error('Error fetching organization discounts:', error);
    throw error;
  }
};

export const GetActiveDiscounts = async (organizationId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/discount/active/${organizationId}`,
      Authorization
    );
  } catch (error) {
    console.error('Error fetching active discounts:', error);
    throw error;
  }
};

export const CreateDiscount = async (discountData) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/discount/create`,
      Authorization,
      discountData
    );
  } catch (error) {
    console.error('Error creating discount:', error);
    throw error;
  }
};
