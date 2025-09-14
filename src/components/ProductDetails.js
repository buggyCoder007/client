
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { useCartWishlist } from '../contexts/CartWishlistContext';
import RecommendationService from '../services/recommendationService';

const ProductDetails = () => {
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();
  const showNotification = useNotification();
  const { incrementCartCount, incrementWishlistCount } = useCartWishlist();

  useEffect(() => {
    const fetchProductAndRecommendations = async () => {
      try {
        setLoading(true);
        
        // Fetch current product and all products in parallel
        const [productResponse, allProductsResponse] = await Promise.all([
          axios.get(`/api/products/${id}`),
          axios.get('/api/products')
        ]);
        
        const currentProduct = productResponse.data;
        const products = allProductsResponse.data;
        
        setProduct(currentProduct);
        
        // Calculate recommendations
        const recommendedProducts = RecommendationService.getRecommendations(
          currentProduct,
          products,
          4 // Show 4 recommended products
        );
        
        setRecommendations(recommendedProducts);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching product details:', error);
        setLoading(false);
        showNotification('Error loading product details', 'error');
      }
    };
    
    fetchProductAndRecommendations();
  }, [id, showNotification]);

  if (loading || !product) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        fontSize: '18px'
      }}>
        Loading...
      </div>
    );
  }

  const handleAddToCart = async () => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.post('/api/cart', { productId: product._id, quantity: 1 }, config);
      incrementCartCount(1);
      showNotification('Product added to cart!', 'success');
    } catch (error) {
      console.error(error.response.data.msg);
      showNotification(`Error: ${error.response.data.msg}`, 'error');
    }
  };

  const handleBuyNow = async () => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      // Add product to cart first
      await axios.post('/api/cart', { productId: product._id, quantity: 1 }, config);
      incrementCartCount(1);
      showNotification('Product added to cart!', 'success');
      
      // Navigate to checkout page
      navigate('/checkout');
    } catch (error) {
      console.error(error.response.data.msg);
      showNotification(`Error: ${error.response.data.msg}`, 'error');
    }
  };

  const handleAddToWishlist = async () => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.post('/api/wishlist', { productId: product._id }, config);
      incrementWishlistCount();
      showNotification('Product added to wishlist!', 'success');
    } catch (error) {
      console.error(error.response.data.msg);
      showNotification(`Error: ${error.response.data.msg}`, 'error');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '300px' }}>
          <img 
            src={product.image.startsWith('http') ? product.image : `/${product.image}`}
            alt={product.name}
            style={{
              width: '100%',
              maxWidth: '400px',
              height: '400px',
              objectFit: 'cover',
              borderRadius: '8px',
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
            }}
          />
        </div>
        <div style={{ flex: '1', minWidth: '300px' }}>
          <h2 style={{ marginBottom: '16px', fontSize: '2rem' }}>{product.name}</h2>
          <p style={{ marginBottom: '16px', lineHeight: '1.6', color: '#666' }}>{product.description}</p>
          <p style={{ marginBottom: '24px', fontSize: '1.5rem', fontWeight: 'bold', color: '#000' }}>₹{product.price}</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button 
              onClick={handleAddToCart}
              style={{
                padding: '12px 24px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              style={{
                padding: '12px 24px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Buy Now
            </button>
            <button 
              onClick={handleAddToWishlist}
              style={{
                padding: '12px 24px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Add to Wishlist
            </button>
          </div>
        </div>
      </div>
      
      {/* Recommendations Section */}
      {recommendations.length > 0 && (
        <div style={{ marginTop: '60px', borderTop: '1px solid #eee', paddingTop: '40px' }}>
          <h3 style={{ marginBottom: '30px', fontSize: '1.8rem', textAlign: 'center' }}>
            You Might Also Like
          </h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '20px',
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            {recommendations.map((recommendedProduct) => (
              <Link
                key={recommendedProduct._id}
                to={`/product/${recommendedProduct._id}`}
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1px solid #eee',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  backgroundColor: 'white'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                }}
              >
                <img
                  src={recommendedProduct.image.startsWith('http') ? recommendedProduct.image : `/${recommendedProduct.image}`}
                  alt={recommendedProduct.name}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderBottom: '1px solid #eee'
                  }}
                />
                <div style={{ padding: '16px' }}>
                  <h4 style={{ 
                    margin: '0 0 8px 0', 
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    lineHeight: '1.3',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {recommendedProduct.name}
                  </h4>
                  <p style={{ 
                    margin: '0 0 12px 0', 
                    color: '#666',
                    fontSize: '0.9rem',
                    lineHeight: '1.4',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {recommendedProduct.description}
                  </p>
                  <p style={{ 
                    margin: '0', 
                    fontSize: '1.2rem', 
                    fontWeight: 'bold',
                    color: '#007bff'
                  }}>
                    ₹{recommendedProduct.price}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
