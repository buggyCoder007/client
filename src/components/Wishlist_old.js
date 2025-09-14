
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
  CardActions,
  Grid,
  Button,
  Box,
  CircularProgress,
  Alert,
  IconButton,
} from '@mui/material';
import { ShoppingCart, Delete, Favorite } from '@mui/icons-material';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [movingToCart, setMovingToCart] = useState({});
  
  const showNotification = useNotification();
  const { refreshCounts } = useCartWishlist();

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const config = {
          headers: {
            'x-auth-token': localStorage.getItem('token'),
          },
        };
        const res = await axios.get('/api/wishlist', config);
        setWishlist(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch wishlist');
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.delete(`/api/wishlist/${productId}`, config);
      
      // Update wishlist state after removal
      setWishlist((prevWishlist) => ({
        ...prevWishlist,
        items: prevWishlist.items.filter((item) => item.productId._id !== productId),
      }));
      
      // Refresh counts in header
      refreshCounts();
      
      showNotification('Product removed from wishlist!', 'success');
    } catch (error) {
      console.error(error.response?.data?.msg);
      showNotification(`Error: ${error.response?.data?.msg || 'Failed to remove item'}`, 'error');
    }
  };

  const handleMoveToCart = async (productId) => {
    setMovingToCart(prev => ({ ...prev, [productId]: true }));

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };

      // Add to cart
      await axios.post('/api/cart', { productId, quantity: 1 }, config);
      
      // Remove from wishlist
      await axios.delete(`/api/wishlist/${productId}`, config);
      
      // Update wishlist state
      setWishlist((prevWishlist) => ({
        ...prevWishlist,
        items: prevWishlist.items.filter((item) => item.productId._id !== productId),
      }));
      
      // Refresh counts in header
      refreshCounts();
      
      showNotification('Product moved to cart!', 'success');
    } catch (error) {
      console.error(error.response?.data?.msg);
      showNotification(`Error: ${error.response?.data?.msg || 'Failed to move to cart'}`, 'error');
    } finally {
      setMovingToCart(prev => ({ ...prev, [productId]: false }));
    }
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

  if (!wishlist || wishlist.items.length === 0) {
    return (
      <Container sx={{ mt: 4, textAlign: 'center' }}>
        <Box sx={{ py: 8 }}>
          <Favorite sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h4" gutterBottom color="text.secondary">
            Your wishlist is empty
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Save items you love for later by adding them to your wishlist.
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
        My Wishlist ({wishlist.items.length} {wishlist.items.length === 1 ? 'item' : 'items'})
      </Typography>

      <Grid container spacing={3}>
        {wishlist.items.map((item) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.productId._id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: (theme) => theme.shadows[8],
                },
              }}
            >
              <CardMedia
                component={Link}
                to={`/product/${item.productId._id}`}
                sx={{ textDecoration: 'none', color: 'inherit' }}
              >
                <Box
                  component="img"
                  sx={{
                    height: 200,
                    width: '100%',
                    objectFit: 'cover',
                  }}
                  src={item.productId.image?.startsWith('http') ? item.productId.image : `/${item.productId.image}`}
                  alt={item.productId.name}
                />
              </CardMedia>
              
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography 
                  gutterBottom 
                  variant="h6" 
                  component={Link}
                  to={`/product/${item.productId._id}`}
                  sx={{ 
                    textDecoration: 'none',
                    color: 'inherit',
                    fontWeight: 'bold',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    '&:hover': {
                      color: 'primary.main',
                    },
                  }}
                >
                  {item.productId.name}
                </Typography>
                
                <Typography 
                  variant="h6" 
                  color="primary.main"
                  sx={{ fontWeight: 'bold', mt: 1 }}
                >
                  ₹{item.productId.price.toFixed(2)}
                </Typography>
              </CardContent>
              
              <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  startIcon={movingToCart[item.productId._id] ? <CircularProgress size={16} /> : <ShoppingCart />}
                  onClick={() => handleMoveToCart(item.productId._id)}
                  disabled={movingToCart[item.productId._id]}
                  sx={{ flex: 1, mr: 1 }}
                >
                  {movingToCart[item.productId._id] ? 'Adding...' : 'Add to Cart'}
                </Button>
                
                <IconButton
                  color="error"
                  onClick={() => handleRemoveFromWishlist(item.productId._id)}
                  sx={{ ml: 1 }}
                >
                  <Delete />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Wishlist;

  const handleAddToCartFromWishlist = async (productId) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.post('/api/cart', { productId, quantity: 1 }, config);
      showNotification('Product added to cart!', 'success');
      // Optionally remove from wishlist after adding to cart
      handleRemoveFromWishlist(productId);
    } catch (error) {
      console.error(error.response.data.msg);
      showNotification(`Error: ${error.response.data.msg}`, 'error');
    }
  };

  if (loading) return <div>Loading wishlist...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!wishlist || wishlist.items.length === 0) return <div>Your wishlist is empty.</div>;

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">My Wishlist</h2>
      <table className="table table-striped table-bordered">
        <thead className="thead-dark">
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {wishlist.items.map((item) => (
            <tr key={item.productId._id}>
              <td>{item.productId.name}</td>
              <td>₹{item.productId.price.toFixed(2)}</td>
              <td>
                <button
                  className="btn btn-primary btn-sm mr-2"
                  onClick={() => handleAddToCartFromWishlist(item.productId._id)}
                >
                  Add to Cart
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleRemoveFromWishlist(item.productId._id)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Wishlist;
