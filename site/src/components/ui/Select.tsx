import React, { useState, useRef, useEffect } from 'react';

type OptionIcon =
    | { type: 'img'; src: string; alt?: string }
    | { type: 'svg'; content: React.ReactNode };

interface SelectOption {
  label: string;
  value: string | number;
  icon?: OptionIcon;
}

interface SelectProps {
  label?: string;
  error?: string;
  options: SelectOption[];
  value?: string | number;
  onChange?: (value: string | number) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  name?: string;
  id?: string;
}

export const Select: React.FC<SelectProps> = ({
                                                label,
                                                error,
                                                options,
                                                value,
                                                onChange,
                                                placeholder,
                                                disabled = false,
                                                className = '',
                                                containerClassName = '',
                                                name,
                                                id,
                                              }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const renderIcon = (icon: OptionIcon) => {
    if (icon.type === 'img') {
      return (
          <img
              src={icon.src}
              alt={icon.alt ?? ''}
              className="w-5 h-5 object-contain shrink-0"
          />
      );
    }
    return (
        <span className="w-5 h-5 flex items-center justify-center shrink-0">
        {icon.content}
      </span>
    );
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optValue: string | number) => {
    onChange?.(optValue);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsOpen((v) => !v); }
    if (e.key === 'Escape') setIsOpen(false);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const idx = options.findIndex((o) => o.value === value);
      const next = options[idx + 1];
      if (next) handleSelect(next.value);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = options.findIndex((o) => o.value === value);
      const prev = options[idx - 1];
      if (prev) handleSelect(prev.value);
    }
  };

  return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`} ref={containerRef}>
        {label && (
            <label htmlFor={id} className="text-[14px] font-semibold text-brand-navy ml-1">
              {label}
            </label>
        )}

        <div className="relative">
          {/* Hidden native select for form compatibility */}
          <select
              name={name}
              id={id}
              value={value ?? ''}
              onChange={() => {}}
              disabled={disabled}
              className="sr-only"
              aria-hidden="true"
              tabIndex={-1}
          >
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* Custom trigger */}
          <div
              role="combobox"
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              aria-controls={id ? `${id}-listbox` : undefined}
              tabIndex={disabled ? -1 : 0}
              onKeyDown={handleKeyDown}
              onClick={() => !disabled && setIsOpen((v) => !v)}
              className={`
            w-full h-[48px] px-4
            bg-white
            border-2 ${error ? 'border-brand-warn' : isOpen ? 'border-brand-accent' : 'border-brand-accent-two'}
            rounded-[8px]
            text-brand-navy text-[16px]
            flex items-center justify-between
            cursor-pointer select-none
            transition-all duration-300
            focus:border-brand-accent focus:outline-none
            ${disabled ? 'bg-brand-light-gray cursor-not-allowed opacity-60' : ''}
            ${className}
          `}
          >
          <span className={`flex items-center gap-2 min-w-0 ${selectedOption ? 'text-brand-navy' : 'text-gray-400'}`}>
            {selectedOption?.icon && renderIcon(selectedOption.icon)}
            <span className="truncate">
              {selectedOption ? selectedOption.label : (placeholder ?? '')}
            </span>
          </span>
            <svg
                width="12"
                height="8"
                viewBox="0 0 12 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            >
              <path d="M1 1L6 6L11 1" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          {/* Dropdown */}
          {isOpen && (
              <ul
                  role="listbox"
                  id={id ? `${id}-listbox` : undefined}
                  className="
              absolute z-50 top-[calc(100%+4px)] left-0 w-full
              bg-white
              border-2 border-brand-accent-two
              rounded-[8px]
              shadow-lg
              overflow-hidden
              py-1
            "
              >
                {options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                      <li
                          key={opt.value}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleSelect(opt.value)}
                          className={`
                    px-4 py-2.5
                    text-[15px] cursor-pointer
                    transition-colors duration-150
                    ${isSelected
                              ? 'bg-brand-accent/10 text-brand-accent font-semibold'
                              : 'text-brand-navy hover:bg-brand-accent/5 hover:text-brand-accent'
                          }
                  `}
                      >
                  <span className="flex items-center gap-2 min-w-0">
                    {opt.icon && renderIcon(opt.icon)}
                    <span className="truncate">{opt.label}</span>
                  </span>
                      </li>
                  );
                })}
              </ul>
          )}
        </div>

        {error && (
            <span className="text-[12px] font-medium text-brand-warn ml-1">
          {error}
        </span>
        )}
      </div>
  );
};