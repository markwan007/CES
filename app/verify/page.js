
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function Verify() {
  const router = useRouter();
  const [status, setStatus] = useState('verifying'); // verifying, error
  const [message, setMessage] = useState('Validating security token...');

  useEffect(() => {
    const verifyLogin = async () => {
      // 1. Check if the link is a valid sign-in link
      if (!isSignInWithEmailLink(auth, window.location.href)) {
        setStatus('error');
        setMessage('Invalid or expired login link.');
        return;
      }

      // 2. Retrieve email from local storage
      let email = window.localStorage.getItem('emailForSignIn');

      // If email is missing (user opened link on different device), prompt for it
      if (!email) {
        email = window.prompt('Please provide your email for confirmation');
      }

      if (!email) {
        setStatus('error');
        setMessage('Email confirmation required to login.');
        return;
      }

      try {
        // 3. Complete the sign-in
        const result = await signInWithEmailLink(auth, email, window.location.href);
        window.localStorage.removeItem('emailForSignIn'); // Clean up

        setMessage('Login successful. Checking profile...');

        // 4. Check if Profile Exists in Firestore
        // Assuming your collection is 'exhibitors' and we check if 'official_email' matches
        const q = query(
          collection(db, "exhibitors"), 
          where("official_email", "==", email)
        );
        
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          // Profile exists -> Go to Dashboard
          router.push('/dashboard');
        } else {
          // Profile does not exist -> Go to Claim/Create
          router.push('/claim-profile');
        }

      } catch (error) {
        console.error("Verification error", error);
        setStatus('error');
        setMessage(error.message);
      }
    };

    verifyLogin();
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 font-sans text-black">
      <div className="w-full max-w-md text-center">
        
        {status === 'verifying' && (
          <div className="space-y-6 animate-in fade-in">
            <Loader2 className="w-16 h-16 mx-auto animate-spin stroke-[1.5px]" />
            <div>
              <h2 className="text-2xl font-extrabold uppercase tracking-tight">Verifying Access</h2>
              <p className="mt-2 text-sm font-mono text-gray-500">{message}</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-6 animate-in shake">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center border-2 border-red-600">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold uppercase tracking-tight text-red-600">Login Failed</h2>
              <p className="mt-2 text-sm font-bold uppercase tracking-wide border-2 border-black p-4 bg-gray-50">
                {message}
              </p>
            </div>
            <button
              onClick={() => router.push('/login')}
              className="mt-6 px-8 py-3 bg-black text-white font-bold uppercase tracking-wider text-sm hover:opacity-80 transition-opacity"
            >
              Back to Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
