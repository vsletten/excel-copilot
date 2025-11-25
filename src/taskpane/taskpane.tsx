import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from '../components/App';

// Ensure Office.js is ready before rendering
Office.onReady(() => {
  const container = document.getElementById('app');
  if (container) {
    const root = ReactDOM.createRoot(container);
    root.render(<App />);
  }
});