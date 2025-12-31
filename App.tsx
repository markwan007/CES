import React, { useState } from 'react';
import { ViewState, VisitorRole } from './types';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { VisitorFeed } from './pages/VisitorFeed';
import { ExhibitorFlow } from './pages/ExhibitorFlow';
import { SavedList } from './pages/SavedList';
import { SavedProvider } from './contexts/SavedContext';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';

const AppContent: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [selectedRole, setSelectedRole] = useState<VisitorRole>(null);
  const [initialSearchQuery, setInitialSearchQuery] = useState('');

  const getPageTitle = () => {
    if (view === 'visitor-feed') {
      if (selectedRole === 'media') return 'Media Feed';
      if (selectedRole === 'distributor') return 'Distributor Feed';
      if (selectedRole === 'service') return 'Service Feed';
    }
    if (view === 'exhibitor-search' || view === 'exhibitor-claim') return 'Exhibitor Portal';
    if (view === 'saved') return 'My Shortlist';
    return undefined;
  };

  const handleExhibitorSearch = (query: string) => {
    setInitialSearchQuery(query);
    setView('exhibitor-search');
  };

  return (
    <Layout view={view} setView={setView} title={getPageTitle()} hideHeader={view === 'visitor-feed' || view === 'saved'}>
      {view === 'home' && (
        <Home 
          setView={setView} 
          setRole={setSelectedRole} 
          onSearch={handleExhibitorSearch}
        />
      )}
      
      {view === 'visitor-feed' && selectedRole && (
        <VisitorFeed role={selectedRole} setView={setView} />
      )}

      {(view === 'exhibitor-search' || view === 'exhibitor-dashboard' || view === 'exhibitor-claim') && (
        <ExhibitorFlow 
          onBack={() => setView('home')} 
          initialQuery={initialSearchQuery}
        />
      )}

      {view === 'saved' && (
        <SavedList setView={setView} />
      )}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SavedProvider>
          <AppContent />
        </SavedProvider>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
