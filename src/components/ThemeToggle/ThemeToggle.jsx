import React, { useEffect } from 'react';

const ThemeToggle = () => {
  const toggleTheme = () => {
    const isDarkMode = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
    <button
      onClick={toggleTheme}
      className="p-2 bg-primary-400 text-white rounded-lg"
    >
      Toggle Theme
    </button>
  );
};

export default ThemeToggle;
