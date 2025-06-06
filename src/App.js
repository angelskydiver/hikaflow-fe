import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import './App.css';
import { CodeDetailsModal } from './components/Modals/CodeDetailsModal';
import { DuplicateCodeReference } from './components/Modals/DuplicateCodeReference';
import { PRReportModal } from './components/Modals/PrReportModal';
import { PrSummaryModal } from './components/Modals/PRSummaryModal';
import { RegisterOrganizationModal } from './components/Modals/RegisterOrganization';
import { RegisterRepositoryModal } from './components/Modals/RegisterRepositoryModal';
import { UpdateBaseRepository } from './components/Modals/UpdateBaseRepository';
import { router } from './routes/routes';
import { useModalStore } from './store/modal';

function App() {
  let {
    showUpdateBaseRepositoryModal,
    showRegisterRepositoryModal,
    showCreateOrganizationModal,
    showPrSummaryModal,
    showPrReportModal,
    showDuplicateCodeModal,
    showCodeDetailsModal,

    handleShowDuplicateCodeModal,
    handleRegisterRepositoryModal,
    handleUpdateBaseRepositoryModal,
    handleCreateOrganizationModal,
    handlePrSummaryModal,
    handlePrReportModal,
    handleCodeDetailsModal,
  } = useModalStore();

  return (
    <div className="">
      <RegisterRepositoryModal
        isOpen={showRegisterRepositoryModal}
        onRequestClose={() => handleRegisterRepositoryModal(false)}
      />

      <UpdateBaseRepository
        isOpen={showUpdateBaseRepositoryModal}
        onRequestClose={() => handleUpdateBaseRepositoryModal(false)}
      />

      <RegisterOrganizationModal
        isOpen={showCreateOrganizationModal}
        onRequestClose={() => handleCreateOrganizationModal(false)}
      />

      <PrSummaryModal
        isOpen={showPrSummaryModal}
        onRequestClose={() => handlePrSummaryModal(false)}
      />

      <PRReportModal
        isOpen={showPrReportModal}
        onRequestClose={() => handlePrReportModal(false)}
      />

      <DuplicateCodeReference
        isOpen={showDuplicateCodeModal}
        onRequestClose={() => handleShowDuplicateCodeModal(false)}
      />

      <CodeDetailsModal
        isOpen={showCodeDetailsModal}
        onRequestClose={() => handleCodeDetailsModal(false)}
      />

      <ToastContainer />
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
