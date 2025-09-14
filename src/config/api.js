// For production API base URL detection
const getApiBaseUrl = () => {
  if (process.env.NODE_ENV === 'production') {
    return process.env.REACT_APP_API_URL || '';
  }
  return 'http://localhost:5001';
};

export default getApiBaseUrl;
