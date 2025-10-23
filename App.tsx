import React, { useState, useCallback, useEffect } from 'react';
import { SlideContent } from './types';
import { generateSlidesContent, generateImagesForSlides } from './services/geminiService';
import * as googleSlidesService from './services/googleSlidesService';
import TopicForm from './components/TopicForm';
import Presentation from './components/Presentation';

const App: React.FC = () => {
  const [slides, setSlides] = useState<SlideContent[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(false);

  useEffect(() => {
    const initializeGapi = () => {
      googleSlidesService.initGapiClient(() => {
        // After GAPI is initialized, initialize the token client
        googleSlidesService.initTokenClient((tokenResponse) => {
          if (tokenResponse.access_token) {
            window.gapi.client.setToken(tokenResponse);
            setIsSignedIn(true);
          }
        });
      });
    };
    
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = () => window.gapi.load('client', initializeGapi);
    document.body.appendChild(script);

  }, []);


  const handleSignIn = () => {
    googleSlidesService.requestAccessToken();
  };

  const handleSignOut = () => {
    googleSlidesService.revokeAccessToken();
    setIsSignedIn(false);
  };

  const handleGenerate = useCallback(async (topic: string) => {
    if (!topic) {
      setError('Please enter a topic.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSlides(null);
    try {
      setLoadingMessage('Generating slide content...');
      const generatedSlides = await generateSlidesContent(topic);
      
      setLoadingMessage('Creating visuals for each slide...');
      const slidesWithImages = await generateImagesForSlides(generatedSlides);

      setSlides(slidesWithImages);
    } catch (err) {
      console.error(err);
      setError('Failed to generate slides. The topic might be too sensitive or the API key is missing. Please try another topic.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, []);

  const handleReset = () => {
    setSlides(null);
    setError(null);
    setIsLoading(false);
  };
  
  const handleExport = async (slidesToExport: SlideContent[]) => {
    if (!isSignedIn) {
      throw new Error("You must be signed in to export.");
    }
    return await googleSlidesService.createPresentation(slidesToExport);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-white text-center">
          <svg className="animate-spin h-12 w-12 text-sky-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <h2 className="text-2xl font-semibold">{loadingMessage}</h2>
          <p className="text-slate-400 mt-2">Our AI is working its magic. Please wait a moment.</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-white bg-slate-800/50 backdrop-blur-sm p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-red-400 mb-4">An Error Occurred</h2>
          <p className="text-slate-300 mb-6">{error}</p>
          <button
            onClick={handleReset}
            className="px-6 py-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-lg shadow-md transition-colors duration-300"
          >
            Try Again
          </button>
        </div>
      );
    }

    if (slides) {
      return <Presentation slides={slides} onReset={handleReset} onExport={handleExport} isSignedIn={isSignedIn} />;
    }

    return <TopicForm onGenerate={handleGenerate} />;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      <div className="absolute top-4 right-4 z-20">
        {isSignedIn ? (
          <button onClick={handleSignOut} className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
            Sign Out
          </button>
        ) : (
          <button onClick={handleSignIn} className="bg-white text-slate-800 font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-slate-200 transition-colors flex items-center gap-2">
            <svg className="w-5 h-5" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path fill="#4285F4" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l8.59 6.57C13.21 13.98 18.27 9.5 24 9.5z"></path>
              <path fill="#34A853" d="M46.44 24.27c0-1.66-.15-3.26-.42-4.8H24v9.02h12.47c-.55 3.01-2.26 5.48-4.8 7.28l7.98 6.18C43.08 39.09 46.44 32.4 46.44 24.27z"></path>
              <path fill="#FBBC05" d="M11.15 28.79c-1.09-3.26-1.09-6.91 0-10.17l-8.59-6.57C.93 16.38 0 20.08 0 24s.93 7.62 2.56 11.21l8.59-6.42z"></path>
              <path fill="#EA4335" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.98-6.18c-2.18 1.45-4.96 2.3-8.01 2.3-5.71 0-10.77-4.48-12.85-10.43l-8.59 6.57C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
            Sign in with Google
          </button>
        )}
      </div>
      <div className="absolute inset-0 bg-grid-slate-700/40 [mask-image:linear-gradient(to_bottom,white_20%,transparent_100%)]"></div>
      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center justify-center min-h-[80vh]">
        {renderContent()}
      </div>
       <footer className="absolute bottom-4 text-center text-slate-500 text-sm z-10">
          <p>Powered by Gemini. Designed for inspiration and quick drafting.</p>
      </footer>
    </div>
  );
};

export default App;