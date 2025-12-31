import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white border-2 border-black p-4 shadow-sm mb-4 rounded-none ${className}`}>
      {children}
    </div>
  );
};