import { baseUrl, Get } from './index';

// Get affiliate user info by ID
export const getAffiliateUserById = async (affiliateId) => {
  try {
    const response = await Get(
      `${baseUrl}/affiliate-users/info/${affiliateId}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching affiliate user:', error);
    throw error;
  }
};
