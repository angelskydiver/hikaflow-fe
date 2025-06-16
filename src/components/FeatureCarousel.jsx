import { Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';

// Import images
import assistant from '../assets/screenshots/assistant-15-6-25.PNG';
import dashboard from '../assets/screenshots/dashboard-15-6-25.PNG';
import documentation from '../assets/screenshots/documentation-15-6-25.PNG';
import impactDashboard from '../assets/screenshots/impact-analysis-dashboard-15-6-25.PNG';
import impactStudy from '../assets/screenshots/impact-analysis-study-15-6-25.PNG';

const FeatureCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

      const slides = [
      {
        image: impactDashboard,
        screenName: "Impact Analytics",
        description: "Comprehensive analytics dashboard providing deep insights into code quality, performance metrics, and development trends with interactive visualizations."
      },
      {
        image: dashboard,
        screenName: "Dashboard",
        description: "Central command center for monitoring all your projects, tracking pull requests, code issues, and team productivity at a glance."
      },
      {
        image: assistant,
        screenName: "AI Assistant",
        description: "Intelligent coding companion that provides smart suggestions, answers questions, and helps streamline your development workflow."
      },
      {
        image: impactStudy,
        screenName: "Impact Analysis Details", 
        description: "Detailed breakdown of code changes impact, including severity analysis, component frequency, and comprehensive breakage risk assessment."
      },
      {
        image: documentation,
        screenName: "Documentation Center",
        description: "Complete knowledge base with auto-generated documentation, code summaries, and project insights powered by advanced AI analysis."
      }
    ];

  // Auto-play functionality with pause capability
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handleMouseEnter = () => {
    setIsPaused(true);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
  };

  return (
    <div className="flex flex-col justify-center h-full px-8 py-10">
      {/* Elegant Header */}
      <div className="mb-12 text-center">
      <h2 className="text-5xl font-bold mb-2 text-white">
            <span className="text-whatsapp-primaryGreen">Hikaflow</span>
          </h2>
        <p className="text-xl text-spotify-gray-100 font-light tracking-wide">
          Focus on productivity, we'll take care of the processes
        </p>
      </div>

      {/* Elegant Carousel */}
      <div className="relative max-w-5xl mx-auto w-full">
        {/* Main Image Container */}
        <div 
          className="relative bg-spotify-gray-400 rounded-3xl overflow-hidden shadow-2xl group"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <img
            src={slides[currentSlide].image}
            alt={slides[currentSlide].screenName}
            className="w-full h-auto object-cover transition-all duration-700 ease-out"
          />
          
          {/* Elegant Screen Title with Info */}
          <div className="absolute top-6 left-6 flex items-center gap-3">
            <div className="bg-spotify-black/90 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10">
              <h3 className="text-white font-medium text-lg tracking-wide">
                {slides[currentSlide].screenName}
              </h3>
            </div>
            
            {/* Info Icon with Tooltip */}
            <div className="relative">
              <button
                className="p-2 bg-spotify-black/90 backdrop-blur-md rounded-full border border-white/10 text-white hover:bg-whatsapp-primaryGreen/20 hover:border-whatsapp-primaryGreen/50 transition-all duration-300"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              >
                <Info size={18} />
              </button>
              
              {/* Elegant Tooltip */}
              {showTooltip && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-3 w-80 bg-spotify-black/95 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-2xl z-50">
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-spotify-black/95 border-l border-t border-white/20 rotate-45"></div>
                  <p className="text-spotify-gray-100 text-sm leading-relaxed font-light">
                    {slides[currentSlide].description}
                  </p>
                </div>
              )}
            </div>
          </div>
          
          {/* Refined Navigation Arrows */}
          {/* <button
            onClick={goToPrevious}
            className="absolute left-6 top-1/2 -translate-y-1/2 p-4 bg-spotify-black/80 backdrop-blur-md hover:bg-spotify-black/90 text-white rounded-full transition-all duration-300 hover:scale-110 border border-white/10 opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft size={26} />
          </button>
          
          <button
            onClick={goToNext}
            className="absolute right-6 top-1/2 -translate-y-1/2 p-4 bg-spotify-black/80 backdrop-blur-md hover:bg-spotify-black/90 text-white rounded-full transition-all duration-300 hover:scale-110 border border-white/10 opacity-0 group-hover:opacity-100"
          >
            <ChevronRight size={26} />
          </button> */}
        </div>
        
        {/* Sophisticated Dot Indicators */}
        <div className="flex justify-center mt-8 space-x-4">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-500 relative ${
                index === currentSlide
                  ? 'bg-whatsapp-primaryGreen w-12 shadow-lg shadow-whatsapp-primaryGreen/30'
                  : 'bg-spotify-gray-200 w-2 hover:bg-spotify-gray-100 hover:w-6'
              }`}
            >
              {index === currentSlide && (
                <div className="absolute inset-0 bg-whatsapp-primaryGreen rounded-full animate-pulse opacity-30"></div>
              )}
            </button>
          ))}
                 </div>
       </div>
    </div>
  );
};

export default FeatureCarousel; 