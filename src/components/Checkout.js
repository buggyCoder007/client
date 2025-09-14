import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import {
  Container,
  Typography,
  Box,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  TextField,
  Button,
  Paper,
  Divider,
  Card,
  CardMedia,
  CardContent,
} from '@mui/material';

const Checkout = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [upiId, setUpiId] = useState('');
  const navigate = useNavigate();
  const showNotification = useNotification();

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

  const handlePaymentMethodChange = (event) => {
    setPaymentMethod(event.target.value);
  };

  const handleCardDetailsChange = (event) => {
    setCardDetails({ ...cardDetails, [event.target.name]: event.target.value });
  };

  const handleUpiIdChange = (event) => {
    setUpiId(event.target.value);
  };

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0).toFixed(2);
  };

  const handlePlaceOrder = async () => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token'),
        },
      };

      const orderData = {
        paymentMethod,
        // In a real app, cardDetails/upiId would be sent to a payment gateway
        // For simulation, we just send the method.
      };

      await axios.post('/api/orders', orderData, config);
      showNotification('Order placed successfully!', 'success');
      setCart(null); // Clear cart state on frontend
      navigate('/products'); // Redirect to products or an order confirmation page
    } catch (err) {
      console.error(err.response ? err.response.data : err.message);
      showNotification(`Error placing order: ${err.response ? err.response.data.msg : err.message}`, 'error');
    }
  };

  if (loading) return <Typography>Loading cart...</Typography>;
  if (error) return <Typography color="error">Error: {error}</Typography>;
  if (!cart || cart.items.length === 0) return <Typography>Your cart is empty. Please add items to proceed to checkout.</Typography>;

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Checkout
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Order Summary
        </Typography>
        <Box>
          {cart.items.map((item) => (
            <Card key={item.productId._id} sx={{ mb: 2, display: 'flex' }}>
              <CardMedia
                component="img"
                sx={{ width: 100, height: 100, objectFit: 'cover' }}
                image={item.productId.image?.startsWith('http') ? item.productId.image : `/${item.productId.image}`}
                alt={item.productId.name}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <CardContent sx={{ flex: '1 0 auto', pb: 1 }}>
                  <Typography variant="h6" component="div" gutterBottom>
                    {item.productId.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ₹{item.price.toFixed(2)} × {item.quantity}
                  </Typography>
                </CardContent>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', pr: 2 }}>
                <Typography variant="h6">
                  ₹{(item.quantity * item.price).toFixed(2)}
                </Typography>
              </Box>
            </Card>
          ))}
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2 }}>
            <Typography variant="h6">Total</Typography>
            <Typography variant="h6">₹{calculateTotal()}</Typography>
          </Box>
        </Box>
      </Paper>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <FormControl component="fieldset">
          <FormLabel component="legend">Select Payment Method</FormLabel>
          <RadioGroup
            aria-label="payment-method"
            name="payment-method"
            value={paymentMethod}
            onChange={handlePaymentMethodChange}
          >
            <FormControlLabel value="Cash on Delivery" control={<Radio />} label="Cash on Delivery (COD)" />
            <FormControlLabel value="Credit Card" control={<Radio />} label="Credit Card" />
            <FormControlLabel value="Debit Card" control={<Radio />} label="Debit Card" />
            <FormControlLabel value="UPI" control={<Radio />} label="UPI" />
          </RadioGroup>
        </FormControl>

        {paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card' ? (
          <Box sx={{ mt: 2 }}>
            <TextField
              label="Card Number"
              name="cardNumber"
              value={cardDetails.cardNumber}
              onChange={handleCardDetailsChange}
              fullWidth
              margin="normal"
              inputProps={{ maxLength: 16 }}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Expiry Date (MM/YY)"
                name="expiryDate"
                value={cardDetails.expiryDate}
                onChange={handleCardDetailsChange}
                fullWidth
                margin="normal"
                inputProps={{ maxLength: 5 }}
              />
              <TextField
                label="CVV"
                name="cvv"
                value={cardDetails.cvv}
                onChange={handleCardDetailsChange}
                fullWidth
                margin="normal"
                inputProps={{ maxLength: 3 }}
              />
            </Box>
            <Typography variant="caption" color="textSecondary">
              (Payment details are for demonstration only and will not be processed.)
            </Typography>
          </Box>
        ) : null}

        {paymentMethod === 'UPI' ? (
          <Box sx={{ mt: 2 }}>
            <TextField
              label="UPI ID"
              name="upiId"
              value={upiId}
              onChange={handleUpiIdChange}
              fullWidth
              margin="normal"
            />
            <Typography variant="caption" color="textSecondary">
              (UPI payment is simulated.)
            </Typography>
          </Box>
        ) : null}
      </Paper>

      <Button
        variant="contained"
        color="primary"
        fullWidth
        size="large"
        onClick={handlePlaceOrder}
        sx={{ mt: 3 }}
      >
        Place Order
      </Button>
    </Container>
  );
};

export default Checkout;
