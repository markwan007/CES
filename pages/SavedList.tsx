import React from 'react';
import { ViewState } from '../types';
import { useSaved } from '../contexts/SavedContext';
import { getExhibitors } from '../services/db';
import { Bookmark, MapPin, Mail, MessageCircle, AlertTriangle } from 'lucide-react';
import { Exhibitor } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface SavedListProps {
  setView: (v: ViewState) => void;
}

export const SavedList: React.FC<SavedListProps> = ({ setView }) => {
  const { savedIds, toggleSaved, clearSaved } = useSaved();
  const { t } = useLanguage();
  const allExhibitors = getExhibitors();
  
  const savedExhibitors = allExhibitors.filter(ex => savedIds.includes(ex.id));

  // Helper for Verification Badge (Duplicated simple component for independence)
  const VerificationBadge = ({ ex }: { ex: Exhibitor }) => {
      if (!ex.is_claimed) return null; 
      if (ex.isVerified) return null; 

      return (
          <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-700 bg-yellow-100 border border-yellow-300 px-1.5 py-0.5 w-fit mt-1">
              <AlertTriangle className="w-3 h-3" />
              <span>{t('badge.unverified')}</span>
          </div>
      );
  };

  return (
    <div className="-m-4 flex flex-col min-h-screen bg-white">
      {/* HEADER */}
      <header className="px-6 pt-10 pb-6 space-y-2">
        <button 
            onClick={() => setView('home')} 
            className="text-xs font-bold underline decoration-2 underline-offset-4 hover:opacity-70 uppercase tracking-widest"
        >
            {t('savedlist.back')}
        </button>
        <h1 className="text-3xl font-extrabold text-black uppercase tracking-tighter leading-none">
            {t('savedlist.title')}
        </h1>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-1">
            {t('savedlist.subtitle')}
        </p>
      </header>

      {/* CONTENT */}
      <div className="bg-white border-t-2 border-black min-h-screen">
        {savedExhibitors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 space-y-6">
                <div className="text-center text-gray-400 font-bold uppercase text-xs tracking-widest">
                    {t('savedlist.empty')}
                </div>
                <button 
                    onClick={() => setView('home')}
                    className="border-2 border-black px-6 py-3 font-bold uppercase text-xs hover:bg-black hover:text-white transition-colors"
                >
                    {t('savedlist.goadd')}
                </button>
            </div>
        ) : (
            <>
                {savedExhibitors.map((ex) => (
                    <div key={ex.id} className="border-b-2 border-black p-5 space-y-4 relative">
                        {/* Header */}
                        <div className="flex justify-between items-start pr-8">
                            <div>
                                <h3 className="font-extrabold text-xl uppercase leading-none tracking-tight break-words">
                                    {ex.company_name}
                                </h3>
                                <VerificationBadge ex={ex} />
                                <div className="mt-1">
                                    <span className="font-mono text-[10px] font-bold border border-black px-1.5 py-0.5 inline-flex items-center gap-1">
                                        <MapPin className="w-2.5 h-2.5" /> {t('savedlist.booth')} {ex.booth_number}
                                    </span>
                                </div>
                            </div>
                            <button 
                                onClick={() => toggleSaved(ex.id)}
                                className="absolute top-5 right-5 p-1"
                            >
                                <Bookmark className="w-5 h-5 stroke-black stroke-[2px] fill-black" />
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-2 gap-3 pt-1">
                            <a 
                                href={`mailto:${ex.official_email}?subject=Inquiry from Saved List`}
                                className="border-2 border-black text-center py-2 font-bold uppercase text-[10px] hover:bg-black hover:text-white transition-colors tracking-widest"
                            >
                                {t('savedlist.email')}
                            </a>
                             {ex.whatsapp ? (
                                <a 
                                    href={`https://wa.me/${ex.whatsapp}`}
                                    className="border-2 border-black text-center py-2 font-bold uppercase text-[10px] hover:bg-black hover:text-white transition-colors tracking-widest"
                                >
                                    {t('savedlist.whatsapp')}
                                </a>
                            ) : (
                                <button disabled className="border-2 border-gray-200 text-gray-300 text-center py-2 font-bold uppercase text-[10px] cursor-not-allowed tracking-widest">
                                    {t('savedlist.na')}
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                <div className="p-8 flex justify-center pb-20">
                    <button 
                        onClick={clearSaved}
                        className="text-xs font-bold text-red-600 uppercase tracking-widest underline underline-offset-4 decoration-2"
                    >
                        {t('savedlist.clear')}
                    </button>
                </div>
            </>
        )}
      </div>
    </div>
  );
};