
import { createRoot } from 'react-dom/client'
import React from "react";
import './index.css'
import App from './App.tsx'
import './style/global.css'

import { AuthProvider } from './context/AuthContext.tsx';


createRoot(document.getElementById('root')!).render(
   <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
)
