import React from 'react';

export const Input = ({
  label,
  error,
  type = 'text',
  placeholder,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-xs">
          {label}
          {props.required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        className={`w-full px-md py-md border rounded-md transition focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-neutral-300 focus:ring-primary-500'
        }`}
        {...props}
      />
      {error && <p className="mt-xs text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
