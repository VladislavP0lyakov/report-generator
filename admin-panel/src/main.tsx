import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { UserProvider } from './context/UserContext';
import App from './App';
import { theme } from './components/theme';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <UserProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter><App /></BrowserRouter>
      </ThemeProvider>
    </UserProvider>
  </React.StrictMode>
);