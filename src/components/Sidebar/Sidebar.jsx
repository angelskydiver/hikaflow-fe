import { Building2, CreditCard, LogOut, PlusIcon, Users } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import HikaflowLogo from '../../assets/png/hikaflowLogo.png';
import { useAuthStore } from '../../store/auth';
import { useModalStore } from '../../store/modal';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';
import { useUserStore } from '../../store/user';
import { AvatarSquare } from '../Avatar/AvatarSquare';
import { RepositoryItem } from '../RepositoryItem/RepositoryItem';

const Sidebar = () => {
  const { repositories, accountRepositories } = useRepositoryStore();
  const { isAdmin, role } = useOrganizationStore();
  const { logout } = useAuthStore();
  const { user } = useUserStore();
  const { handleRegisterRepositoryModal } = useModalStore();
  const [showDD, setShowDD] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    fetchAccountRepositories();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDD(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownRef]);

  const fetchAccountRepositories = async () => {
    try {
      await accountRepositories();
    } catch (error) {
      console.error(error);
    }
  };

  const handleRepositoryRoute = (id, orgId) => {
    navigate(`/repository/${id}/${orgId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  return (
    <div className="flex flex-col w-[326px] h-screen bg-whatsapp-gray border-r border-gray-800">
      {/* Logo Section */}
      <div className="px-4 py-3 border-b border-gray-800">
        <Link to="/" className="block">
          <img
            src={HikaflowLogo}
            alt="Hikaflow Logo"
            className="w-[120px] transition-opacity hover:opacity-90"
          />
        </Link>
      </div>

      {/* Projects Section */}
      <div className="px-4 py-2.5 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-medium text-gray-300">Projects</h2>
          {role !== 'MEMBER' && (
            <button
              onClick={() => handleRegisterRepositoryModal(true)}
              className="p-1.5 rounded-md text-whatsapp-primaryGreen hover:bg-whatsapp-inputField transition-colors duration-200"
              aria-label="Add new project"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Repositories List */}
      <div className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent px-3 py-2 space-y-3">
        {repositories?.map((data, index) => (
          <div key={index} className="space-y-1.5">
            <div className="flex items-center gap-x-2 text-gray-400">
              <Building2 className="w-3.5 h-3.5" />
              <span className="text-[13px] font-medium">{data?.name}</span>
            </div>
            <div className="ml-5 space-y-1">
              {data?.organizationRepositories.map((repo, repoIndex) => (
                <RepositoryItem
                  key={repoIndex}
                  active={repo.id === id}
                  onClick={() =>
                    handleRepositoryRoute(repo.id, repo.organizationId)
                  }
                  description={repo.description}
                  repository={repo.name}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* User Profile Section */}
      <div className="px-3 py-2 border-t border-gray-800">
        {user && (
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setShowDD(!showDD)}
              className="w-full p-1.5 rounded-md flex items-center gap-x-2 hover:bg-whatsapp-inputField transition-colors duration-200"
            >
              <div className="w-8 h-8">
                <AvatarSquare width={32} name={user.firstName} />
              </div>
              <div className="flex-1 text-left">
                <div className="text-[13px] font-medium text-whatsapp-primaryGreen">
                  {user.firstName}
                </div>
                <div className="text-[11px] text-gray-400">{user.email}</div>
              </div>
            </button>

            {showDD && (
              <div className="absolute bottom-full left-0 w-full mb-2 bg-whatsapp-secondaryGreen rounded-md shadow-xl border border-gray-800 overflow-hidden">
                <ul className="py-1">
                  {role !== 'MEMBER' && (
                    <li>
                      <Link
                        to="/collaborators"
                        className="flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Collaborators</span>
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link
                      to="/payment"
                      className="flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Payment</span>
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-x-2 px-3 py-1.5 text-[13px] text-gray-300 hover:bg-whatsapp-inputField transition-colors duration-200"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export { Sidebar };
