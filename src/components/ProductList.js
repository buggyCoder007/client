
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useNotification } from '../contexts/NotificationContext';
import { useCartWishlist } from '../contexts/CartWishlistContext';
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
  Fab,
} from '@mui/material';
import { Add, ShoppingCart, Favorite } from '@mui/icons-material';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [wishlistItems, setWishlistItems] = useState(new Set());
  
  const navigate = useNavigate();
  const showNotification = useNotification();
  const { incrementCartCount, incrementWishlistCount, decrementWishlistCount } = useCartWishlist();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get('/api/products');
        setProducts(data);
        
        // Fetch wishlist if user is logged in
        const currentUser = authService.getCurrentUser();
        if (currentUser && localStorage.getItem('token')) {
          const config = {
            headers: {
              'x-auth-token': localStorage.getItem('token'),
            },
          };
          try {
            const wishlistRes = await axios.get('/api/wishlist', config);
            const wishlistProductIds = new Set(
              wishlistRes.data.items?.map(item => item.productId._id) || []
            );
            setWishlistItems(wishlistProductIds);
          } catch (wishlistError) {
            // Handle token validation errors
            if (wishlistError.response?.status === 401) {
              console.log('Token expired or invalid, logging out user');
              // Clear invalid session
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setUser(null);
              showNotification('Session expired. Please login again.', 'warning');
            } else {
              console.error('Failed to fetch wishlist:', wishlistError);
            }
          }
        }
        
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to load products');
        setLoading(false);
      }
    };

    fetchData();
    setUser(authService.getCurrentUser());
  }, [showNotification]);

  const handleAddToCart = async (productId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      showNotification('Please login to add items to cart', 'warning');
      navigate('/login');
      return;
    }

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.post('/api/cart', { productId, quantity: 1 }, config);
      incrementCartCount(1);
      showNotification('Product added to cart!', 'success');
    } catch (error) {
      console.error(error);
      showNotification(`Error: ${error.response?.data?.msg || 'Failed to add to cart'}`, 'error');
    }
  };

  const handleAddToWishlist = async (productId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      showNotification('Please login to add items to wishlist', 'warning');
      navigate('/login');
      return;
    }

    const isInWishlist = wishlistItems.has(productId);

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };

      if (isInWishlist) {
        // Remove from wishlist
        await axios.delete(`/api/wishlist/${productId}`, config);
        setWishlistItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
        decrementWishlistCount();
        showNotification('Product removed from wishlist!', 'success');
      } else {
        // Add to wishlist
        await axios.post('/api/wishlist', { productId }, config);
        setWishlistItems(prev => new Set(prev).add(productId));
        incrementWishlistCount();
        showNotification('Product added to wishlist!', 'success');
      }
    } catch (error) {
      console.error(error);
      
      // Handle token validation errors
      if (error.response?.status === 401) {
        // Clear invalid session
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        showNotification('Session expired. Please login again.', 'warning');
        navigate('/login');
      } else {
        showNotification(`Error: ${error.response?.data?.msg || 'Failed to update wishlist'}`, 'error');
      }
    }
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress size={50} />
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

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Our Products
        </Typography>
        {user && user.role === 'admin' && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={() => navigate('/create-product')}
          >
            Add Product
          </Button>
        )}
      </Box>

      {products.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No products available
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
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
                  cursor: 'pointer',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
                component={Link}
                to={`/product/${product._id}`}
              >
                <CardMedia
                  component="img"
                  height="240"
                  image={product.image.startsWith('http') ? product.image : `/${product.image}`}
                  alt={product.name}
                  sx={{ 
                    objectFit: 'cover',
                    backgroundColor: 'grey.200',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: '4px 4px 0 0',
                  }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography 
                    gutterBottom 
                    variant="h6" 
                    component="h3"
                    sx={{ 
                      fontWeight: 'bold',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {product.name}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      mb: 2,
                    }}
                  >
                    {product.description}
                  </Typography>
                  <Typography 
                    variant="h6" 
                    component="p" 
                    color="primary"
                    sx={{ fontWeight: 'bold' }}
                  >
                    ₹{product.price.toFixed(2)}
                  </Typography>
                </CardContent>
                
                {user && user.role !== 'admin' && (
                  <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                    <Button
                      size="small"
                      variant="contained"
                      color="primary"
                      startIcon={<ShoppingCart />}
                      onClick={(e) => handleAddToCart(product._id, e)}
                      sx={{ flex: 1, mr: 1 }}
                    >
                      Add to Cart
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={(e) => handleAddToWishlist(product._id, e)}
                      sx={{ 
                        minWidth: 'auto', 
                        px: 1,
                        backgroundColor: wishlistItems.has(product._id) ? '#fff' : '#000',
                        borderColor: '#000',
                        '&:hover': {
                          backgroundColor: wishlistItems.has(product._id) ? '#f5f5f5' : '#333',
                          borderColor: '#000'
                        }
                      }}
                    >
                      <Favorite 
                        sx={{ 
                          color: wishlistItems.has(product._id) ? '#000' : '#fff',
                        }} 
                      />
                    </Button>
                  </CardActions>
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Floating Action Button for Admin */}
      {user && user.role === 'admin' && (
        <Fab
          color="primary"
          aria-label="add product"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => navigate('/create-product')}
        >
          <Add />
        </Fab>
      )}
    </Container>
  );
};

export default ProductList;
