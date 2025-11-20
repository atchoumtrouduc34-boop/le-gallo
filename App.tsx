import React, { useState, useEffect, useCallback } from 'react';
import { AppState, UserProfile, DailyQuote } from './types';
import Onboarding from './components/Onboarding';
import DailyQuoteView from './components/DailyQuoteView';
import { generateDailyQuote } from './services/geminiService';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LOADING);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentQuote, setCurrentQuote] = useState<DailyQuote | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load data from local storage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('mindset_user_profile');
    
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
      // If we have a profile, we can go straight to loading a quote or showing dashboard
      setAppState(AppState.DASHBOARD);
    } else {
      setAppState(AppState.ONBOARDING);
    }
  }, []);

  // Handle Quote Generation
  const fetchQuote = useCallback(async (profile: UserProfile) => {
    setAppState(AppState.LOADING);
    setError(null);
    try {
      const quote = await generateDailyQuote(profile);
      setCurrentQuote(quote);
      setAppState(AppState.DASHBOARD);
    } catch (err) {
      console.error(err);
      setError("Impossible de générer la motivation du jour. Vérifiez votre connexion ou votre clé API.");
      setAppState(AppState.ERROR);
    }
  }, []);

  // Trigger fetch when entering dashboard if no quote exists
  useEffect(() => {
    if (appState === AppState.DASHBOARD && !currentQuote && userProfile) {
      fetchQuote(userProfile);
    }
  }, [appState, currentQuote, userProfile, fetchQuote]);

  const handleOnboardingComplete = (profile: UserProfile) => {
    localStorage.setItem('mindset_user_profile', JSON.stringify(profile));
    setUserProfile(profile);
    // Trigger the fetch
    fetchQuote(profile);
  };

  const handleResetProfile = () => {
    localStorage.removeItem('mindset_user_profile');
    setUserProfile(null);
    setCurrentQuote(null);
    setAppState(AppState.ONBOARDING);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.ONBOARDING:
        return <Onboarding onComplete={handleOnboardingComplete} />;
      
      case AppState.LOADING:
        return (
          <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <Loader2 size={48} className="text-indigo-500 animate-spin mb-4" />
            <p className="text-zinc-400 text-center animate-pulse">Analyse de ton profil...</p>
            <p className="text-zinc-600 text-sm text-center mt-2">Construction d'un mindset de gagnant</p>
          </div>
        );
      
      case AppState.ERROR:
        return (
          <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
            <div className="text-red-500 mb-4 text-4xl font-bold">!</div>
            <h2 className="text-xl text-white font-semibold mb-2">Erreur Système</h2>
            <p className="text-zinc-400 mb-6">{error}</p>
            <div className="flex gap-4">
                <button 
                    onClick={() => userProfile && fetchQuote(userProfile)}
                    className="px-6 py-2 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 transition-colors"
                >
                    Réessayer
                </button>
                 <button 
                    onClick={handleResetProfile}
                    className="px-6 py-2 bg-zinc-800 rounded-lg text-zinc-300 hover:bg-zinc-700 transition-colors"
                >
                    Reset Profil
                </button>
            </div>
          </div>
        );
      
      case AppState.DASHBOARD:
        if (!currentQuote || !userProfile) return null;
        return (
          <div className="relative">
             <DailyQuoteView 
                quote={currentQuote} 
                user={userProfile} 
                onRefresh={() => fetchQuote(userProfile)} 
             />
             <div className="fixed bottom-4 right-4">
                <button 
                    onClick={handleResetProfile}
                    className="text-xs text-zinc-700 hover:text-zinc-500 underline"
                >
                    Réinitialiser mon profil
                </button>
             </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-indigo-500/30">
      {renderContent()}
    </div>
  );
};

export default App;