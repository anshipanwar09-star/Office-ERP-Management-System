import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ size = 24, className = '' }) => {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 size={size} className={`animate-spin text-primary-600 ${className}`} />
    </div>
  );
};

const PageLoading = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={36} className="animate-spin text-primary-600" />
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
};

export { LoadingSpinner, PageLoading };
export default LoadingSpinner;