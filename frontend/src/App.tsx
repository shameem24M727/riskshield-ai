import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Overview } from './pages/Overview';
import { Investigate } from './pages/Investigate';
import { Transactions } from './pages/Transactions';
import { AnalyzePayment } from './pages/AnalyzePayment';
import { Analytics } from './pages/Analytics';
import { ModelPerformance } from './pages/ModelPerformance';
import { Settings } from './pages/Settings';

export const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/investigate" element={<Investigate />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/analyze" element={<AnalyzePayment />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/model" element={<ModelPerformance />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
