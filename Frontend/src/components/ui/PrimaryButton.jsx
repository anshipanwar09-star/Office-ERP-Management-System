import React from 'react';
import { Loader2 } from 'lucide-react';

const PrimaryButton = ({ children, onClick, disabled, loading, type = 'button', icon: Icon, className = '', size = 'default' }) => {
  const sizeClasses = size === 'sm' 
    ? 'px-3 py-1.5 text-xs' 
    : 'px-5 py-2 text-sm';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 ${sizeClasses} bg-primary-600 text-white font-medium rounded-lg 
        hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 
        disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98] ${className}`}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : Icon ? (
        <Icon size={16} />
      ) : null}
      {children}
    </button>
  );
};

const SecondaryButton = ({ children, onClick, disabled, type = 'button', icon: Icon, className = '', size = 'default' }) => {
  const sizeClasses = size === 'sm' 
    ? 'px-3 py-1.5 text-xs' 
    : 'px-5 py-2 text-sm';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 ${sizeClasses} bg-white text-gray-700 font-medium rounded-lg border border-gray-300 
        hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 
        disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98] ${className}`}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
};

const DangerButton = ({ children, onClick, disabled, loading, type = 'button', icon: Icon, className = '', size = 'default' }) => {
  const sizeClasses = size === 'sm' 
    ? 'px-3 py-1.5 text-xs' 
    : 'px-5 py-2 text-sm';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 ${sizeClasses} bg-red-600 text-white font-medium rounded-lg 
        hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 
        disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 active:scale-[0.98] ${className}`}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : Icon ? (
        <Icon size={16} />
      ) : null}
      {children}
    </button>
  );
};

const IconButton = ({ children, onClick, disabled, className = '', title }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
};

export { PrimaryButton, SecondaryButton, DangerButton, IconButton };
export default PrimaryButton;