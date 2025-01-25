import { Copy } from 'lucide-react';
import React, { useState } from 'react';
import { useOrganizationStore } from '../../store/organization';

const Header = (props) => {
  let { organizationId, isAdmin } = useOrganizationStore();
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    console.log('organizationId:: ', organizationId);
    navigator.clipboard.writeText(
      `https://app.hikaflow.com/organization/invitation/${organizationId}`
    ); // Replace with the actual invitation link
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className="h-[56px] w-full flex justify-between items-center px-3">
      <div className="text-[22px] font-semibold text-white">Dashboard</div>

      {isAdmin ? (
        <div
          onClick={handleCopy}
          className="text-white flex items-center gap-x-2 cursor-pointer hover:underline"
        >
          {isCopied ? (
            <span className="transition-all duration-300 text-green-400">
              Copied!
            </span>
          ) : (
            <>
              Copy Invitation Link
              <Copy />
            </>
          )}
        </div>
      ) : null}
    </div>
  );
};

Header.propTypes = {};

export { Header };
