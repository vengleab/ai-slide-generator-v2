
import React, { useState } from 'react';

interface TopicFormProps {
  onGenerate: (topic: string) => void;
}

const TopicForm: React.FC<TopicFormProps> = ({ onGenerate }) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(topic);
  };

  return (
    <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-white tracking-tight mb-4">
            AI <span className="text-sky-400">Slide Generator</span>
        </h1>
        <p className="text-slate-400 text-lg md:text-xl mb-10">
            Turn any topic into a presentation in seconds. Just enter your idea below to get started.
        </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., The Future of Renewable Energy"
          className="flex-grow px-5 py-4 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-sky-500 focus:outline-none transition-shadow duration-300"
        />
        <button
          type="submit"
          className="bg-sky-500 text-white font-bold py-4 px-8 rounded-lg hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-colors duration-300 shadow-lg"
        >
          Generate
        </button>
      </form>
    </div>
  );
};

export default TopicForm;
