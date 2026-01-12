import axios from 'axios';
import config from '../config';
import { Error } from '../config/helpers/toast-helper';

// export const baseUrl = 'http://localhost:3000';
export const baseUrl =
  window.location.hostname === 'localhost'
    ? config.DEV.BE_URL
    : config.PROD.BE_URL;

/**
 * Makes a POST request
 * @param {string} url - The API endpoint URL
 * @param {any} data - The request body data
 * @param {string} credentials - Authorization token
 * @param {Object} options - Optional configuration
 * @param {boolean} options.showErrorToast - Whether to show error toast on failure (default: false)
 * @returns {Promise<any>} The response data
 */
export const Post = async (url, data, credentials, options = {}) => {
  const { showErrorToast = false } = options;
  try {
    const response = await axios.post(url, data, {
      headers: { ...{ Authorization: credentials } },
    });
    return response.data;
  } catch (error) {
    if (showErrorToast) {
      Error(error.response?.data?.message || 'Request failed');
    }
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
  const { showErrorToast = false } = options;
  try {
    const response = await axios.get(url, {
      headers: { Authorization: credentials },
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    console.error('Error in Get request:', error.message);
    // if (showErrorToast) {
    //   Error(error.response?.data?.message || 'Request failed');
    // }
    throw error;
  }
};

/**
 * Makes a PUT request
 * @param {string} url - The API endpoint URL
 * @param {any} data - The request body data
 * @param {string} credentials - Authorization token
 * @param {Object} options - Optional configuration
 * @param {boolean} options.showErrorToast - Whether to show error toast on failure (default: false)
 * @returns {Promise<any>} The response data
 */
export const Put = async (url, data, credentials, options = {}) => {
  const { showErrorToast = false } = options;
  try {
    const response = await axios.put(url, data, {
      headers: { ...{ Authorization: credentials } },
    });
    return response.data;
  } catch (error) {
    if (showErrorToast) {
      Error(error.response?.data?.message || 'Request failed');
    }
    throw error;
  }
};

/**
 * Makes a DELETE request
 * @param {string} url - The API endpoint URL
 * @param {any} data - The request body data
 * @param {string} credentials - Authorization token
 * @param {Object} options - Optional configuration
 * @param {boolean} options.showErrorToast - Whether to show error toast on failure (default: false)
 * @returns {Promise<any>} The response data
 */
export const Delete = async (url, data, credentials, options = {}) => {
  const { showErrorToast = false } = options;
  try {
    const response = await axios.delete(url, {
      headers: { ...{ Authorization: credentials } },
      data: data, // Include body data for DELETE requests
    });
    return response.data;
  } catch (error) {
    if (showErrorToast) {
      Error(error.response?.data?.message || 'Delete operation failed');
    }
    throw error;
  }
};
