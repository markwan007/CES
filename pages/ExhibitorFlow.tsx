import React, { useState, useEffect } from 'react';
import { searchExhibitors, updateExhibitor } from '../services/db';
import { Exhibitor } from '../types';
import { EXHIBITOR_TAGS } from '../constants';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Search, CheckCircle, Save, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ExhibitorFlowProps {
  onBack: () => void;
  initialQuery?: string;
}

export const ExhibitorFlow: React.FC<ExhibitorFlowProps> = ({ onBack, initialQuery = '' }) => {
  const [step, setStep] = useState<'search' | 'verify' | 'dashboard'>('search');
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Exhibitor[]>([]);
  const [selectedExhibitor, setSelectedExhibitor] = useState<Exhibitor | null>(null);
  
  // Verification State
  const [emailInput, setEmailInput] = useState('');
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  
  // Security Logic State
  const [showManualVerification, setShowManualVerification] = useState(false);
  const [verificationProofInput, setVerificationProofInput] = useState('');
  const [pendingVerificationStatus, setPendingVerificationStatus] = useState<boolean>(false);

  // Search Logic
  useEffect(() => {
    if (initialQuery && query === initialQuery) {
        setResults(searchExhibitors(initialQuery));
        return;
    }
    const timer = setTimeout(() => {
      if (query.length > 1) {
        setResults(searchExhibitors(query));
      } else {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, initialQuery]);

  const handleClaimClick = (ex: Exhibitor) => {
    setSelectedExhibitor(ex);
    // Reset verify states
    setEmailInput('');
    setMagicLinkSent(false);
    setShowManualVerification(false);
    setVerificationProofInput('');
    
    // If already claimed, allow edit (Mock)
    if (ex.is_claimed) {
       // In real app, this would require re-login.
    }
    setStep('verify');
  };

  // --- DOMAIN UTILITY ---
  const getDomain = (urlOrEmail: string): string => {
    if (!urlOrEmail) return '';
    try {
      if (urlOrEmail.includes('@')) {
        return urlOrEmail.split('@')[1].toLowerCase();
      }
      // Handle URLs
      let hostname = urlOrEmail;
      if (!hostname.startsWith('http')) {
          hostname = 'https://' + hostname;
      }
      const url = new URL(hostname);
      let domain = url.hostname.toLowerCase();
      if (domain.startsWith('www.')) domain = domain.substring(4);
      return domain;
    } catch (e) {
      return '';
    }
  };

  // --- STEP 1: AUTOMATED CHECK ---
  const handleVerifyAttempt = () => {
    if (!selectedExhibitor || !emailInput.includes('@')) return;

    const emailDomain = getDomain(emailInput);
    const websiteDomain = getDomain(selectedExhibitor.website || '');

    // Strict Comparison
    // 1. Website must exist in DB
    // 2. Domains must match exactly
    if (websiteDomain && emailDomain === websiteDomain) {
        // MATCH: Automated Verification
        setPendingVerificationStatus(true);
        setMagicLinkSent(true);
    } else {
        // MISMATCH: Show Manual Fallback
        setShowManualVerification(true);
    }
  };

  // --- STEP 2: MANUAL SUBMISSION ---
  const handleManualSubmit = () => {
      if (!verificationProofInput.trim()) return;
      // UNVERIFIED: Pending Manual Review
      setPendingVerificationStatus(false);
      setMagicLinkSent(true);
  };

  const simulateMagicLinkClick = () => {
    if (selectedExhibitor) {
      const updated = { 
          ...selectedExhibitor, 
          is_claimed: true,
          isVerified: pendingVerificationStatus, // True if domain matched, False if manual
          verificationProof: showManualVerification ? verificationProofInput : undefined,
          official_email: emailInput,
          claimedAt: Date.now()
      };
      updateExhibitor(updated);
      setSelectedExhibitor(updated);
      setStep('dashboard');
    }
  };

  // Dashboard Logic
  const toggleTag = (tagId: string) => {
    if (!selectedExhibitor) return;
    const currentTags = selectedExhibitor.tags || [];
    const newTags = currentTags.includes(tagId)
        ? currentTags.filter(t => t !== tagId)
        : [...currentTags, tagId];
    
    setSelectedExhibitor({ ...selectedExhibitor, tags: newTags });
  };

  const handleSave = () => {
    if (selectedExhibitor) {
      updateExhibitor(selectedExhibitor);
      alert('Profile Updated Successfully!');
      onBack();
    }
  };

  // --- RENDER ---

  if (step === 'search') {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">Find Your Booth</h2>
            <p className="text-gray-500 text-sm">Search by company name to claim your profile.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="e.g. NanoTech"
            className="w-full pl-10 pr-4 py-3 border-2 border-black rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus={!initialQuery}
          />
        </div>

        <div className="space-y-3">
          {results.map(ex => (
            <Card key={ex.id} className="flex justify-between items-center p-4 hover:bg-gray-50 transition-colors">
              <div>
                <h3 className="font-bold">{ex.company_name}</h3>
                <p className="text-xs text-gray-500 font-mono">Booth: {ex.booth_number}</p>
              </div>
              <Button 
                variant="outline" 
                className="text-xs py-2 px-3"
                onClick={() => handleClaimClick(ex)}
              >
                {ex.is_claimed ? 'Edit' : 'Claim'}
              </Button>
            </Card>
          ))}
          {query.length > 1 && results.length === 0 && (
            <div className="text-center text-gray-400 py-8">
                No exhibitors found matching "{query}".
                <br/><span className="text-xs">Try a different spelling.</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step === 'verify') {
    return (
      <div className="space-y-6 animate-in fade-in">
        <div className="text-center">
             <h2 className="text-xl font-bold">Verify Ownership</h2>
             <p className="text-gray-500 text-sm mt-2">
                 Claiming: <span className="font-bold text-black">{selectedExhibitor?.company_name}</span>
             </p>
        </div>

        {!magicLinkSent ? (
            <div className="space-y-6">
                
                {/* Email Input */}
                <div className="space-y-4">
                    <label className="block text-sm font-bold">Official Company Email</label>
                    <input 
                        type="email" 
                        placeholder="name@company.com"
                        className="w-full p-3 border-2 border-gray-300 focus:border-black outline-none disabled:bg-gray-100 disabled:text-gray-400"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        disabled={showManualVerification} 
                    />
                    
                    {!showManualVerification && (
                        <>
                            <Button fullWidth onClick={handleVerifyAttempt} disabled={!emailInput.includes('@')}>
                                Send Access Link
                            </Button>
                            <p className="text-xs text-gray-400 text-center">
                                We check if your email domain matches the company website.
                            </p>
                        </>
                    )}
                </div>

                {/* Manual Fallback Modal/Section */}
                {showManualVerification && (
                     <div className="bg-yellow-50 border-2 border-yellow-400 p-4 space-y-4 animate-in slide-in-from-top-2">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-bold text-sm text-yellow-900 uppercase">Domain Mismatch Detected</h3>
                                <p className="text-xs text-yellow-800 mt-1">
                                    Your email domain <strong>@{getDomain(emailInput)}</strong> doesn't match the official website <strong>{getDomain(selectedExhibitor?.website || '')}</strong>.
                                </p>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <label className="block text-xs font-bold uppercase">Verification Proof (Required)</label>
                            <input 
                                type="text"
                                placeholder="e.g. LinkedIn Profile URL or Agency Name"
                                className="w-full p-2 border border-yellow-400 text-sm"
                                value={verificationProofInput}
                                onChange={(e) => setVerificationProofInput(e.target.value)}
                            />
                        </div>

                        <Button fullWidth onClick={handleManualSubmit} disabled={!verificationProofInput.trim()}>
                            Submit for Manual Review
                        </Button>
                        <p className="text-[10px] text-gray-500 text-center">
                            You can claim the profile immediately, but it will be marked "Unverified" until approved.
                        </p>
                     </div>
                )}
            </div>
        ) : (
            <div className="bg-green-50 border border-green-200 p-6 text-center space-y-4 rounded-lg">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto" />
                <h3 className="font-bold text-green-800">Check your inbox!</h3>
                <p className="text-sm text-green-700">
                    We sent a link to {emailInput}. Click it to manage your profile.
                </p>
                <div className="pt-4 border-t border-green-200 mt-4">
                    <p className="text-xs text-gray-400 mb-2 uppercase font-bold">(Demo Only)</p>
                    <Button fullWidth onClick={simulateMagicLinkClick} variant="secondary">
                        [DEMO] Simulate Click Link
                    </Button>
                </div>
            </div>
        )}
      </div>
    );
  }

  if (step === 'dashboard' && selectedExhibitor) {
    return (
      <div className="space-y-6 animate-in slide-in-from-right-8">
        {/* DASHBOARD HEADER */}
        <div className="bg-black text-white p-4 -mx-4 -mt-4 mb-4">
            <h2 className="font-bold text-lg">{selectedExhibitor.company_name}</h2>
            <p className="text-xs text-gray-400">Booth {selectedExhibitor.booth_number} • Dashboard</p>
            
            {/* STATUS BADGE */}
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-white text-black font-bold text-xs uppercase tracking-wider rounded-sm">
                {selectedExhibitor.isVerified ? (
                    <>
                        <ShieldCheck className="w-4 h-4 text-green-600" />
                        Verified Official
                    </>
                ) : (
                    <>
                         <AlertTriangle className="w-4 h-4 text-orange-500" />
                         Pending Review
                    </>
                )}
            </div>
            {!selectedExhibitor.isVerified && (
                <p className="text-[10px] text-gray-400 mt-2">
                    Your profile is live but marked "Unverified" to visitors.
                </p>
            )}
        </div>

        <div className="space-y-6">
            <section>
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400 mb-3 border-b border-gray-200 pb-1">Contact Info</h3>
                <div className="space-y-3">
                    <div>
                        <label className="text-xs font-bold block mb-1">WhatsApp / Mobile Number</label>
                        <input 
                            type="text" 
                            className="w-full border border-gray-300 p-2 rounded text-sm"
                            value={selectedExhibitor.whatsapp || ''}
                            onChange={(e) => setSelectedExhibitor({...selectedExhibitor, whatsapp: e.target.value})}
                            placeholder="+1 555 000 0000"
                        />
                    </div>
                </div>
            </section>

            <div className="space-y-8">
                {EXHIBITOR_TAGS.map(category => (
                    <section key={category.category}>
                        <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400 mb-3 border-b border-gray-200 pb-1">
                            {category.category}
                        </h3>
                        <div className="space-y-3">
                            {category.options.map(option => (
                                <label key={option.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded cursor-pointer hover:bg-gray-50 transition-colors">
                                    <input 
                                        type="checkbox" 
                                        checked={(selectedExhibitor.tags || []).includes(option.id)}
                                        onChange={() => toggleTag(option.id)}
                                        className="mt-0.5 w-5 h-5 accent-black shrink-0"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium">{option.label_en}</span>
                                        <span className="text-xs text-gray-400">{option.label_cn}</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </section>
                ))}
            </div>

            <div className="pt-6 pb-12">
                <Button fullWidth onClick={handleSave} className="flex justify-center items-center gap-2">
                    <Save className="w-4 h-4" /> Save Profile
                </Button>
            </div>
        </div>
      </div>
    );
  }

  return <div>Loading...</div>;
};