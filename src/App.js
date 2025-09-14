import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import HeaderMUI from './components/HeaderMUI';
import Footer from './components/Footer';
import Home from './components/Home';
import Login from './components/Login';
import Signup from './components/Signup';
import ProductList from './components/ProductList';
import ProductDetails from './components/ProductDetails';
import ProductForm from './components/ProductForm';
import Cart from './components/Cart';
import Wishlist from './components/Wishlist';
import Checkout from './components/Checkout'; // New import
import PrivateRoute from './components/PrivateRoute'; // Import PrivateRoute
import AddUser from './components/AddUser'; // Import AddUser
import UserList from './components/UserList'; // Import UserList
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import './App.css'; // Keep this import
import { NotificationProvider } from './contexts/NotificationContext'; // New import
import { CartWishlistProvider } from './contexts/CartWishlistContext'; // New import

const theme = createTheme({
  palette: {
    primary: {
      main: '#000000',
    },
    secondary: {
      main: '#333333',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <CartWishlistProvider>
          <Router>
            <HeaderMUI />
        <main className="container" style={{ flexGrow: 1, padding: '20px 0' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route
            path="/create-product"
            element={
              <PrivateRoute>
                <ProductForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/add-user"
            element={
              <PrivateRoute>
                <AddUser />
              </PrivateRoute>
            }
          />
          <Route
            path="/users"
            element={
              <PrivateRoute>
                <UserList />
              </PrivateRoute>
            }
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} /> {/* New route */}
        </Routes>
      </main>
      <Footer />
    </Router>
        </CartWishlistProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;
