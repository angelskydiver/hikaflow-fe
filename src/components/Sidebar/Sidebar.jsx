import { Building2, LogOut, PlusIcon, Users } from 'lucide-react';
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

const Sidebar = (props) => {
  let { repositories, accountRepositories } = useRepositoryStore();
  let { isAdmin, role } = useOrganizationStore();
  let { logout } = useAuthStore();
  let { user } = useUserStore();
  let { handleRegisterRepositoryModal } = useModalStore();
  const [showDD, setShowDD] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  let { id } = useParams();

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

  let fetchAccountRepositories = async () => {
    try {
      await accountRepositories();
    } catch (error) {
      console.log(error);
    }
  };

  const handleRepositoryRoute = (id, orgId) => {
    navigate(`/repository/${id}/${orgId}`);
    return;
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  return (
    <div className="flex flex-col w-[326px] h-[100vh] bg-whatsapp-gray">
      <Link
        to={`/`}
        className="p-4 text-[22px] font-semibold text-whatsapp-primaryGreen cursor-pointer"
      >
        <img className="w-[150px] ml-[-20px] mb-[-30px]" src={HikaflowLogo} />
        {/* Hikaflow */}
      </Link>
      <div className="p-4 flex items-center justify-between">
        <div className="text-[18px] font-semibold text-white">Projects</div>
        {role !== 'MEMBER' ? (
          <PlusIcon
            onClick={() => handleRegisterRepositoryModal(true)}
            className="text-[24px] hover:bg-whatsapp-inputField rounded-md cursor-pointer"
            strokeWidth={1.25}
          />
        ) : null}
      </div>
      <div className="flex-grow h-full overflow-y-auto scroll-bar p-2 flex flex-col gap-y-2">
        {repositories?.map((data, index) => (
          <>
            <div className="flex justify-between items-center">
              <div className="p-2 flex gap-x-2 items-end">
                <Building2 /> {data?.name}
              </div>
            </div>
            <div className="mx-2">
              {data?.organizationRepositories.map((repo, index) => (
                <RepositoryItem
                  active={repo.id === id}
                  onClick={() =>
                    handleRepositoryRoute(repo.id, repo.organizationId)
                  }
                  key={index}
                  description={repo.description}
                  repository={repo.name}
                />
              ))}
            </div>
          </>
        ))}
      </div>
      <div className="p-2">
        {user ? (
          <div
            ref={dropdownRef}
            className="relative rounded-md p-2 flex items-center gap-x-2 cursor-pointer hover:bg-whatsapp-inputField"
          >
            <div
              onClick={() => setShowDD(!showDD)}
              className="flex items-center gap-x-2 w-full"
            >
              <div className="w-[34px] h-[34px]">
                <AvatarSquare width={34} name={user.firstName} />
              </div>
              <div className="">
                <div className="text-[16px] font-semibold text-whatsapp-primaryGreen">
                  {`${user.firstName}`}
                </div>
                <div className="text-[10px]">{user.email}</div>
              </div>
            </div>

            {showDD && (
              <div className="absolute bottom-[100%] left-[100%] z-[11] w-full bg-whatsapp-secondaryGreen p-3 rounded-md">
                <ul className="flex flex-col gap-y-3">
                  {role !== 'MEMBER' ? (
                    <Link
                      to={'/collaborators'}
                      className="text-[14px] font-semibold flex justify-start items-center"
                    >
                      <Users />
                      <div className=" hover:text-whatsapp-primaryGreen w-full">
                        Collaborators
                      </div>
                    </Link>
                  ) : (
                    <></>
                  )}
                  <div
                    onClick={handleLogout}
                    className="text-[14px] font-semibold flex justify-start items-center"
                  >
                    <LogOut />
                    <div className=" hover:text-whatsapp-primaryGreen w-full">
                      Logout
                    </div>
                  </div>
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

Sidebar.propTypes = {};

export { Sidebar };
