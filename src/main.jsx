import React from 'react';
import { createRoot } from 'react-dom/client';
import GPUGuide from './GPUGuide.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GPUGuide />
  </React.StrictMode>,
);
