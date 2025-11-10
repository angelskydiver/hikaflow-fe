import { AlertCircle, Terminal, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGitContributorNames } from '../../service/account';
import { useOrganizationStore } from '../../store/organization';
import { useUserStore } from '../../store/user';

const GitContributorNameAlert = () => {
  const navigate = useNavigate();
  const { account } = useUserStore();
  const { role } = useOrganizationStore();
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(true);

  const canDismiss = role === 'ADMIN' || role === 'MANAGER';

  const checkGitContributorNames = useCallback(async () => {
    const accountId = account?.id || localStorage.getItem('accountId');
    if (!accountId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await getGitContributorNames(accountId);
      const gitNames = response?.data ?? [];

      if (!gitNames || gitNames.length === 0) {
        setShowAlert(true);
      } else {
        setShowAlert(false);
      }
    } catch (err) {
      console.error('Error checking Git contributor names:', err);
      // Fall back to showing the alert so users are prompted to complete setup
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  }, [account?.id]);

  useEffect(() => {
    checkGitContributorNames();
  }, [checkGitContributorNames]);

  useEffect(() => {
    const handleGitNameUpdate = () => {
      checkGitContributorNames();
    };

    window.addEventListener('gitContributorNamesUpdated', handleGitNameUpdate);
    return () => {
      window.removeEventListener('gitContributorNamesUpdated', handleGitNameUpdate);
    };
  }, [checkGitContributorNames]);

  if (loading || !showAlert) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-whatsapp-primaryGreen/20 via-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 border-b border-whatsapp-primaryGreen/30 px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-4 flex-1">
          <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
            <Terminal className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="h-4 w-4 text-whatsapp-primaryGreen" />
              <p className="text-sm font-semibold text-white">
                Complete Your Profile
              </p>
            </div>
            <p className="text-xs text-gray-300">
              Add your Git contributor name to receive personal contribution reports and track your commits.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/profile')}
            className="px-4 py-2 bg-gradient-to-r from-whatsapp-primaryGreen to-whatsapp-primaryGreen/80 text-white rounded-lg hover:from-whatsapp-primaryGreen/90 hover:to-whatsapp-primaryGreen/70 transition-all duration-200 font-semibold text-sm shadow-lg hover:shadow-xl"
          >
            Go to Profile
          </button>
          {canDismiss && (
            <button
              onClick={() => setShowAlert(false)}
              className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-whatsapp-gray/50"
              title="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GitContributorNameAlert;

