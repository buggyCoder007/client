
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaHeart } from 'react-icons/fa';
import authService from '../services/authService';

const Header = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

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
    <header>
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <Link className="navbar-brand" to="/">Shopee</Link>
        <button className="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mr-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/products">Products</Link>
            </li>
            {user && user.role === 'admin' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/create-product">Add Product</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/add-user">Add User</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/users">User List</Link>
                </li>
              </>
            )}
          </ul>
          <ul className="navbar-nav">
            {(user && user.role !== 'admin') && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/cart"><FaShoppingCart /></Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/wishlist"><FaHeart /></Link>
                </li>
              </>
            )}
            {user ? (
              <li className="nav-item">
                <button className="btn btn-link nav-link" onClick={handleLogout}>Logout</button>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/signup">Sign Up</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;
