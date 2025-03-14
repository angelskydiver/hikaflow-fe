import { FileX } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export const NoRecordFound = ({
  title = 'No Records Found',
  description = "We couldn't find any records matching your criteria.",
  icon: CustomIcon,
  actionLabel = 'Try Again',
  onAction = () => {},
  bgPattern = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const Icon = CustomIcon || FileX;

  useEffect(() => {
    // Trigger animation after component mounts
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Generate random floating particles
  const particles = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    size: Math.floor(Math.random() * 6) + 4,
    left: `${Math.floor(Math.random() * 80) + 10}%`,
    top: `${Math.floor(Math.random() * 80) + 10}%`,
    duration: `${Math.floor(Math.random() * 20) + 10}s`,
    delay: `${Math.floor(Math.random() * 5)}s`,
  }));

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[500px] rounded-lg p-8 relative overflow-hidden"
      // onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Background with pattern */}
      <div className="absolute inset-0 bg-gradient-to-br to-whatsapp-black rounded-lg">
        {/* Pattern overlay based on selected pattern */}
        {bgPattern === 'dots' && (
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(124, 139, 149, 0.3) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
        )}
        {bgPattern === 'grid' && (
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(124, 139, 149, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(124, 139, 149, 0.2) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
        )}
        {bgPattern === 'waves' && (
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'repeating-radial-gradient(circle at 0 0, transparent 0, rgba(124, 139, 149, 0.1) 40px), repeating-linear-gradient(rgba(124, 139, 149, 0.2), rgba(0, 168, 132, 0.1))',
              backgroundSize: '60px 60px',
            }}
          />
        )}

        {/* Animated glow effect */}
        <div
          className={`absolute inset-0 rounded-lg transform transition-all duration-2000 ease-in-out ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            backgroundSize: '200% 100%',
            animation: isVisible ? 'shimmer 8s infinite' : 'none',
          }}
        />
      </div>

      {/* Floating particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute rounded-full transition-opacity duration-1000 ${
            isVisible ? 'opacity-40' : 'opacity-0'
          }`}
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            left: particle.left,
            top: particle.top,
            animation: `float ${particle.duration} ease-in-out ${particle.delay} infinite alternate`,
            filter: 'blur(1px)',
          }}
        />
      ))}

      {/* Icon container with animations */}
      <div
        className={`relative z-10 transform transition-all duration-700 ease-out ${
          isVisible
            ? 'translate-y-0 opacity-100 scale-100'
            : 'translate-y-10 opacity-0 scale-90'
        }`}
      >
        <div className="relative">
          <Icon
            size={100}
            className={`text-whatsapp-disabledGray mb-8 transition-all duration-500 ${
              isHovering ? 'text-whatsapp-primaryGreen scale-110' : ''
            }`}
          />

          {/* Pulsing circle behind icon */}
          <div
            className={`absolute inset-0 -m-8 rounded-full transition-all duration-700 ${
              isHovering
                ? 'bg-whatsapp-primaryGreen/15 scale-110'
                : 'bg-whatsapp-primaryGreen/5 scale-100'
            }`}
            style={{
              animation: isVisible ? 'pulse 3s infinite' : 'none',
            }}
          />
        </div>
      </div>

      {/* Title with animation - LARGER FONT */}
      <h2
        className={`text-[36px] font-bold mb-6 text-white transition-all duration-700 delay-100 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        {title}
      </h2>

      {/* Description with animation - LARGER FONT */}
      <p
        className={`text-whatsapp-disabledGray text-center mb-10 max-w-md text-xl transition-all duration-700 delay-200 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        {description}
      </p>

      {/* Action button with animation - LARGER BUTTON */}
      {/* <button
        onClick={onAction}
        className={`px-10 py-4 bg-whatsapp-primaryGreen text-white rounded-full text-lg font-medium transition-all duration-700 delay-300 hover:bg-whatsapp-primaryGreenDarkShade transform hover:scale-105 active:scale-95 hover:shadow-lg hover:shadow-whatsapp-primaryGreen/20 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        {actionLabel}
      </button> */}
    </div>
  );
};
