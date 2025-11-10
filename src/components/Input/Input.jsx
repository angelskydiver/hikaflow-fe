import React from 'react';
// import { type LucideIcon } from 'lucide-react';

// interface FlexibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
//   label?: string;
//   icon?: LucideIcon;
//   iconPosition?: 'start' | 'end';
//   image?: string;
//   imagePosition?: 'start' | 'end';
//   error?: string;
// }

const FlexibleInput = ({
  label,
  icon: Icon,
  iconPosition = 'start',
  image,
  imagePosition = 'start',
  error,
  className,
  iconClass = '',
  value = '',
  onChange = () => {},
  ...props
}) => {
  const inputClasses = `
    w-full px-3 py-2 bg-whatsapp-inputField border rounded-md outline-none
    disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
    ${error ? 'border-red-500' : 'border-gray-300'}
    ${Icon || image ? 'pl-10' : ''}
    ${className || ''}
  `;

  return (
    <div className="">
      {/* {label && (
        <div className="block mb-2 text-sm font-medium text-gray-700">
          {label}
        </div>
      )} */}
      <div className="relative">
        {Icon && iconPosition === 'start' && (
          <Icon
            className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary ${iconClass} `}
          />
        )}
        {image && imagePosition === 'start' && (
          <img
            src={image}
            alt=""
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        )}
        <input
          value={value}
          onChange={onChange}
          className={inputClasses}
          {...props}
        />
        {Icon && iconPosition === 'end' && (
          <Icon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        )}
        {image && imagePosition === 'end' && (
          <img
            src={image}
            alt=""
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
          />
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default FlexibleInput;
