import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useCartWishlist } from '../contexts/CartWishlistContext';
import { AppBar, Toolbar, Typography, Button, IconButton, Box, Badge } from '@mui/material';
import { FaShoppingCart, FaHeart } from 'react-icons/fa'; // Assuming these are still desired icons

const HeaderMUI = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { cartCount, wishlistCount } = useCartWishlist();

  useEffect(() => {
    const updateLoginStatus = () => {
      const currentUser = authService.getCurrentUser();
      setUser(currentUser);
      console.log('Current user in Header:', currentUser);
    };

    updateLoginStatus(); // Initial check

    window.addEventListener('loginStatusChange', updateLoginStatus);

    return () => {
      window.removeEventListener('loginStatusChange', updateLoginStatus);
    };
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    navigate('/');
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            Shopee
          </Link>
        </Typography>

        <Box sx={{ display: { xs: 'none', md: 'flex' } }}> {/* Desktop navigation */}
          <Button color="inherit" component={Link} to="/products">
            Products
          </Button>
          {user && user.role === 'admin' && (
            <>
              <Button color="inherit" component={Link} to="/create-product">
                Add Product
              </Button>
              <Button color="inherit" component={Link} to="/add-user">
                Add User
              </Button>
              <Button color="inherit" component={Link} to="/users">
                User List
              </Button>
            </>
          )}
          {(user && user.role !== 'admin') && (
            <>
              <IconButton color="inherit" component={Link} to="/cart">
                <Badge badgeContent={cartCount} color="error">
                  <FaShoppingCart />
                </Badge>
              </IconButton>
              <IconButton color="inherit" component={Link} to="/wishlist">
                <Badge badgeContent={wishlistCount} color="error">
                  <FaHeart />
                </Badge>
              </IconButton>
            </>
          )}
          {user ? (
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          ) : (
            <>
              <Button color="inherit" component={Link} to="/login">
                Login
              </Button>
              <Button color="inherit" component={Link} to="/signup">
                Sign Up
              </Button>
            </>
          )}
        </Box>
        {/* Mobile navigation would typically go here with a Menu icon and Drawer */}
      </Toolbar>
    </AppBar>
  );
};

export default HeaderMUI;
