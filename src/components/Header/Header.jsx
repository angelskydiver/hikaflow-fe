import { ExternalLink } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { useOrganizationStore } from '../../store/organization';

const Header = (props) => {
  let { role } = useOrganizationStore();

  return (
    <div className="h-[56px] w-full flex justify-between items-center px-3">
      <div className="text-[22px] font-semibold text-white">Dashboard</div>

      {role && role !== 'MEMBER' ? (
        <Link
          to="/settings?tab=collaborators"
          className="text-white flex items-center gap-x-2 cursor-pointer hover:underline hover:text-whatsapp-primaryGreen"
        >
          Invite Your team Mate
          <ExternalLink />
        </Link>
      ) : null}
    </div>
  );
};

Header.propTypes = {};

export { Header };
