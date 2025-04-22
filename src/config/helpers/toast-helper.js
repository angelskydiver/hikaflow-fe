import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Common toast configuration with elegant styling
const toastConfig = {
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: 'dark',
  style: {
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    padding: '12px 16px',
    fontFamily: 'Poppins, sans-serif',
  },
  progressStyle: {
    background: 'linear-gradient(to right, #00A884, #19C6AC)',
  },
  bodyStyle: {
    fontWeight: '500',
    fontSize: '14px',
  },
};

export const Success = (message) => {
  return toast.success(message, {
    ...toastConfig,
    autoClose: 4000,
    icon: '🎉',
    style: {
      ...toastConfig.style,
      background: '#222E35',
      borderLeft: '4px solid #00A884',
    },
  });
};

export const Error = (message) => {
  return toast.error(message, {
    ...toastConfig,
    autoClose: 5000,
    icon: '❌',
    style: {
      ...toastConfig.style,
      background: '#222E35',
      borderLeft: '4px solid #EF4444',
    },
  });
};

export const Warning = (message) => {
  return toast.warn(message, {
    ...toastConfig,
    autoClose: 5000,
    icon: '⚠️',
    style: {
      ...toastConfig.style,
      background: '#222E35',
      borderLeft: '4px solid #F59E0B',
    },
  });
};

export const Info = (message) => {
  return toast.info(message, {
    ...toastConfig,
    autoClose: 4000,
    icon: 'ℹ️',
    style: {
      ...toastConfig.style,
      background: '#222E35',
      borderLeft: '4px solid #3B82F6',
    },
  });
};
