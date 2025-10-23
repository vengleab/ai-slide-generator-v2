import React, { useState, useEffect } from 'react';
import { SlideContent } from '../types';
import Slide from './Slide';

interface PresentationProps {
  slides: SlideContent[];
  onReset: () => void;
  onExport: (slides: SlideContent[]) => Promise<{ presentationId: string; presentationUrl: string } | null>;
  isSignedIn: boolean;
}

const Presentation: React.FC<PresentationProps> = ({ slides, onReset, onExport, isSignedIn }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const totalSlides = slides.length;
  const currentSlide = slides[currentSlideIndex];

  const changeSlide = (newIndex: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentSlideIndex(newIndex);
      setIsTransitioning(false);
    }, 50);
  };

  const handleNext = () => {
    if (currentSlideIndex < totalSlides - 1) {
      changeSlide(currentSlideIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      changeSlide(currentSlideIndex - 1);
    }
  };
  
  const handleExportClick = async () => {
      if (!isSignedIn) return;
      setIsExporting(true);
      setExportUrl(null);
      setExportError(null);
      try {
          const result = await onExport(slides);
          if (result) {
              setExportUrl(result.presentationUrl);
          } else {
              throw new Error("Export failed to return a URL.");
          }
      } catch (err: any) {
          setExportError(`Failed to export: ${err.message || 'Please try again.'}`);
          console.error(err);
      } finally {
          setIsExporting(false);
      }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlideIndex, isTransitioning]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl aspect-[16/9] mb-4 relative bg-slate-800/80 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div key={currentSlideIndex} className="slide-container w-full h-full">
            <Slide slide={currentSlide} />
        </div>
      </div>

      <div className="flex items-center justify-between w-full max-w-4xl">
        <button
            onClick={onReset}
            className="text-slate-400 hover:text-white transition-colors"
        >
            Start Over
        </button>
        <div className="flex items-center gap-4">
          <button
            onClick={handlePrev}
            disabled={currentSlideIndex === 0 || isTransitioning}
            className="p-2 rounded-full bg-slate-800/50 hover:bg-slate-700/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-slate-400 font-medium">
            {currentSlideIndex + 1} / {totalSlides}
          </span>
          <button
            onClick={handleNext}
            disabled={currentSlideIndex === totalSlides - 1 || isTransitioning}
            className="p-2 rounded-full bg-slate-800/50 hover:bg-slate-700/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="w-48 text-right">
            <button
                onClick={handleExportClick}
                disabled={!isSignedIn || isExporting}
                className="bg-amber-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-amber-600 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors duration-300 shadow-lg"
                title={!isSignedIn ? 'Please sign in to export' : 'Export to Google Slides'}
            >
                {isExporting ? 'Exporting...' : 'Export to Google Slides'}
            </button>
        </div>
      </div>
       {exportUrl && (
          <div className="mt-4 p-4 bg-green-900/50 border border-green-700 rounded-lg text-center w-full max-w-4xl">
              <p className="text-green-300">
                  Successfully created presentation!{' '}
                  <a href={exportUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-green-200">
                      Open in Google Slides
                  </a>.
              </p>
              <p className="text-sm text-slate-400 mt-1">
                  From Google Slides, you can go to File &gt; Download &gt; Microsoft PowerPoint (.pptx).
              </p>
          </div>
      )}
      {exportError && (
          <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-lg text-center w-full max-w-4xl">
              <p className="text-red-300">{exportError}</p>
          </div>
      )}
    </div>
  );
};

export default Presentation;
