import { CURRENCY } from './constants';

/**
 * Format price with currency symbol
 * @param {number} price - Price to format
 * @param {boolean} includeSymbol - Whether to include currency symbol
 * @returns {string} Formatted price
 */
export const formatPrice = (price, includeSymbol = true) => {
  if (typeof price !== 'number') return '0.00';
  
  const formattedPrice = price.toFixed(2);
  return includeSymbol ? `${CURRENCY.SYMBOL}${formattedPrice}` : formattedPrice;
};

/**
 * Format date to readable string
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date
 */
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Calculate total cart value
 * @param {Array} cartItems - Array of cart items
 * @returns {number} Total value
 */
export const calculateCartTotal = (cartItems) => {
  if (!Array.isArray(cartItems)) return 0;
  
  return cartItems.reduce((total, item) => {
    return total + (item.quantity * item.price);
  }, 0);
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result with isValid and message
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return {
      isValid: false,
      message: 'Password must be at least 6 characters long'
    };
  }
  
  return {
    isValid: true,
    message: 'Password is valid'
  };
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Get file size in human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Generate random ID
 * @param {number} length - Length of ID
 * @returns {string} Random ID
 */
export const generateRandomId = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

/**
 * Debounce function to limit function calls
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {function} Debounced function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Check if user has specific role
 * @param {object} user - User object
 * @param {string} role - Role to check
 * @returns {boolean} Has role
 */
export const hasRole = (user, role) => {
  return user && user.role === role;
};

/**
 * Get image URL with fallback
 * @param {string} imageUrl - Image URL
 * @param {string} fallback - Fallback URL
 * @returns {string} Final image URL
 */
export const getImageUrl = (imageUrl, fallback = '/images/placeholder.png') => {
  if (!imageUrl) return fallback;
  
  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http')) return imageUrl;
  
  // If it starts with /, return as is (relative URL)
  if (imageUrl.startsWith('/')) return imageUrl;
  
  // Otherwise, prepend with /
  return `/${imageUrl}`;
};
