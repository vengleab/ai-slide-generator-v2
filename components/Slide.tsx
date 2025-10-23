import React from 'react';
import { SlideContent } from '../types';

interface SlideProps {
  slide: SlideContent;
}

const Slide: React.FC<SlideProps> = ({ slide }) => {
  const isTitleSlide = slide.points.length <= 1;

  const slideBaseStyle = "w-full h-full flex transition-all duration-300 ease-in-out";
  const titleSlideStyle = {
    backgroundImage: slide.imageUrl ? `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${slide.imageUrl})` : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };

  if (isTitleSlide) {
    return (
      <div 
        className={`${slideBaseStyle} flex-col justify-center text-center p-8 md:p-12`}
        style={titleSlideStyle}
      >
        <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight drop-shadow-lg">
          {slide.title}
        </h1>
        {slide.points[0] && <p className="mt-4 text-xl md:text-2xl text-sky-300 drop-shadow-md">{slide.points[0]}</p>}
      </div>
    );
  }

  return (
    <div className={`${slideBaseStyle} flex-row`}>
      <div className="w-3/5 p-8 md:p-12 flex flex-col justify-center overflow-y-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-sky-400 mb-6 border-b-2 border-sky-400/30 pb-3">
          {slide.title}
        </h2>
        <ul className="space-y-4">
          {slide.points.map((point, index) => (
            <li key={index} className="flex items-start">
              <svg className="w-6 h-6 text-sky-400 mr-4 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"></path></svg>
              <span className="text-slate-200 text-lg md:text-xl">{point}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="w-2/5 flex items-center justify-center p-8 bg-black/20">
        {slide.imageUrl ? (
          <div className="w-full h-full rounded-lg shadow-2xl overflow-hidden">
            <img 
              src={slide.imageUrl} 
              alt={slide.title}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-700 rounded-lg">
            <p className="text-slate-400">Image not available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Slide;