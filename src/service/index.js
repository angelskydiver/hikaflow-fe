import axios from 'axios';
import config from '../config';
import { Error } from '../config/helpers/toast-helper';

// export const baseUrl = 'http://localhost:3000';
export const baseUrl =
  window.location.hostname === 'localhost'
    ? config.DEV.BE_URL
    : config.PROD.BE_URL;

export const Post = async (url, data, credentials) => {
  try {
    const response = await axios.post(url, data, {
      headers: { ...{ Authorization: credentials } },
    });
    return response.data;
  } catch (error) {
    Error(error.response?.data?.message || 'Request failed');
    throw error;
  }
};

/**
 * Makes a GET request
 * @param {string} url - The API endpoint URL
 * @param {string} credentials - Authorization token
 * @param {Object} queryParams - Query parameters
 * @param {Object} options - Optional configuration
 * @param {boolean} options.showErrorToast - Whether to show error toast on failure (default: false)
 * @returns {Promise<any>} The response data
 */
export const Get = async (url, credentials, queryParams, options = {}) => {
  try {
    const response = await axios.get(url, {
      headers: { Authorization: credentials },
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    console.error('Error in Get request:', error.message);
    // Error toast is disabled by default - handle errors in calling code
    // To enable: pass { showErrorToast: true } in options parameter
    const { showErrorToast = false } = options;
    // if (showErrorToast) {
    //   Error(error.response?.data?.message || 'Request failed');
    // }
    throw error;
  }
};

export const Put = async (url, data, credentials) => {
  try {
    const response = await axios.put(url, data, {
      headers: { ...{ Authorization: credentials } },
    });
    return response.data;
  } catch (error) {
    Error(error.response?.data?.message || 'Request failed');
    throw error;
  }
};

export const Delete = async (url, data, credentials) => {
  try {
    const response = await axios.delete(url, {
      headers: { ...{ Authorization: credentials } },
      data: data, // Include body data for DELETE requests
    });
    return response.data;
  } catch (error) {
    Error(error.response?.data?.message || 'Delete operation failed');
    throw error;
  }
};
