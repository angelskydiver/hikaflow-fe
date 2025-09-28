import { motion } from 'framer-motion';
import { Building2, CheckCircle, Loader2 } from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { RefreshTaskProgress } from '../../service/user';
import { useOrganizationStore } from '../../store/organization';
import Button from '../Button/Button';
import FlexibleInput from '../Input/Input';
import { useRepositoryStore } from './../../store/repository';

const customStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)',
    background: 'linear-gradient(135deg, #2B3A42 0%, #1E262D 100%)',
    border: 'none',
    width: '525px',
    maxWidth: '90vw',
    borderRadius: '12px',
    padding: '28px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.25)',
    zIndex: 1000,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 999,
  },
};

const customMobileStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)',
    background: 'linear-gradient(135deg, #2B3A42 0%, #1E262D 100%)',
    border: 'none',
    width: 'calc(100% - 40px)',
    maxHeight: '90vh',
    maxWidth: '525px',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.25)',
    zIndex: 1000,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 999,
  },
};

const RegisterOrganizationModal = ({ isOpen, onRequestClose }) => {
  let { accountRepositories } = useRepositoryStore();
  let { createOrganization, organizationExist } = useOrganizationStore();
  const [organization, setOrganization] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setOrganization('');
      setIsLoading(false);
      setProgress(0);
    }
  }, [isOpen]);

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
      setIsLoading(true);

      // Set progress to 25% to indicate starting
      setProgress(25);

      let payload = {
        name: organization,
      };

      // Set progress to 50% once first operation starts
      setTimeout(() => setProgress(50), 300);
      await createOrganization(payload);

      // Set progress to 75% after first operation completes
      setProgress(75);
      await accountRepositories();

      // Set progress to 90% for final operation
      setProgress(90);
      await organizationExist();

      // Refresh task progress after successful organization creation
      try {
        await RefreshTaskProgress();
        console.log('Task progress updated after organization creation');
      } catch (taskError) {
        console.error('Failed to update task progress:', taskError);
        // Don't fail the whole operation if task progress update fails
      }

      // Complete progress
      setProgress(100);

      // Dispatch event to notify other components about organization creation
      window.dispatchEvent(
        new CustomEvent('organizationCreated', {
          detail: { organizationName: organization },
        })
      );

      // Short delay before closing to show completion
      setTimeout(() => {
        setIsLoading(false);
        onRequestClose();
      }, 500);
    } catch (error) {
      console.log(error.message);
      setIsLoading(false);
      setProgress(0);
    }
  }

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      shouldCloseOnOverlayClick={true}
      style={getScreenStyle()}
      contentLabel="Register Organization Modal"
      parentSelector={() => document.querySelector('#root')}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-y-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
            <Building2 className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <h2 className="text-2xl text-white font-bold">
            Register Organization
          </h2>
        </div>

        <div className="bg-whatsapp-secondaryGreen/30 p-4 rounded-lg border border-whatsapp-secondaryGreen/50">
          <p className="text-gray-300 text-sm">
            Create a new organization to manage your repositories and team
            members. Organizations help you organize projects and control
            access.
          </p>
        </div>

        <div className="flex gap-y-3 flex-col">
          <label className="text-gray-300 text-sm">Organization Name</label>
          <FlexibleInput
            placeholder={'Enter organization name'}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="outline-none active:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:border-transparent bg-whatsapp-secondaryGreen/50 border-whatsapp-gray/30"
          />
          {organization.length > 0 && organization.length < 3 && (
            <p className="text-amber-400 text-xs">
              Organization name must be at least 3 characters
            </p>
          )}
        </div>

        {isLoading && (
          <div className="mt-2 mb-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-300">
                {progress < 100 ? 'Processing...' : 'Completed!'}
              </span>
              <span className="text-xs text-whatsapp-primaryGreen">
                {progress}%
              </span>
            </div>
            <div className="w-full bg-whatsapp-gray/30 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-400 h-1.5 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}

        <div className="mt-2">
          <Button
            text={
              isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  {progress < 100 ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Complete!
                    </>
                  )}
                </span>
              ) : (
                'Connect Organization'
              )
            }
            buttonClasses={`w-full py-3 text-white flex justify-center items-center rounded-md ${
              organization.length < 3 || isLoading
                ? 'bg-whatsapp-gray/50 opacity-70 cursor-not-allowed'
                : 'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-700 hover:from-emerald-700 hover:to-whatsapp-primaryGreen transition-all duration-300 hover:shadow-lg'
            }`}
            disabled={organization.length < 3 || isLoading}
            onClick={handleRegisterOrganization}
          />
        </div>
      </motion.div>
    </ReactModal>
  );
};

RegisterOrganizationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { RegisterOrganizationModal };
