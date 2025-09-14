import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import authService from '../services/authService';

const CartWishlistContext = createContext();

export const useCartWishlist = () => {
  const context = useContext(CartWishlistContext);
  if (!context) {
    throw new Error('useCartWishlist must be used within a CartWishlistProvider');
  }
  return context;
};

export const CartWishlistProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Function to get cart count
  const fetchCartCount = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) {
        setCartCount(0);
        return;
      }

      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };

      const response = await axios.get('/api/cart', config);
      const cart = response.data;
      
      // Calculate total items in cart
      const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalItems);
    } catch (error) {
      // Cart might not exist for user, which is fine
      setCartCount(0);
    }
  };

  // Function to get wishlist count
  const fetchWishlistCount = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) {
        setWishlistCount(0);
        return;
      }

      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };

      const response = await axios.get('/api/wishlist', config);
      const wishlist = response.data;
      
      // Count items in wishlist
      setWishlistCount(wishlist.items.length);
    } catch (error) {
      // Wishlist might not exist for user, which is fine
      setWishlistCount(0);
    }
  };

  // Function to refresh both counts
  const refreshCounts = async () => {
    setLoading(true);
    await Promise.all([fetchCartCount(), fetchWishlistCount()]);
    setLoading(false);
  };

  // Function to update cart count (called when items are added/removed)
  const updateCartCount = (newCount) => {
    setCartCount(newCount);
  };

  // Function to update wishlist count (called when items are added/removed)
  const updateWishlistCount = (newCount) => {
    setWishlistCount(newCount);
  };

  // Function to increment cart count
  const incrementCartCount = (quantity = 1) => {
    setCartCount(prev => prev + quantity);
  };

  // Function to decrement cart count
  const decrementCartCount = (quantity = 1) => {
    setCartCount(prev => Math.max(0, prev - quantity));
  };

  // Function to increment wishlist count
  const incrementWishlistCount = () => {
    setWishlistCount(prev => prev + 1);
  };

  // Function to decrement wishlist count
  const decrementWishlistCount = () => {
    setWishlistCount(prev => Math.max(0, prev - 1));
  };

  // Function to reset counts (on logout)
  const resetCounts = () => {
    setCartCount(0);
    setWishlistCount(0);
  };

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      refreshCounts();
    }

    // Listen for login status changes
    const handleLoginStatusChange = () => {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        refreshCounts();
      } else {
        resetCounts();
      }
    };

    window.addEventListener('loginStatusChange', handleLoginStatusChange);

    return () => {
      window.removeEventListener('loginStatusChange', handleLoginStatusChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    cartCount,
    wishlistCount,
    loading,
    refreshCounts,
    updateCartCount,
    updateWishlistCount,
    incrementCartCount,
    decrementCartCount,
    incrementWishlistCount,
    decrementWishlistCount,
    resetCounts,
    fetchCartCount,
    fetchWishlistCount,
  };

  return (
    <CartWishlistContext.Provider value={value}>
      {children}
    </CartWishlistContext.Provider>
  );
};

export default CartWishlistContext;
