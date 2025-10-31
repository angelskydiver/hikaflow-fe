import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UserCircle,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Error, Success } from '../../config/helpers/toast-helper';
import { useOrganizationStore } from '../../store/organization';
import FlexibleInput from '../Input/Input';
import { Select } from '../Select/Select';

export function InviteUsersForm() {
  let { organizationId, inviteUserToOrganization } = useOrganizationStore();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const [users, setUsers] = useState([
    { id: 1, name: '', email: '', role: '' },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const addUser = (e) => {
    e.preventDefault();
    if (
      users.some(
        (user) =>
          user.name.length === 0 ||
          user.email.length === 0 ||
          user.role.length === 0
      )
    ) {
      Error('All fields are required');
      return;
    }
    setUsers([...users, { id: Date.now(), name: '', email: '', role: '' }]);
  };

  const removeUser = (id) => {
    setUsers(users.filter((user) => user.id !== id));
  };

  const updateUser = (id, field, value) => {
    setUsers(
      users.map((user) => (user.id === id ? { ...user, [field]: value } : user))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (
      users.some(
        (user) =>
          user.name.length === 0 ||
          user.email.length === 0 ||
          user.role.length === 0
      )
    ) {
      Error('All fields are required');
      return;
    }

    const invalidEmailUser = users.find((user) => !emailRegex.test(user.email));

    if (invalidEmailUser) {
      Error(`Invalid email address: ${invalidEmailUser.email}`);
      return;
    }

    try {
      setIsSubmitting(true);
      let payload = {
        users: users,
        organizationId: organizationId,
      };

      await inviteUserToOrganization(payload);
      setUsers([{ id: 1, name: '', email: '', role: '' }]);
      Success('Invitations sent successfully');
      navigate('/');
    } catch (error) {
      Error(error.message || 'Failed to send invitations');
    } finally {
      setIsSubmitting(false);
    }
  };

  let roleOptions = (inputValue) => {
    return [
      { label: 'Manager', value: 'MANAGER' },
      { label: 'Member', value: 'MEMBER' },
    ];
  };

  const handleRoleChange = (id, selectedRole) => {
    updateUser(id, 'role', selectedRole);
  };

  // Get role label for display
  const getRoleLabel = (value) => {
    const option = roleOptions().find((opt) => opt.value === value);
    return option ? option.label : '';
  };

  return (
    <div className="min-h-screen p-6 w-[calc(100vw-366px)]">
      <motion.div
        className="max-w-3xl mx-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-whatsapp-primaryGreen/20">
            <UserPlus className="h-6 w-6 text-whatsapp-primaryGreen" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            Invite Users to Organization
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-b from-whatsapp-secondaryGreen/80 to-whatsapp-secondaryGreen/40 rounded-lg border border-whatsapp-gray/20 shadow-lg p-6 max-h-[75vh] overflow-y-auto scroll-bar"
        >
          {/* Description */}
          <div className="mb-6 p-4 bg-whatsapp-gray/20 rounded-lg border border-whatsapp-gray/10">
            <p className="text-gray-300 text-sm">
              Invite team members to join your organization. They will receive
              an email invitation with instructions to accept and join your
              team.
            </p>
          </div>

          <form className="flex flex-col justify-between overflow-y-auto overflow-x-hidden">
            <div className="mb-4">
              <h2 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                <UserCircle className="h-5 w-5 text-whatsapp-primaryGreen" />
                Team Members
              </h2>

              <div className="space-y-4">
                <AnimatePresence>
                  {users.map((user, index) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        height: 0,
                        marginTop: 0,
                        marginBottom: 0,
                      }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col md:flex-row p-4 gap-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-gray/20 relative"
                    >
                      <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-1 h-[70%] bg-whatsapp-primaryGreen rounded-full opacity-70"></div>

                      <div className="flex-1">
                        <label className="text-xs text-gray-400 mb-1 block">
                          Name*
                        </label>
                        <div className="relative flex items-center">
                          <UserCircle className="absolute left-3 z-10 h-4 w-4 text-gray-400 pointer-events-none" />
                          <FlexibleInput
                            placeholder="Full Name"
                            value={user.name}
                            onChange={(e) =>
                              updateUser(user.id, 'name', e.target.value)
                            }
                            className="w-full pl-10 bg-whatsapp-gray/50 border-whatsapp-gray/30 text-white focus:ring-1 focus:ring-whatsapp-primaryGreen"
                          />
                        </div>
                      </div>

                      <div className="flex-1">
                        <label className="text-xs text-gray-400 mb-1 block">
                          Email*
                        </label>
                        <div className="relative flex items-center">
                          <Mail className="absolute left-3 z-10 h-4 w-4 text-gray-400 pointer-events-none" />
                          <FlexibleInput
                            placeholder="email@example.com"
                            type="email"
                            value={user.email}
                            onChange={(e) =>
                              updateUser(user.id, 'email', e.target.value)
                            }
                            className="w-full pl-10 bg-whatsapp-gray/50 border-whatsapp-gray/30 text-white focus:ring-1 focus:ring-whatsapp-primaryGreen"
                          />
                        </div>
                      </div>

                      <div className="flex-1">
                        <label className="text-xs text-gray-400 mb-1 block">
                          Role*
                        </label>
                        <div className="relative flex items-center">
                          <div className="absolute left-3 z-10 pointer-events-none">
                            <ShieldCheck className="h-4 w-4 text-gray-400" />
                          </div>
                          <div className="w-full">
                            <Select
                              placeholder="Select Role"
                              defaultOptions={roleOptions()}
                              loadOptions={roleOptions}
                              value={
                                user.role
                                  ? {
                                      label: getRoleLabel(user.role),
                                      value: user.role,
                                    }
                                  : null
                              }
                              onChange={(selectedOption) =>
                                handleRoleChange(user.id, selectedOption.value)
                              }
                              customStyles={{
                                control: (provided) => ({
                                  ...provided,
                                  paddingLeft: '30px',
                                  backgroundColor: 'rgba(25, 34, 41, 0.5)',
                                  borderColor: 'rgba(45, 55, 72, 0.3)',
                                  '&:hover': {
                                    borderColor: '#00A884',
                                  },
                                }),
                                placeholder: (provided) => ({
                                  ...provided,
                                  color: '#9CA3AF',
                                }),
                                singleValue: (provided) => ({
                                  ...provided,
                                  color: 'white',
                                }),
                                menu: (provided) => ({
                                  ...provided,
                                  backgroundColor: '#1E262D',
                                  borderColor: 'rgba(45, 55, 72, 0.3)',
                                  borderRadius: '0.375rem',
                                  zIndex: 20,
                                }),
                                option: (provided, state) => ({
                                  ...provided,
                                  backgroundColor: state.isFocused
                                    ? 'rgba(0, 168, 132, 0.2)'
                                    : 'transparent',
                                  color: 'white',
                                  '&:hover': {
                                    backgroundColor: 'rgba(0, 168, 132, 0.1)',
                                  },
                                }),
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {users.length > 1 && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.preventDefault();
                            removeUser(user.id);
                          }}
                          className="flex items-center justify-center h-8 w-8 rounded-full bg-red-900/20 text-red-400 hover:bg-red-900/40 transition-colors mt-6 self-end"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-whatsapp-gray/20">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 bg-whatsapp-secondaryGreen/80 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/30 hover:bg-whatsapp-primaryGreen/20 transition-colors px-4 py-2 rounded-md w-full sm:w-auto justify-center"
                onClick={addUser}
              >
                <Plus size={18} />
                Add More Users
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-2 bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white hover:shadow-lg hover:shadow-whatsapp-primaryGreen/20 px-5 py-2.5 rounded-md w-full sm:w-auto justify-center transition-all ${
                  isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Send Invitations
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}
