import React, { useMemo, useState } from 'react';
import { VisitorRole, Exhibitor, ViewState } from '../types';
import { filterExhibitorsByRole, setExhibitorVerification } from '../services/db';
import { getTagLabel, getTagColor } from '../constants';
import { Card } from '../components/Card';
import { Mail, MessageCircle, MapPin, ArrowLeft, Bookmark, AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useSaved } from '../contexts/SavedContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface VisitorFeedProps {
  role: VisitorRole;
  setView: (v: ViewState) => void;
}

export const VisitorFeed: React.FC<VisitorFeedProps> = ({ role, setView }) => {
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const { isSaved, toggleSaved } = useSaved();
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  
  // Force update hack to refresh admin changes instantly without full reload
  const [_, setForceUpdate] = useState(0);

  const allExhibitors = useMemo(() => filterExhibitorsByRole(role), [role, _]);

  // Filter Logic
  const displayedExhibitors = useMemo(() => {
    if (selectedFilters.length === 0) return allExhibitors;
    return allExhibitors.filter(ex => 
      selectedFilters.some(filter => (ex.tags || []).includes(filter))
    );
  }, [allExhibitors, selectedFilters]);

  const toggleFilter = (filterId: string) => {
    setSelectedFilters(prev => 
      prev.includes(filterId) 
        ? prev.filter(f => f !== filterId)
        : [...prev, filterId]
    );
  };

  const toggleVerificationStatus = (ex: Exhibitor) => {
      setExhibitorVerification(ex.id, !ex.isVerified);
      setForceUpdate(prev => prev + 1);
  };

  const getRelevantTags = (exhibitor: Exhibitor) => {
    const tags = exhibitor.tags || [];
    return tags.map(tagId => ({
        id: tagId,
        label: getTagLabel(tagId),
        color: getTagColor(tagId, role || undefined)
    }));
  };

  // Helper for the bookmark button
  const BookmarkBtn = ({ id }: { id: string }) => {
    const saved = isSaved(id);
    return (
      <button 
        onClick={(e) => {
          e.stopPropagation(); // Prevent card clicks if we add them later
          toggleSaved(id);
        }}
        className="p-1 active:scale-90 transition-transform"
      >
        <Bookmark 
            className="w-5 h-5 stroke-black stroke-[2px]" 
            fill={saved ? "black" : "none"} 
        />
      </button>
    );
  };

  // Helper for Verification Badge
  const VerificationBadge = ({ ex }: { ex: Exhibitor }) => {
      if (!ex.is_claimed) return null; // Only claimed profiles have verification status
      if (ex.isVerified) return null; // We don't show a badge for verified (default assumption of trust), only warning for unverified.

      return (
          <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-700 bg-yellow-100 border border-yellow-300 px-1.5 py-0.5 w-fit mt-1">
              <AlertTriangle className="w-3 h-3" />
              <span>{t('badge.unverified')}</span>
          </div>
      );
  };

  // Admin Control Panel
  const AdminControls = ({ ex }: { ex: Exhibitor }) => {
      if (!isAdmin) return null;
      if (!ex.is_claimed) return null;

      return (
          <div className="mt-4 p-3 bg-black text-white border-t-2 border-red-500 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-1">
                <ShieldAlert className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-red-400 mb-2">
                  {t('admin.title')}
              </p>
              
              <div className="space-y-2 mb-3">
                   <div className="flex justify-between text-[10px] font-mono border-b border-gray-700 pb-1">
                       <span className="text-gray-400">{t('admin.status')}</span>
                       <span className={ex.isVerified ? "text-green-400" : "text-yellow-400"}>
                           {ex.isVerified ? t('admin.verified') : t('admin.pending')}
                       </span>
                   </div>
                   {ex.verificationProof && (
                       <div className="text-[10px] font-mono border-b border-gray-700 pb-1">
                           <span className="text-gray-400 block mb-0.5">{t('admin.proof')}</span>
                           <span className="text-white block break-all">{ex.verificationProof}</span>
                       </div>
                   )}
                   <div className="text-[10px] font-mono">
                        <span className="text-gray-400">{t('admin.email')}</span> <span className="text-white">{ex.official_email}</span>
                   </div>
              </div>

              <button 
                onClick={() => toggleVerificationStatus(ex)}
                className={`w-full py-2 text-[10px] font-bold uppercase tracking-widest border border-white hover:bg-white hover:text-black transition-colors ${ex.isVerified ? 'bg-red-900 text-white border-red-900' : 'bg-green-700 text-white border-green-700'}`}
              >
                  {ex.isVerified ? t('admin.revoke') : t('admin.approve')}
              </button>
          </div>
      );
  };

  // --- MEDIA SPECIFIC LAYOUT ---
  if (role === 'media') {
    const filters = [
        { id: 'media_launch', label: t('media.filter.launch') },
        { id: 'media_interview', label: t('media.filter.interview') },
        { id: 'media_sample', label: t('media.filter.sample') },
        { id: 'media_embargo', label: t('media.filter.embargo') },
    ];

    return (
      <div className="-m-4 flex flex-col min-h-screen bg-white">
        {/* 1. STICKY HEADER */}
        <header className="sticky top-0 z-50 bg-white border-b-2 border-black px-4 py-3 shadow-sm flex justify-between items-start">
          <div className="flex flex-col gap-0.5">
            <button 
              onClick={() => setView('home')} 
              className="text-[10px] font-bold text-gray-400 hover:text-black mb-1 w-fit uppercase tracking-widest transition-colors"
            >
               {t('media.home')}
            </button>
            <h1 className="text-xl font-extrabold uppercase tracking-tighter leading-none">
              {t('media.title')}
            </h1>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              {t('media.subtitle')}
            </p>
          </div>
           <button 
            onClick={() => setView('saved')}
            className="text-[10px] font-bold uppercase mt-1 border-b border-black"
          >
            {t('media.saved')}
          </button>
        </header>

        {/* 2. FILTER CONTROL PANEL (HERO) */}
        <div className="bg-white px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
                {filters.map(f => {
                    const isActive = selectedFilters.includes(f.id);
                    return (
                        <button
                            key={f.id}
                            onClick={() => toggleFilter(f.id)}
                            className={`
                                min-h-[48px] px-3 py-2 text-xs font-bold uppercase tracking-wider border-2 border-black flex items-center justify-center text-center leading-tight transition-all active:scale-95
                                ${isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-50'}
                            `}
                        >
                            {f.label}
                        </button>
                    )
                })}
            </div>

            <button 
                onClick={() => {
                   const el = document.getElementById('results-feed');
                   el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full h-12 bg-[#FF4500] text-white border-2 border-black font-bold text-sm uppercase tracking-widest shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all flex items-center justify-center"
            >
                {t('media.show')} ({displayedExhibitors.length})
            </button>
        </div>

        {/* DIVIDER */}
        <div className="border-b-2 border-black mb-4"></div>

        {/* 3. RESULTS FEED */}
        <div id="results-feed" className="px-4 pb-20 space-y-3">
             {displayedExhibitors.length === 0 ? (
                 <div className="text-center py-10 text-gray-400 font-bold uppercase text-xs tracking-wider">
                     {t('media.empty')}
                 </div>
             ) : displayedExhibitors.map(ex => (
                <Card key={ex.id} className="flex flex-col gap-2 relative">
                  <div className="flex justify-between items-start pr-6">
                    <div>
                      <h3 className="font-extrabold text-lg leading-none uppercase tracking-tight">{ex.company_name}</h3>
                      <VerificationBadge ex={ex} />
                      <div className="flex items-center text-xs font-bold font-mono text-gray-500 mt-1">
                        <MapPin className="w-3 h-3 mr-1" />
                        {t('media.booth')} {ex.booth_number}
                      </div>
                    </div>
                    <div className="absolute top-3 right-3">
                        <BookmarkBtn id={ex.id} />
                    </div>
                  </div>

                  {/* Refined Tags: Smaller, Mono font, Tighter padding */}
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {getRelevantTags(ex).map((tag, i) => (
                      <span key={i} className={`text-[9px] uppercase font-bold font-mono px-1.5 py-0.5 border border-black ${selectedFilters.includes(tag.id) ? 'bg-black text-white' : 'bg-gray-100 text-black'}`}>
                        {tag.label}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-0 mt-2 border-2 border-black">
                     <a 
                      href={`mailto:${ex.official_email}?subject=CES Connection Request: ${role}`}
                      className="flex items-center justify-center gap-2 p-2 bg-white hover:bg-gray-50 text-[10px] font-bold border-r-2 border-black uppercase tracking-wider"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {t('media.email')}
                    </a>
                    {ex.whatsapp ? (
                      <a 
                        href={`https://wa.me/${ex.whatsapp}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 p-2 bg-white hover:bg-gray-50 text-[10px] font-bold uppercase tracking-wider"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {t('media.whatsapp')}
                      </a>
                    ) : (
                        <div className="flex items-center justify-center gap-2 p-2 bg-gray-50 text-gray-300 text-[10px] font-bold uppercase tracking-wider cursor-not-allowed">
                            <MessageCircle className="w-3.5 h-3.5" />
                            {t('media.na')}
                        </div>
                    )}
                  </div>
                  
                  {/* ADMIN PANEL INJECTION */}
                  <AdminControls ex={ex} />
                </Card>
            ))}
        </div>
      </div>
    );
  }

  // --- DISTRIBUTOR / BUYER SPECIFIC LAYOUT (Swiss Design / Industrial Labeling) ---
  if (role === 'distributor') {
    const filters = [
        { id: 'need_distributor', label: t('distributor.filter.seeking') },
        { id: 'offer_factory', label: t('distributor.filter.oem') },
        { id: 'need_retail_buyer', label: t('distributor.filter.retail') },
        { id: 'b2b_solution', label: t('distributor.filter.b2b') },
    ];

    return (
      <div className="-m-4 flex flex-col min-h-screen bg-white">
        
        {/* 1. PAGE HEADER (Pure Text) */}
        <header className="px-6 pt-10 pb-6 space-y-2 flex justify-between items-start">
            <div>
                <button 
                onClick={() => setView('home')} 
                className="text-xs font-bold underline decoration-2 underline-offset-4 hover:opacity-70 uppercase tracking-widest block mb-2"
                >
                {t('distributor.back')}
                </button>
                <div>
                    <h1 className="text-2xl font-extrabold text-black uppercase tracking-tighter leading-none">
                    {t('distributor.title')}
                    </h1>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-1">
                    {t('distributor.subtitle')}
                    </p>
                </div>
            </div>
            <button 
                onClick={() => setView('saved')}
                className="text-xs font-bold uppercase border-b-2 border-black mt-8"
            >
                {t('distributor.saved')}
            </button>
        </header>

        {/* 2. FILTER CONTROL PANEL (Text-Only Grid) */}
        <div className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-2 mb-4">
                {filters.map(f => {
                    const isActive = selectedFilters.includes(f.id);
                    return (
                        <button
                            key={f.id}
                            onClick={() => toggleFilter(f.id)}
                            className={`
                                min-h-[48px] px-2 py-2 text-xs font-bold uppercase tracking-wider border-2 border-black flex items-center justify-center text-center leading-tight transition-none
                                ${isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-50'}
                            `}
                        >
                            {f.label}
                        </button>
                    )
                })}
            </div>

            <button 
                onClick={() => {
                   const el = document.getElementById('buyer-feed');
                   el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full h-12 bg-[#FF4500] text-white border-2 border-black font-bold text-sm uppercase tracking-widest flex items-center justify-center shadow-[3px_3px_0px_0px_black] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all"
            >
                {t('distributor.show')} ({displayedExhibitors.length})
            </button>
        </div>

        {/* 3. RESULTS FEED (Minimalist Cards) */}
        <div id="buyer-feed" className="bg-white border-t-2 border-black min-h-screen">
            {displayedExhibitors.length === 0 ? (
                 <div className="text-center py-20 text-gray-400 font-bold uppercase text-xs tracking-widest px-6">
                     {t('distributor.empty')}
                 </div>
            ) : displayedExhibitors.map((ex, index) => (
                <div key={ex.id} className="border-b-2 border-black p-5 space-y-4 relative group">
                    {/* Header */}
                    <div className="flex justify-between items-start pr-6">
                        <h3 className="font-extrabold text-xl uppercase leading-none tracking-tight break-words max-w-[90%]">
                            {ex.company_name}
                        </h3>
                        <div className="absolute top-5 right-5">
                            <BookmarkBtn id={ex.id} />
                        </div>
                    </div>
                    <div>
                         <VerificationBadge ex={ex} />
                         <span className="font-mono text-[10px] font-bold border border-black px-1.5 py-0.5 mt-1 inline-block">
                            {t('distributor.booth')} {ex.booth_number}
                        </span>
                    </div>

                    {/* Tags - Rationalized to Match Media (Mono, Small, Tight) */}
                    <div className="flex flex-wrap gap-1.5">
                         {getRelevantTags(ex).map((tag, i) => (
                            <span key={i} className="border border-black px-1.5 py-0.5 text-[9px] font-bold font-mono uppercase bg-white text-black">
                                {tag.label}
                            </span>
                        ))}
                    </div>

                    {/* Contact Buttons - Text Only */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                        <a 
                            href={`mailto:${ex.official_email}?subject=Buyer Inquiry`}
                            className="border-2 border-black text-center py-2 font-bold uppercase text-[10px] hover:bg-black hover:text-white transition-colors tracking-widest"
                        >
                            {t('distributor.email')}
                        </a>
                        {ex.whatsapp ? (
                            <a 
                                href={`https://wa.me/${ex.whatsapp}`}
                                className="border-2 border-black text-center py-2 font-bold uppercase text-[10px] hover:bg-black hover:text-white transition-colors tracking-widest"
                            >
                                {t('distributor.whatsapp')}
                            </a>
                        ) : (
                            <button disabled className="border-2 border-gray-200 text-gray-300 text-center py-2 font-bold uppercase text-[10px] cursor-not-allowed tracking-widest">
                                {t('distributor.na')}
                            </button>
                        )}
                    </div>
                    {/* ADMIN PANEL INJECTION */}
                    <AdminControls ex={ex} />
                </div>
            ))}
             <div className="py-20 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {t('distributor.endlist')}
             </div>
        </div>

      </div>
    );
  }
  
  // --- SERVICE / INVESTOR HUB LAYOUT (Swiss Design / Industrial Labeling) ---
  if (role === 'service') {
    const filters = [
        { id: 'need_investment', label: t('service.filter.investment') },
        { id: 'need_factory', label: t('service.filter.factory') },
        { id: 'need_pr_agency', label: t('service.filter.pr') },
        { id: 'need_us_support', label: t('service.filter.ussupport') },
    ];

    return (
      <div className="-m-4 flex flex-col min-h-screen bg-white">
        
        {/* 1. PAGE HEADER (Pure Text) */}
        <header className="px-6 pt-10 pb-6 space-y-2 flex justify-between items-start">
            <div>
                <button 
                onClick={() => setView('home')} 
                className="text-xs font-bold underline decoration-2 underline-offset-4 hover:opacity-70 uppercase tracking-widest block mb-2"
                >
                {t('service.back')}
                </button>
                <div>
                    <h1 className="text-2xl font-extrabold text-black uppercase tracking-tighter leading-none">
                    {t('service.title')}
                    </h1>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-1">
                    {t('service.subtitle')}
                    </p>
                </div>
            </div>
            <button 
                onClick={() => setView('saved')}
                className="text-xs font-bold uppercase border-b-2 border-black mt-8"
            >
                {t('service.saved')}
            </button>
        </header>

        {/* 2. FILTER CONTROL PANEL (Text-Only Grid) */}
        <div className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-2 mb-4">
                {filters.map(f => {
                    const isActive = selectedFilters.includes(f.id);
                    return (
                        <button
                            key={f.id}
                            onClick={() => toggleFilter(f.id)}
                            className={`
                                min-h-[48px] px-2 py-2 text-xs font-bold uppercase tracking-wider border-2 border-black flex items-center justify-center text-center leading-tight transition-none
                                ${isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-50'}
                            `}
                        >
                            {f.label}
                        </button>
                    )
                })}
            </div>

            <button 
                onClick={() => {
                   const el = document.getElementById('service-feed');
                   el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full h-12 bg-[#FF4500] text-white border-2 border-black font-bold text-sm uppercase tracking-widest flex items-center justify-center shadow-[3px_3px_0px_0px_black] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all"
            >
                {t('service.show')} ({displayedExhibitors.length})
            </button>
        </div>

        {/* 3. RESULTS FEED (Minimalist Cards) */}
        <div id="service-feed" className="bg-white border-t-2 border-black min-h-screen">
            {displayedExhibitors.length === 0 ? (
                 <div className="text-center py-20 text-gray-400 font-bold uppercase text-xs tracking-widest px-6">
                     {t('service.empty')}
                 </div>
            ) : displayedExhibitors.map((ex, index) => (
                <div key={ex.id} className="border-b-2 border-black p-5 space-y-4 relative">
                    {/* Header */}
                    <div className="flex justify-between items-start pr-6">
                        <h3 className="font-extrabold text-xl uppercase leading-none tracking-tight break-words max-w-[90%]">
                            {ex.company_name}
                        </h3>
                        <div className="absolute top-5 right-5">
                            <BookmarkBtn id={ex.id} />
                        </div>
                    </div>
                     <div>
                         <VerificationBadge ex={ex} />
                         <span className="font-mono text-[10px] font-bold border border-black px-1.5 py-0.5 mt-1 inline-block">
                            {t('service.booth')} {ex.booth_number}
                        </span>
                    </div>

                    {/* Tags - Rationalized Sizes */}
                    <div className="flex flex-wrap gap-1.5">
                         {getRelevantTags(ex).map((tag, i) => (
                            <span key={i} className="border border-black px-1.5 py-0.5 text-[9px] font-bold font-mono uppercase bg-white text-black">
                                {tag.label}
                            </span>
                        ))}
                    </div>

                    {/* Contact Buttons - Text Only */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                        <a 
                            href={`mailto:${ex.official_email}?subject=Partnership Proposal`}
                            className="border-2 border-black text-center py-2 font-bold uppercase text-[10px] hover:bg-black hover:text-white transition-colors tracking-widest"
                        >
                            {t('service.email')}
                        </a>
                        {ex.whatsapp ? (
                            <a 
                                href={`https://wa.me/${ex.whatsapp}`}
                                className="border-2 border-black text-center py-2 font-bold uppercase text-[10px] hover:bg-black hover:text-white transition-colors tracking-widest"
                            >
                                {t('service.whatsapp')}
                            </a>
                        ) : (
                            <button disabled className="border-2 border-gray-200 text-gray-300 text-center py-2 font-bold uppercase text-[10px] cursor-not-allowed tracking-widest">
                                {t('service.na')}
                            </button>
                        )}
                    </div>
                    {/* ADMIN PANEL INJECTION */}
                    <AdminControls ex={ex} />
                </div>
            ))}
             <div className="py-20 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {t('service.endlist')}
             </div>
        </div>

      </div>
    );
  }

  // --- FALLBACK GENERIC LAYOUT ---
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
         <button onClick={() => setView('home')}><ArrowLeft/></button>
         <div className="text-sm text-gray-500">{displayedExhibitors.length} results found</div>
      </div>
      
       {displayedExhibitors.map(ex => (
        <Card key={ex.id} className="border-l-4 border-l-black flex flex-col gap-3 relative">
          <div className="flex justify-between items-start pr-6">
            <div>
              <h3 className="font-bold text-lg leading-tight">{ex.company_name}</h3>
              <VerificationBadge ex={ex} />
              <div className="flex items-center text-sm font-mono text-gray-600 mt-1">
                <MapPin className="w-3 h-3 mr-1" />
                Booth {ex.booth_number}
              </div>
            </div>
            <div className="absolute top-4 right-4">
                 <BookmarkBtn id={ex.id} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-1">
            {getRelevantTags(ex).map((tag, i) => (
              <span key={i} className={`text-[10px] uppercase font-bold px-2 py-1 rounded-sm ${tag.color}`}>
                {tag.label}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-100">
             <a 
              href={`mailto:${ex.official_email}?subject=CES Connection Request: ${role}`}
              className="flex items-center justify-center gap-2 p-2 bg-gray-50 hover:bg-gray-100 text-xs font-bold border border-gray-200 rounded"
            >
              <Mail className="w-3 h-3" />
              Email
            </a>
            {ex.whatsapp ? (
              <a 
                href={`https://wa.me/${ex.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 p-2 bg-gray-50 hover:bg-gray-100 text-xs font-bold border border-gray-200 rounded"
              >
                <MessageCircle className="w-3 h-3" />
                WhatsApp
              </a>
            ) : (
                <button disabled className="flex items-center justify-center gap-2 p-2 bg-gray-50 text-gray-300 text-xs font-bold border border-gray-100 rounded cursor-not-allowed">
                    <MessageCircle className="w-3 h-3" />
                    No WhatsApp
                </button>
            )}
            <a 
              href={`https://maps.google.com/?q=CES+Las+Vegas+${ex.booth_number}`} 
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 p-2 bg-gray-50 hover:bg-gray-100 text-xs font-bold border border-gray-200 rounded col-span-2"
            >
              <MapPin className="w-3 h-3" />
              Locate Booth on Map
            </a>
          </div>
          {/* ADMIN PANEL INJECTION */}
          <AdminControls ex={ex} />
        </Card>
      ))}
    </div>
  );
};