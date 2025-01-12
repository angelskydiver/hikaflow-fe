import React from 'react';

const AvatarSquare = ({ width = 32, image = null, name = '' }) => {
  return (
    <div className={`w-[${width}px] h-[${width}px] rounded-md `}>
      {image ? (
        <>
          <img
            src={image}
            alt="Profile Picture"
            className="object-cover w-full h-full rounded-xl"
          />
        </>
      ) : (
        <>
          <div
            className={`w-[${width}px] h-[${width}px] rounded-md bg-whatsapp-secondaryGreen flex justify-center items-center text-white text-lg font-semibold`}
          >
            {name[0]?.toUpperCase() || 'A'}
          </div>
        </>
      )}
    </div>
  );
};

AvatarSquare.propTypes = {};

export { AvatarSquare };
