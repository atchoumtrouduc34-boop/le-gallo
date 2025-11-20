import React, { useState } from 'react';
import { UserProfile } from '../types';
import { ArrowRight, User, Target, Brain, Smile } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    selfPerception: '',
    primaryGoal: '',
    mood: ''
  });

  const handleChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
    else onComplete(profile);
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return profile.name.length > 0;
      case 2: return profile.selfPerception.length > 5;
      case 3: return profile.primaryGoal.length > 3;
      case 4: return profile.mood.length > 0;
      default: return false;
    }
  };

  return (
    <div className="max-w-md mx-auto w-full p-6 min-h-[60vh] flex flex-col justify-center">
      <div className="mb-8">
        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-indigo-500' : 'bg-zinc-800'}`} />
          ))}
        </div>
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 mb-2">
          Configuration du Profil
        </h1>
        <p className="text-zinc-400">Pour cibler ton mindset, nous devons te connaître.</p>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm transition-all duration-300 animate-fade-in">
        
        {step === 1 && (
          <div className="space-y-4 animate-slide-up">
            <label className="block text-sm font-medium text-zinc-300 flex items-center gap-2">
              <User size={18} className="text-indigo-400" />
              Comment t'appelles-tu ?
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-4 text-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="Ton prénom ou pseudo"
              autoFocus
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-slide-up">
            <label className="block text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Brain size={18} className="text-indigo-400" />
              Que penses-tu de toi-même actuellement ?
            </label>
            <p className="text-xs text-zinc-500">Sois honnête. (ex: "Je suis un imposteur", "J'ai du potentiel mais je procrastine", "Je suis une machine mais je suis fatigué")</p>
            <textarea
              value={profile.selfPerception}
              onChange={(e) => handleChange('selfPerception', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-4 text-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all min-h-[120px]"
              placeholder="Je sens que..."
              autoFocus
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-slide-up">
            <label className="block text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Target size={18} className="text-indigo-400" />
              Quel est ton objectif principal ?
            </label>
            <input
              type="text"
              value={profile.primaryGoal}
              onChange={(e) => handleChange('primaryGoal', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-4 text-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="Ex: Lancer mon agence, Perdre 5kg..."
              autoFocus
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 animate-slide-up">
            <label className="block text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Smile size={18} className="text-indigo-400" />
              Comment te sens-tu ce matin ?
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['Motivé', 'Fatigué', 'Anxieux', 'Confiant', 'Perdu', 'Déterminé'].map((m) => (
                <button
                  key={m}
                  onClick={() => handleChange('mood', m)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                    profile.mood === m
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600 text-zinc-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            onClick={nextStep}
            disabled={!isStepValid()}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
              isStepValid()
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            {step === 4 ? 'Terminer' : 'Suivant'} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;