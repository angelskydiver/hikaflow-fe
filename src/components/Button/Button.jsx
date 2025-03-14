import PropTypes from 'prop-types';
import React from 'react';
// import { Icon, Image } from 'your-ui-library'; // Replace with your UI library

const Button = ({
  text,
  loading,
  disabled,
  icon: Icon,
  image,
  onClick,
  buttonClasses,
}) => {
  return (
    <button
      disabled={loading || disabled}
      onClick={onClick}
      style={{
        opacity: loading || disabled ? 0.5 : 1,
        pointerEvents: loading || disabled ? 'none' : 'auto',
      }}
      className={`flex justify-center items-center bg-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreenDarkShade rounded-md text-whatsapp-black ${buttonClasses} ${
        true ? 'bg-whatsapp-inputField' : ''
      }`}
    >
      {Icon && <Icon />}
      {/* {image && <Image src={image} />} */}
      {text}
      {/* {loading && <Icon name="spinner" spin />} */}
    </button>
  );
};

Button.propTypes = {
  text: PropTypes.string.isRequired,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  icon: PropTypes.string,
  image: PropTypes.string,
  onClick: PropTypes.func.isRequired,
};

export default Button;
