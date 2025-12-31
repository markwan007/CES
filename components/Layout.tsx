import React from 'react';
import { ViewState } from '../types';
import { Home, ArrowLeft } from 'lucide-react';
import { useSaved } from '../contexts/SavedContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface LayoutProps {
  children: React.ReactNode;
  view: ViewState;
  setView: (v: ViewState) => void;
  title?: string;
  hideHeader?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, view, setView, title, hideHeader = false }) => {
  const { savedIds } = useSaved();
  const { login, isAdmin, currentUser, logout } = useAuth();
  const { t } = useLanguage();

  const handleAdminLogin = () => {
    if (currentUser) {
        if (confirm(`Logged in as ${currentUser.email}. Logout?`)) {
            logout();
        }
        return;
    }
    const email = prompt("Enter Admin Email for Super Access:");
    if (email) {
      login(email);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 flex flex-col">
      {/* Language Switcher - Always visible in top right */}
      <div className="absolute top-3 right-4 z-[70]">
        <LanguageSwitcher />
      </div>

      {/* Only show Header on non-home pages to keep Home minimalist */}
      {view !== 'home' && !hideHeader && (
        <header className="sticky top-0 z-50 bg-white border-b-2 border-black px-4 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setView('home')}
              className="p-1 hover:bg-gray-100 rounded-md transition-colors"
              aria-label="Go Home"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold tracking-tight">CES Connect</h1>
          </div>
          <button 
            onClick={() => setView('saved')}
            className="text-xs font-bold uppercase tracking-wider border-b-2 border-transparent hover:border-black transition-all"
          >
            {t('header.saved')} [ {savedIds.length} ]
          </button>
        </header>
      )}
      
      {title && !hideHeader && (
        <div className="bg-black text-white px-4 py-2 sticky top-[57px] z-40 shadow-md">
           <h2 className="text-sm uppercase font-bold tracking-wider">{title}</h2>
        </div>
      )}

      {isAdmin && (
          <div className="bg-red-600 text-white text-[10px] font-bold uppercase text-center py-1 tracking-widest sticky top-0 z-[60]">
              {t('footer.admin.banner')}
          </div>
      )}

      <main className="max-w-md mx-auto p-4 pb-20 w-full flex-grow">
        {children}
      </main>

      <footer className="max-w-md mx-auto p-4 text-center text-xs text-gray-400 pb-8 mt-auto w-full">
        <p className="mb-2">{t('footer.copyright')}</p>
        <button 
            onClick={handleAdminLogin}
            className={`uppercase tracking-widest font-bold ${isAdmin ? 'text-red-600' : 'text-gray-200 hover:text-gray-400'}`}
        >
            {isAdmin ? t('footer.admin.active') : t('footer.admin')}
        </button>
      </footer>
    </div>
  );
};
