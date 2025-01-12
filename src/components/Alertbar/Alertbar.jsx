import { PlusCircle } from 'lucide-react';
import React from 'react';

const OrganizationPrompt = ({ onCreateOrganization }) => {
  const styles = {
    container: {
      backgroundColor: '#111B21', // secondaryGreen
      color: '#fff',
      padding: '16px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderRadius: '8px',
      margin: '16px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    },
    message: {
      margin: 0,
      fontSize: '14px',
      fontWeight: '500',
    },
    button: {
      backgroundColor: '#00A884', // primaryGreen
      color: '#fff',
      border: 'none',
      borderRadius: '4px',
      padding: '8px 16px',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'background-color 0.3s',
    },
    buttonHover: {
      backgroundColor: '#008c6e', // darker shade of primaryGreen
    },
  };

  return (
    <div style={styles.container}>
      <p style={styles.message}>To get started, create your organization</p>
      <button
        style={styles.button}
        onClick={onCreateOrganization}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = styles.buttonHover.backgroundColor;
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = styles.button.backgroundColor;
        }}
      >
        <PlusCircle size={16} />
        Create Organization
      </button>
    </div>
  );
};

export default OrganizationPrompt;
