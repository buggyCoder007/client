
import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  const handleShopNow = () => {
    navigate('/products');
  };

  const handleExplore = () => {
    navigate('/products');
  };

  return (
    <div>
      <div className="jumbotron">
        <h1 className="display-4">Welcome to Our Cloth Store!</h1>
        <p className="lead">Your one-stop shop for the latest fashion trends.</p>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Summer Collection</h5>
              <p className="card-text">Up to 50% off on our new summer collection.</p>
              <button onClick={handleShopNow} className="btn btn-primary">Shop Now</button>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">New Arrivals</h5>
              <p className="card-text">Check out our latest arrivals for the season.</p>
              <button onClick={handleExplore} className="btn btn-primary">Explore</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
