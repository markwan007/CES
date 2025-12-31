import React, { useState } from 'react';
import { ViewState, VisitorRole } from '../types';
import { Mic, Briefcase, ShoppingBag, ArrowRight } from 'lucide-react';
import { resetDB } from '../services/db';
import { useLanguage } from '../contexts/LanguageContext';

interface HomeProps {
  setView: (v: ViewState) => void;
  setRole: (r: VisitorRole) => void;
  onSearch: (query: string) => void;
}

export const Home: React.FC<HomeProps> = ({ setView, setRole, onSearch }) => {
  const [searchInput, setSearchInput] = useState('');
  const { t } = useLanguage();

  const handleVisitor = (role: VisitorRole) => {
    setRole(role);
    setView('visitor-feed');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
  };

  return (
    // Using negative margins to break out of the Layout's padding for full-bleed effect on mobile
    <div className="-m-4 flex flex-col min-h-screen bg-white font-sans text-black">
      
      {/* SECTION 1: HERO - FOR EXHIBITORS (Approx 60% vertical space) */}
      <section className="flex-grow-[3] flex flex-col justify-center px-6 py-8 space-y-6">
        <header className="space-y-4">
          <h1 className="text-6xl font-extrabold tracking-tighter leading-[0.9] uppercase whitespace-pre-line">
            {t('home.title')}
          </h1>
          <p className="text-xl font-bold leading-tight">
             {t('home.subtitle')}
          </p>
        </header>

        <form onSubmit={handleSearchSubmit} className="w-full space-y-5 pt-4">
            <input 
              type="text" 
              placeholder={t('home.search.placeholder')}
              className="w-full h-14 px-4 text-lg font-bold border-2 border-black rounded-none focus:outline-none focus:bg-gray-50 placeholder:text-gray-400"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          <button 
            type="submit"
            className="w-full h-14 bg-[#FF4500] text-white text-lg font-bold uppercase tracking-wider border-2 border-black rounded-none flex items-center justify-center gap-2 hover:opacity-90 active:translate-y-0.5 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]"
          >
            {t('home.search.button')} <ArrowRight className="w-6 h-6 stroke-[3]" />
          </button>
        </form>
      </section>

      {/* SECTION 2: DIVIDER */}
      <div className="flex items-center w-full px-0">
         <div className="flex-grow border-t-2 border-black"></div>
         <div className="bg-black text-white text-xs font-bold px-3 py-1 mx-2">
            {t('home.or')}
         </div>
         <div className="flex-grow border-t-2 border-black"></div>
      </div>

      {/* SECTION 3: FOR VISITORS (Approx 40% vertical space) */}
      <section className="flex-grow-[2] bg-white px-6 py-10 space-y-6 pb-20">
        <h2 className="text-sm font-bold uppercase tracking-widest text-black">
          {t('home.visitor.title')}
        </h2>
        
        <div className="space-y-4">
            <button 
            onClick={() => handleVisitor('media')}
            className="w-full h-16 bg-white border-2 border-black text-black flex items-center px-6 gap-4 hover:bg-black hover:text-white transition-colors rounded-none group"
            >
            <Mic className="w-6 h-6 stroke-[2.5px]" />
            <span className="font-bold text-lg uppercase tracking-wide">{t('home.visitor.media')}</span>
            </button>

            <button 
            onClick={() => handleVisitor('distributor')}
            className="w-full h-16 bg-white border-2 border-black text-black flex items-center px-6 gap-4 hover:bg-black hover:text-white transition-colors rounded-none group"
            >
            <ShoppingBag className="w-6 h-6 stroke-[2.5px]" />
            <span className="font-bold text-lg uppercase tracking-wide">{t('home.visitor.buyer')}</span>
            </button>

            <button 
            onClick={() => handleVisitor('service')}
            className="w-full h-16 bg-white border-2 border-black text-black flex items-center px-6 gap-4 hover:bg-black hover:text-white transition-colors rounded-none group"
            >
            <Briefcase className="w-6 h-6 stroke-[2.5px]" />
            <span className="font-bold text-lg uppercase tracking-wide">{t('home.visitor.service')}</span>
            </button>
        </div>
        
        <div className="text-center pt-4">
             <button onClick={resetDB} className="text-[10px] font-bold uppercase tracking-widest text-gray-300 hover:text-black transition-colors">{t('home.reset')}</button>
        </div>
      </section>

    </div>
  );
};