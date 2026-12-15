import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6">
      <div className="p-4 bg-gray-50 rounded-xl mb-4">
        {Icon ? <Icon size={40} className="text-gray-400" /> : <Inbox size={40} className="text-gray-400" />}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title || 'No data found'}</h3>
      {description && <p className="text-sm text-gray-500 text-center max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;