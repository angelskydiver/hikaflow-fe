import React from 'react';
import { AvatarSquare } from '../Avatar/AvatarSquare';

const RepositoryItem = ({
  repository = '',
  description = '',
  onClick = () => {},
  active = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-md p-2 flex items-center gap-x-2 cursor-pointer hover:bg-whatsapp-inputField ${
        active ? 'bg-whatsapp-inputField' : ''
      }`}
    >
      <div className=" w-[34px] h-[34px]">
        <AvatarSquare width={34} name={repository} />
      </div>
      <div className="">
        <div className="text-[14px] font-normal text-white">{repository}</div>
        <div className="text-[10px]">{description}</div>
      </div>
    </div>
  );
};

RepositoryItem.propTypes = {};

export { RepositoryItem };
