
import React, { useState, useEffect } from 'react';
import { AppState, UserDetails, QuestionnaireAnswers } from './types';
import Hero from './components/Hero';
import StepPersonalDetails from './components/StepPersonalDetails';
import StepImageProcessing from './components/StepImageProcessing';
import StepQuestionnaire from './components/StepQuestionnaire';
import StepResult from './components/StepResult';
import PlaceILIcon from './components/PlaceILIcon';
import { CheckCircle2, User, ImageIcon, MessageSquare, Send } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'hero',
    userDetails: { firstName: '', lastName: '', email: '' },
    userPhoto: null,
    selectedFrame: 'frame1',
    generatedImages: [],
    selectedImage: null,
    answers: {
      year: '',
      goals: '',
      person: '',
      quote: '',
      role: '',
      lessons: '',
      summary: ''
    },
    generatedPost: null,
    isInfluencer: false
  });

  useEffect(() => {
    // Check if "influencer" appears anywhere in the URL (path, hash, or query params)
    const isInfluencerMode = 
      window.location.pathname.includes('influencer') || 
      window.location.hash.includes('influencer') || 
      window.location.search.includes('influencer');
      
    if (isInfluencerMode) {
      setState(prev => ({ ...prev, isInfluencer: true }));
    }
  }, []);

  // Easter Egg: Ctrl+I to toggle influencer mode from hero page
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
        if (state.step === 'hero') {
          e.preventDefault();
          setState(prev => ({ ...prev, isInfluencer: !prev.isInfluencer }));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.step]);

  const setStep = (step: AppState['step']) => {
    setState(prev => ({ ...prev, step }));
  };

  const updateUserDetails = (details: UserDetails) => {
    setState(prev => ({ ...prev, userDetails: details }));
  };

  const updateAnswers = (answers: QuestionnaireAnswers) => {
    setState(prev => ({ ...prev, answers }));
  };

  const updateUserPhoto = (photo: string | null) => {
    setState(prev => ({ ...prev, userPhoto: photo }));
  };

  const updateSelectedFrame = (frame: string) => {
    setState(prev => ({ ...prev, selectedFrame: frame }));
  };

  const addGeneratedImage = (image: string) => {
    setState(prev => ({ 
      ...prev, 
      generatedImages: [...prev.generatedImages, image],
      selectedImage: image // Auto-select the newest one
    }));
  };

  const resetGeneratedImages = () => {
    setState(prev => ({ ...prev, generatedImages: [], selectedImage: null }));
  };

  const selectGeneratedImage = (image: string) => {
    setState(prev => ({ ...prev, selectedImage: image }));
  };

  const updateGeneratedPost = (post: string | null) => {
    setState(prev => ({ ...prev, generatedPost: post }));
  };

  const renderStep = () => {
    switch (state.step) {
      case 'hero':
        return <Hero onNext={() => setStep('personal')} isInfluencer={state.isInfluencer} />;
      case 'personal':
        return (
          <StepPersonalDetails 
            details={state.userDetails} 
            onNext={(details) => {
              updateUserDetails(details);
              setStep('image');
            }} 
          />
        );
      case 'image':
        return (
          <StepImageProcessing 
            userPhoto={state.userPhoto}
            selectedFrame={state.selectedFrame}
            generatedImages={state.generatedImages}
            selectedImage={state.selectedImage}
            onUpdatePhoto={updateUserPhoto}
            onUpdateFrame={updateSelectedFrame}
            onAddGeneratedImage={addGeneratedImage}
            onResetGeneratedImages={resetGeneratedImages}
            onSelectImage={selectGeneratedImage}
            onNext={() => setStep('questions')}
            onBack={() => setStep('personal')}
          />
        );
      case 'questions':
        return (
          <StepQuestionnaire 
            userDetails={state.userDetails}
            answers={state.answers}
            onUpdateAnswers={updateAnswers}
            onUpdatePost={updateGeneratedPost}
            onNext={() => setStep('result')}
            onBack={() => setStep('image')}
          />
        );
      case 'result':
        return (
          <StepResult 
            state={state}
            onRestart={() => {
              setState(prev => ({
                ...prev,
                step: 'questions',
                generatedPost: null,
                answers: {
                  year: '',
                  goals: '',
                  person: '',
                  quote: '',
                  role: '',
                  lessons: '',
                  summary: ''
                }
              }));
            }}
          />
        );
    }
  };

  const steps = [
    { id: 'personal', label: 'פרטים', icon: <User size={18} /> },
    { id: 'image', label: 'תמונה', icon: <ImageIcon size={18} /> },
    { id: 'questions', label: 'שאלון', icon: <MessageSquare size={18} /> },
    { id: 'result', label: 'פוסט', icon: <Send size={18} /> },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === state.step);

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-50 pb-20">
      <header className="w-full max-w-2xl px-6 py-4 flex justify-between items-center bg-white shadow-sm sticky top-0 z-50">
        {/* Right side in RTL: Place-IL Icon */}
        <div className="flex items-center">
          <PlaceILIcon className="h-8 md:h-9" />
        </div>

        {/* Center section: Navigation (only if not in hero) */}
        {state.step !== 'hero' && (
          <nav className="flex gap-4">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  if (idx < currentStepIndex || (state.userDetails.firstName && state.userDetails.email)) {
                    setStep(s.id as any);
                  }
                }}
                className={`flex flex-col items-center group ${idx <= currentStepIndex ? 'text-blue-600' : 'text-gray-400 cursor-not-allowed'}`}
                disabled={idx > currentStepIndex && (!state.userDetails.firstName || !state.userDetails.email)}
              >
                <div className={`p-2 rounded-full transition-colors ${idx <= currentStepIndex ? 'bg-blue-50' : 'bg-gray-100'}`}>
                  {idx < currentStepIndex ? <CheckCircle2 size={18} className="text-green-500" /> : s.icon}
                </div>
                <span className="text-[10px] mt-1 font-bold">{s.label}</span>
              </button>
            ))}
          </nav>
        )}

        {/* Left side in RTL: App Title */}
        <div className="flex items-center">
          <h1 className="text-xl font-extrabold tracking-tight text-blue-900 border-r-2 border-blue-100 pr-4 mr-4 hidden sm:block">Chance Givers</h1>
          <h1 className="text-xl font-extrabold tracking-tight text-blue-900 sm:hidden">CG</h1>
        </div>
      </header>

      <main className="w-full max-w-2xl px-6 py-8 animate-fadeIn">
        {renderStep()}
      </main>

      <footer className="fixed bottom-0 w-full max-w-2xl bg-white border-t p-4 flex justify-between items-center text-xs text-gray-500">
        <div className="flex gap-4">
          <span>© 2026 Chance Givers</span>
          <a href="https://www.linkedin.com/company/place-il/" target="_blank" className="text-blue-600 hover:underline">Follow Place-IL</a>
        </div>
        <div className="font-bold text-blue-900">מקום לתת בו צ'אנס</div>
      </footer>
    </div>
  );
};

export default App;
