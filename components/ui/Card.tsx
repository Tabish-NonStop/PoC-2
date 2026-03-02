import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick, selected }) => {
  return (
    <div 
      onClick={onClick}
      className={`
        bg-white rounded-xl border p-6 transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-md' : ''}
        ${selected ? 'border-brand ring-2 ring-brand/10 bg-brand/5' : 'border-slate-200 shadow-sm'}
        ${className}
      `}
    >
      {children}
    </div>
  );
};