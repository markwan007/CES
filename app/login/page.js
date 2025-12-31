
'use client';

import { useState } from 'react';
import { sendSignInLinkToEmail } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { ArrowRight, Mail } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, sending, success, error
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    const actionCodeSettings = {
      // URL must be whitelisted in Firebase Console -> Authentication -> Settings -> Authorized domains
      url: window.location.origin + '/verify', 
      handleCodeInApp: true,
    };

    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      
      // Save email locally to avoid asking user again on the verify page
      window.localStorage.setItem('emailForSignIn', email);
      
      setStatus('success');
    } catch (error) {
      console.error("Error sending email link", error);
      setStatus('error');
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 font-sans text-black">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 border-l-4 border-black pl-4">
          <h1 className="text-4xl font-extrabold uppercase tracking-tighter leading-none">
            Exhibitor<br/>Portal
          </h1>
          <p className="mt-2 text-sm font-bold uppercase tracking-widest text-gray-500">
            Secure Passwordless Access
          </p>
        </div>

        {/* Success State */}
        {status === 'success' ? (
          <div className="bg-green-50 border-2 border-black p-6 text-center animate-in fade-in slide-in-from-bottom-4">
            <Mail className="w-12 h-12 mx-auto mb-4 stroke-[2px]" />
            <h2 className="text-xl font-bold uppercase tracking-tight">Check your Inbox</h2>
            <p className="mt-2 text-sm font-medium">
              We sent a secure login link to <span className="font-bold underline">{email}</span>.
            </p>
            <p className="mt-4 text-xs text-gray-500 uppercase tracking-wide">
              You can close this tab.
            </p>
          </div>
        ) : (
          /* Login Form */
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-widest">
                Official Company Email
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-14 px-4 text-lg font-bold border-2 border-black rounded-none focus:outline-none focus:bg-gray-50 focus:ring-2 focus:ring-black focus:ring-offset-2 placeholder:text-gray-300 transition-all"
              />
            </div>

            {status === 'error' && (
              <div className="p-3 bg-red-50 border-2 border-red-500 text-red-600 text-xs font-bold uppercase">
                Error: {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="w-full h-14 bg-[#FF4500] text-white text-lg font-bold uppercase tracking-wider border-2 border-black rounded-none flex items-center justify-center gap-2 hover:opacity-90 active:translate-y-0.5 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] disabled:opacity-50 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0"
            >
              {status === 'sending' ? 'Sending Link...' : 'Send Login Link'}
              {!status === 'sending' && <ArrowRight className="w-6 h-6 stroke-[3]" />}
            </button>
          </form>
        )}
      </div>

      <footer className="mt-12 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        Powered by CES Hibo Connect
      </footer>
    </div>
  );
}
