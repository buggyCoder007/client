
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { useCartWishlist } from '../contexts/CartWishlistContext';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Button,
  IconButton,
  Box,
  Divider,
  CircularProgress,
  Alert,
  TextField,
  Paper,
} from '@mui/material';
import { Add, Remove, Delete, ShoppingCartCheckout } from '@mui/icons-material';

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingItems, setUpdatingItems] = useState({});
  
  const showNotification = useNotification();
  const { refreshCounts } = useCartWishlist();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const config = {
          headers: {
            'x-auth-token': localStorage.getItem('token'),
          },
        };
        const res = await axios.get('/api/cart', config);
        setCart(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch cart');
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleRemoveFromCart = async (productId) => {
    try {
      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.delete(`/api/cart/${productId}`, config);
      
      // Update cart state after removal
      setCart((prevCart) => ({
        ...prevCart,
        items: prevCart.items.filter((item) => item.productId._id !== productId),
      }));
      
      // Refresh cart count in header
      refreshCounts();
      
      showNotification('Product removed from cart!', 'success');
    } catch (error) {
      console.error(error.response?.data?.msg);
      showNotification(`Error: ${error.response?.data?.msg || 'Failed to remove item'}`, 'error');
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdatingItems(prev => ({ ...prev, [productId]: true }));

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };

      const res = await axios.put(`/api/cart/${productId}`, { quantity: newQuantity }, config);
      
      // Update local cart state
      setCart(res.data);
      
      // Refresh cart count in header
      refreshCounts();
      
      showNotification('Quantity updated!', 'success');
    } catch (error) {
      console.error(error.response?.data?.msg);
      showNotification(`Error: ${error.response?.data?.msg || 'Failed to update quantity'}`, 'error');
    } finally {
      setUpdatingItems(prev => ({ ...prev, [productId]: false }));
    }
  };

  const handleQuantityInputChange = (productId, value) => {
    const quantity = parseInt(value);
    if (!isNaN(quantity) && quantity >= 1) {
      handleUpdateQuantity(productId, quantity);
    }
  };

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Container sx={{ mt: 4, textAlign: 'center' }}>
        <Box sx={{ py: 8 }}>
          <Typography variant="h4" gutterBottom color="text.secondary">
            Your cart is empty
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Looks like you haven't added any items to your cart yet.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            component={Link}
            to="/products"
            size="large"
          >
            Continue Shopping
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Shopping Cart ({cart.items.length} {cart.items.length === 1 ? 'item' : 'items'})
      </Typography>

      <Grid container spacing={4}>
        {/* Cart Items */}
        <Grid item xs={12} md={8}>
          {cart.items.map((item) => (
            <Card key={item.productId._id} sx={{ mb: 2, display: 'flex' }}>
              <CardMedia
                component="img"
                sx={{ width: 120, height: 120, objectFit: 'cover' }}
                image={item.productId.image?.startsWith('http') ? item.productId.image : `/${item.productId.image}`}
                alt={item.productId.name}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <CardContent sx={{ flex: '1 0 auto' }}>
                  <Typography variant="h6" component="div" gutterBottom>
                    {item.productId.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Price: ₹{item.price.toFixed(2)}
                  </Typography>
                  
                  {/* Quantity Controls */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, gap: 1 }}>
                    <Typography variant="body2" sx={{ mr: 1 }}>
                      Quantity:
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => handleUpdateQuantity(item.productId._id, item.quantity - 1)}
                      disabled={item.quantity <= 1 || updatingItems[item.productId._id]}
                    >
                      <Remove />
                    </IconButton>
                    
                    <TextField
                      size="small"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleQuantityInputChange(item.productId._id, e.target.value)}
                      inputProps={{ min: 1, style: { textAlign: 'center', width: '60px' } }}
                      disabled={updatingItems[item.productId._id]}
                    />
                    
                    <IconButton
                      size="small"
                      onClick={() => handleUpdateQuantity(item.productId._id, item.quantity + 1)}
                      disabled={updatingItems[item.productId._id]}
                    >
                      <Add />
                    </IconButton>
                    
                    {updatingItems[item.productId._id] && (
                      <CircularProgress size={20} sx={{ ml: 1 }} />
                    )}
                  </Box>

                  {/* Item Total */}
                  <Typography variant="h6" sx={{ mt: 1, color: 'primary.main' }}>
                    ₹{(item.quantity * item.price).toFixed(2)}
                  </Typography>
                </CardContent>
                
                <Box sx={{ display: 'flex', alignItems: 'center', pl: 1, pb: 1 }}>
                  <IconButton
                    color="error"
                    onClick={() => handleRemoveFromCart(item.productId._id)}
                  >
                    <Delete />
                  </IconButton>
                </Box>
              </Box>
            </Card>
          ))}
        </Grid>

        {/* Order Summary */}
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              {cart.items.map((item) => (
                <Box key={item.productId._id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    {item.productId.name} × {item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    ₹{(item.quantity * item.price).toFixed(2)}
                  </Typography>
                </Box>
              ))}
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6">Total:</Typography>
              <Typography variant="h6" color="primary.main">
                ₹{calculateTotal().toFixed(2)}
              </Typography>
            </Box>
            
            <Button
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              component={Link}
              to="/checkout"
              startIcon={<ShoppingCartCheckout />}
            >
              Proceed to Checkout
            </Button>
            
            <Button
              variant="outlined"
              color="primary"
              fullWidth
              size="large"
              component={Link}
              to="/products"
              sx={{ mt: 2 }}
            >
              Continue Shopping
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Cart;
