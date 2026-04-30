import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MediaWorkbench } from './pages/MediaWorkbench';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<MediaWorkbench />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
