import React from 'react';

export const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-white rounded-lg border border-neutral-200 shadow-sm p-lg ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
