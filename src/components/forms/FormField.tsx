import React from 'react';

interface FormFieldProps {
  id: string;
  name: string;
  label: string;
  value: string | number | boolean;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  className?: string;
  options?: { label: string; value: string }[];
  children?: React.ReactNode;
  description?: string;
  error?: string;
}

export default function FormField({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  placeholder = '',
  min,
  max,
  className = '',
  options = [],
  children,
  description,
  error
}: FormFieldProps) {
  // Determine if the field is a select, checkbox, or input
  const isSelect = type === 'select';
  const isCheckbox = type === 'checkbox';
  const isTextarea = type === 'textarea';

  return (
    <div className={`${className} ${isCheckbox ? 'flex items-center' : ''}`}>
      {isCheckbox ? (
        <>
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={value as boolean}
            onChange={onChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor={id} className="ml-2 block text-sm text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        </>
      ) : (
        <>
          <label
            htmlFor={id}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>

          {isSelect ? (
            <select
              id={id}
              name={name}
              value={value as string}
              onChange={onChange}
              required={required}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {children ? (
                children
              ) : (
                <>
                  <option value="">
                    {placeholder || `Select ${label.toLowerCase()}`}
                  </option>
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </>
              )}
            </select>
          ) : isTextarea ? (
            <textarea
              id={id}
              name={name}
              value={value as string}
              onChange={onChange as any}
              placeholder={placeholder}
              required={required}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              rows={5}
            />
          ) : (
            <input
              id={id}
              name={name}
              type={type}
              value={value as string | number}
              onChange={onChange}
              placeholder={placeholder}
              required={required}
              min={min}
              max={max}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          )}
        </>
      )}

      {description && (
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      )}

      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
