'use client';

import { Loader } from 'lucide-react';
import PropTypes from 'prop-types';

const Button = ({
  text,
  loading = false,
  disabled = false,
  icon: Icon,
  loadingIcon: LoadingIcon = Loader,
  image,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  const isDisabled = loading || disabled;

  // Variant classes
  let variantClass = '';
  if (variant === 'primary') {
    variantClass =
      'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 hover:from-emerald-600 hover:to-whatsapp-primaryGreen text-white shadow-md hover:shadow-lg';
  } else if (variant === 'secondary') {
    variantClass =
      'bg-whatsapp-secondaryGreen hover:bg-opacity-90 text-white border border-whatsapp-secondaryGreen';
  } else if (variant === 'outline') {
    variantClass =
      'bg-transparent border border-whatsapp-primaryGreen text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/10';
  } else if (variant === 'ghost') {
    variantClass = 'bg-transparent hover:bg-whatsapp-secondaryGreen text-white';
  } else if (variant === 'danger') {
    variantClass = 'bg-red-600 hover:bg-red-700 text-white';
  }

  // Size classes
  let sizeClass = '';
  if (size === 'sm') {
    sizeClass = 'py-1.5 px-3 text-sm';
  } else if (size === 'md') {
    sizeClass = 'py-2.5 px-4';
  } else if (size === 'lg') {
    sizeClass = 'py-3 px-6 text-lg';
  }

  // Icon size classes
  let iconSizeClass = '';
  if (size === 'sm') {
    iconSizeClass = 'h-4 w-4';
  } else if (size === 'md') {
    iconSizeClass = 'h-5 w-5';
  } else if (size === 'lg') {
    iconSizeClass = 'h-6 w-6';
  }

  // Width class
  const widthClass = fullWidth ? 'w-full' : '';

  // Disabled class
  const disabledClass = isDisabled
    ? 'opacity-60 cursor-not-allowed hover:shadow-none'
    : '';

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`w-full relative inline-flex items-center justify-center rounded-md font-medium transition-all duration-200 ease-in-out ${sizeClass} ${variantClass} ${widthClass} ${disabledClass} ${className}`}
      {...props}
    >
      {/* Hover effect overlay */}
      <span className="absolute inset-0 w-full h-full rounded-md bg-white/10 opacity-0 hover:opacity-20 transition-opacity duration-200"></span>

      {/* Content container */}
      <span className="relative flex items-center justify-center gap-2">
        {/* Icon */}
        {Icon && !loading && (
          <Icon className={`flex-shrink-0 ${iconSizeClass}`} />
        )}

        {/* Image */}
        {image && !loading && !Icon && (
          <img
            src={image || '/placeholder.svg'}
            alt=""
            className={`flex-shrink-0 ${iconSizeClass}`}
          />
        )}

        {/* Text */}
        {text && <span>{text}</span>}
        {children}

        {/* Loading spinner */}
        {loading && <LoadingIcon className={`animate-spin ${iconSizeClass}`} />}
      </span>
    </button>
  );
};

Button.propTypes = {
  text: PropTypes.string,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  icon: PropTypes.elementType,
  loadingIcon: PropTypes.elementType,
  image: PropTypes.string,
  onClick: PropTypes.func,
  variant: PropTypes.oneOf([
    'primary',
    'secondary',
    'outline',
    'ghost',
    'danger',
  ]),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
};

export default Button;
