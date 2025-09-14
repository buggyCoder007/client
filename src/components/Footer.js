import React from 'react';
import { Box, Typography, Container } from '@mui/material';

const Footer = () => {
  return (
    <Box
      sx={{
        width: '100%',
        backgroundColor: 'primary.main', // Using Material-UI theme color
        color: 'white',
        padding: '20px 0',
        marginTop: 'auto', // Pushes footer to the bottom
        textAlign: 'center',
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" color="inherit">
          {'© '}
          {new Date().getFullYear()}
          {' Shopee. All rights reserved.'}
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
