import React, { useState, useRef, useEffect } from 'react';

const DropdownMenu = ({ trigger, items, position = 'right' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target) && 
          triggerRef.current && !triggerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const positionClasses = position === 'right' ? 'right-0' : 'left-0';

  return (
    <div className="relative inline-block">
      <div 
        ref={triggerRef} 
        onClick={() => setIsOpen(!isOpen)}
        className="inline-block"
      >
        {trigger}
      </div>
      
      {isOpen && (
        <div
          ref={menuRef}
          className={`absolute ${positionClasses} mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50
                     animate-dropdown-in`}
          style={{
            animation: 'dropdownFadeIn 150ms ease-out'
          }}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return (
                <div key={index} className="my-1 border-t border-gray-200" />
              );
            }
            
            return (
              <button
                key={index}
                onClick={() => {
                  item.onClick();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 
                         hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150
                         cursor-pointer outline-none focus:bg-gray-50 focus:text-gray-900"
                disabled={item.disabled}
              >
                {item.icon && (
                  <span className={`text-gray-500 ${item.disabled ? 'opacity-50' : ''}`}>
                    {item.icon}
                  </span>
                )}
                <span className={item.disabled ? 'opacity-50' : ''}>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DropdownMenu;