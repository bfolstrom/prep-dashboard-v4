import React from 'react';
import { AuthWrapper } from './components/AuthWrapper';
import { Dashboard } from './components/Dashboard';

export default function App() {
  return (
    <AuthWrapper>
      <Dashboard />
    </AuthWrapper>
  );
}
