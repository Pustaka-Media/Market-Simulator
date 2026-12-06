import React from 'react';
import { MarketViewport } from './components/MarketViewport';

export const App: React.FC = () => {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-emerald-950">
      <MarketViewport />
    </div>
  );
};

export default App;
