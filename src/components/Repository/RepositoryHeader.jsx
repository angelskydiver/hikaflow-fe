import React from 'react';
import { useModalStore } from '../../store/modal';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';
import Button from '../Button/Button';

const RepositoryHeader = (props) => {
  let { isAdmin } = useOrganizationStore();
  let { handleUpdateBaseRepositoryModal } = useModalStore();
  let { selectedRepoInfo } = useRepositoryStore();
  return (
    <div className="h-[56px] flex justify-between items-center">
      <div className="">
        <div className="text-[18px] text-white font-semibold">
          {selectedRepoInfo?.name}
        </div>
        <div className="text-[12px]">
          Base Branch: {selectedRepoInfo?.baseBranch}
        </div>
      </div>
      <div className="">
        {isAdmin ? (
          <Button
            onClick={() => handleUpdateBaseRepositoryModal(true)}
            text={'Change base branch'}
            buttonClasses={'p-3 text-[12px] text-white rounded-md'}
          />
        ) : null}
      </div>
    </div>
  );
};

RepositoryHeader.propTypes = {};

export { RepositoryHeader };
