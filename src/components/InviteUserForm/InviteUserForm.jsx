import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Error, Success } from '../../config/helpers/toast-helper';
import { useOrganizationStore } from '../../store/organization';
import Button from '../Button/Button';
import FlexibleInput from '../Input/Input';
import { Select } from '../Select/Select';

export function InviteUsersForm() {
  let { organizationId, inviteUserToOrganization } = useOrganizationStore();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const [users, setUsers] = useState([
    { id: 1, name: '', email: '', role: '' },
  ]);

  const navigate = useNavigate();

  const addUser = (e) => {
    e.preventDefault();
    console.log(JSON.stringify(users, null, 2));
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

    const invalidEmailUser = users.find((user) => !emailRegex.test(user.email));

    if (invalidEmailUser) {
      Error(`Invalid email address: ${invalidEmailUser.email}`);
      return;
    }

    let payload = {
      users: users,
      organizationId: organizationId,
    };

    await inviteUserToOrganization(payload);
    setUsers([{ id: 1, name: '', email: '', role: '' }]);
    Success('Invitations sent successfully');
    navigate('/');
  };

  let roleOptions = (inputValue) => {
    return [
      { label: 'Manager', value: 'MANAGER' },
      { label: 'Member', value: 'MEMBER' },
    ];
  };

  let selectRole = (role) => {
    try {
      return role.value;
    } catch (error) {
      console.log(error);
    }
  };

  const handleRoleChange = (id, selectedRole) => {
    updateUser(id, 'role', selectedRole);
  };

  return (
    <div className="min-h-screen p-6 w-[calc(100vw-366px)]">
      <h1 className="text-2xl font-bold text-whatsapp-primaryGreen mb-6">
        Invite Users to Organization
      </h1>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto rounded-lg shadow-lg p-6 max-h-[85vh] overflow-y-auto scroll-bar"
      >
        <form className="flex flex-col justify-between">
          <AnimatePresence>
            {users.map((user, index) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="my-2 flex px-2 items-center gap-2 bg-whatsapp-gray rounded-lg "
              >
                <FlexibleInput
                  placeholder="Name*"
                  value={user.name}
                  onChange={(e) => updateUser(user.id, 'name', e.target.value)}
                  className="flex-1  text-white my-4 border-whatsapp-gray"
                />
                <FlexibleInput
                  placeholder="Email*"
                  type="email"
                  value={user.email}
                  onChange={(e) => updateUser(user.id, 'email', e.target.value)}
                  className="flex-1  text-white my-4  border-whatsapp-gray"
                />
                <Select
                  placeholder="Role*"
                  defaultOptions={roleOptions()}
                  loadOptions={roleOptions}
                  handleAttendees={(selectedOption) =>
                    handleRoleChange(user.id, selectedOption.value)
                  }
                />
                {/* handleAttendees={selectRole} */}
                {users.length > 1 && (
                  <Button
                    icon={Trash2}
                    buttonClasses={`text-whatsapp-disabledGray hover:text-white p-2`}
                    onClick={(e) => {
                      e.preventDefault();
                      removeUser(user.id);
                    }}
                  />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="mt-4 flex justify-between flex-end">
            <Button
              icon={Plus}
              text={'Add User'}
              buttonClasses={`bg-whatsapp-secondaryGreen text-whatsapp-primaryGreen border-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen hover:text-white px-3 py-1`}
              onClick={addUser}
            />

            <Button
              icon={Send}
              text={'Send Invitation'}
              buttonClasses={`bg-whatsapp-primaryGreen text-white hover:bg-whatsapp-primaryGreenDarkShade px-4 py-2`}
              onClick={handleSubmit}
            />
          </div>
        </form>
      </motion.div>
    </div>
  );
}
