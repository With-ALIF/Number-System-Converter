import { useState } from 'react';
import Header from './components/Header.jsx';
import HeroSection from './components/HeroSection.jsx';
import Converter from './components/Converter.jsx';
import Arithmetic from './components/Arithmetic.jsx';
import Bitwise from './components/Bitwise.jsx';
import Complements from './components/Complements.jsx';
import ComplementArithmetic from './components/ComplementArithmetic.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('converter');
  const [inputValue, setInputValue] = useState('');
  const [sourceBase, setSourceBase] = useState('decimal');
  const [targetBase, setTargetBase] = useState('binary');
  const [conversion, setConversion] = useState(null);
  const [steps, setSteps] = useState(null);

  return (
    <div className="app-shell">
      <Header activePage={activePage} onChangePage={setActivePage} />
      <main className="main-content">
        <HeroSection activePage={activePage} />
        <div className="container workspace-grid">
          {activePage === 'arithmetic' ? (
            <Arithmetic />
          ) : activePage === 'bitwise' ? (
            <Bitwise />
          ) : activePage === 'complements' ? (
            <Complements />
          ) : activePage === 'complement-arithmetic' ? (
            <ComplementArithmetic />
          ) : (
            <Converter
              inputValue={inputValue}
              setInputValue={setInputValue}
              sourceBase={sourceBase}
              setSourceBase={setSourceBase}
              targetBase={targetBase}
              setTargetBase={setTargetBase}
              conversion={conversion}
              setConversion={setConversion}
              steps={steps}
              setSteps={setSteps}
            />
          )}
        </div>
      </main>
      <Footer onChangePage={setActivePage} />
    </div>
  );
}
