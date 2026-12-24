import React from 'react';
import { useAuth } from './AuthContext.jsx';
import Auth from './Auth.jsx';
import Dashboard from './Dashboard.jsx';

export default function App() {
  const { token } = useAuth();
  return token ? <Dashboard /> : <Auth />;
}
