
import axios from 'axios';
import setAuthToken from '../utils/setAuthToken'; // Import setAuthToken

const API_URL = '/api/users';

// Register user
const register = async (userData) => {
  const response = await axios.post(API_URL + '/register', userData);

  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
    // Decode token to get user data including role
    const decodedToken = JSON.parse(atob(response.data.token.split('.')[1]));
    localStorage.setItem('user', JSON.stringify(decodedToken.user));
    setAuthToken(response.data.token); // Set token for axios
    window.dispatchEvent(new Event('loginStatusChange')); // Dispatch event
  }

  return response.data;
};

// Login user
const login = async (userData) => {
  const response = await axios.post(API_URL + '/login', userData);

  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
    // Decode token to get user data including role
    const decodedToken = JSON.parse(atob(response.data.token.split('.')[1]));
    localStorage.setItem('user', JSON.stringify(decodedToken.user));
    setAuthToken(response.data.token); // Set token for axios
    window.dispatchEvent(new Event('loginStatusChange')); // Dispatch event
  }

  return response.data;
};

// Logout user
const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  setAuthToken(null); // Remove token from axios headers
  window.dispatchEvent(new Event('loginStatusChange')); // Dispatch event
};

// Get current user from local storage
const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

const authService = {
  register,
  login,
  logout,
  getCurrentUser,
};

export default authService;
