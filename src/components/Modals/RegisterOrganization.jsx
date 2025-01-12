import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { useOrganizationStore } from '../../store/organization';
import Button from '../Button/Button';
import FlexibleInput from '../Input/Input';
import { useRepositoryStore } from './../../store/repository';

const customStyles = {
  content: {
    top: 'auto',
    left: '50%',
    right: 'auto',
    bottom: '50%',
    transform: 'translate(-50%, 50%)',
    background: '#222E35',
    border: 'none',
    width: '525px',
    maxWidth: '1260px',
    borderRadius: '10px',
  },
  overlay: {
    background: 'rgba(0,0,0,0.2)',
  },
};

const customMobileStyles = {
  content: {
    top: '10%',
    left: '62px',
    right: 'auto',
    bottom: 'auto',
    // transform: "translate(-50%, -80%)",
    background: '#191427',
    border: 'none',
    width: 'calc(100% - 62px)',
    height: '90%',
    maxWidth: '1260px',
    borderRadius: '10px',
  },
  overlay: {
    background: 'rgba(0,0,0,0.2)',
  },
};

const RegisterOrganizationModal = ({ isOpen, onRequestClose }) => {
  let { accountRepositories } = useRepositoryStore();
  let { createOrganization, organizationExist } = useOrganizationStore();
  const [organization, setOrganization] = useState('');

  useEffect(() => {}, [isOpen]);

  function getScreenWidth() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  let getScreenStyle = () => {
    if (getScreenWidth() > 768) {
      return customStyles;
    } else {
      return customMobileStyles;
    }
  };

  async function handleRegisterOrganization() {
    try {
      let payload = {
        name: organization,
      };

      await createOrganization(payload);
      await accountRepositories();
      await organizationExist();
      onRequestClose();
    } catch (error) {
      console.log(error.message);
    }
  }

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      shouldCloseOnOverlayClick={true}
      style={getScreenStyle()}
      contentLabel="Example Modal"
      parentSelector={() => document.querySelector('#root')}
    >
      <div className="flex flex-col gap-y-4">
        <div className="text-[22px] text-white font-bold">
          Register Your Organization
        </div>
        <div className="flex gap-y-2 flex-col">
          <FlexibleInput
            placeholder={'Organization'}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className={`outline-none  active:outline-none`}
          />
        </div>
        <div className="">
          <Button
            text={'Connect Repository'}
            buttonClasses={`w-full py-2 text-white`}
            disabled={organization.length < 3}
            onClick={handleRegisterOrganization}
          />
        </div>
      </div>
    </ReactModal>
  );
};

RegisterOrganizationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { RegisterOrganizationModal };
