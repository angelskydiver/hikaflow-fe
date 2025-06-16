import { format } from 'date-fns';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import React from 'react';
import ReactModal from 'react-modal';

const modalStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)',
    background: '#222E35',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '20px',
    width: '60vw',
    maxHeight: '90vh',
    overflowY: 'auto',
    fontFamily: 'Poppins, sans-serif',
    zIndex: 9999,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.4)',
    zIndex: 9998,
  },
};

const InvoiceModal = ({ isOpen, onRequestClose, invoice }) => {
  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      style={modalStyles}
      contentLabel="Invoice Modal"
      ariaHideApp={false}
    >
      {invoice && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="flex justify-between items-start sticky top-0 bg-[#222E35] z-10 pb-4 border-b border-gray-700">
            <div>
              <h2 className="text-2xl font-bold text-whatsapp-primaryGreen">
                Invoice #{invoice.invoiceNumber}
              </h2>
              <p className="text-gray-400 mt-1">{invoice.description}</p>
            </div>
            <button
              onClick={onRequestClose}
              className="p-2 hover:bg-whatsapp-gray/20 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Summary Section */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-whatsapp-gray/20 p-4 rounded-lg">
              <p className="text-sm text-gray-400">Total Amount</p>
              <p className="text-white font-medium">
                {console.log('invoice.total: ', invoice)}$
                {invoice.total?.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-whatsapp-gray/20 p-4 rounded-lg">
              <p className="text-sm text-gray-400">Status</p>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  invoice.status === 'PAID'
                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                    : invoice.status === 'PENDING'
                    ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                } border`}
              >
                {invoice.status}
              </span>
            </div>
          </div>

          {/* Invoice Items */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-whatsapp-primaryGreen">
              Items
            </h3>
            <div className="max-h-[300px] overflow-y-auto pr-2 space-y-4">
              {invoice.invoiceItems?.map((item) => (
                <div
                  key={item.id}
                  className="bg-whatsapp-gray/20 p-4 rounded-lg"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white font-medium">
                        {item.description}
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        {item.quantity} {item.type.toLowerCase()}(s) × $
                        {item.unitPrice.toFixed(2)}
                      </p>
                    </div>
                    <p className="text-white font-medium">
                      ${item.amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-whatsapp-gray/20 p-4 rounded-lg">
              <p className="text-sm text-gray-400">Due Date</p>
              <p className="text-white font-medium">
                {format(new Date(invoice.dueDate), 'MMM d, yyyy')}
              </p>
            </div>
            {invoice.paidDate && (
              <div className="bg-whatsapp-gray/20 p-4 rounded-lg">
                <p className="text-sm text-gray-400">Paid Date</p>
                <p className="text-white font-medium">
                  {format(new Date(invoice.paidDate), 'MMM d, yyyy')}
                </p>
              </div>
            )}
          </div>

          {/* Close Button */}
          <div className="flex justify-end sticky bottom-0 bg-[#222E35] pt-4 border-t border-gray-700">
            <button
              onClick={onRequestClose}
              className="px-4 py-2 bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen rounded-lg hover:bg-whatsapp-primaryGreen/20 transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      )}
    </ReactModal>
  );
};

InvoiceModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
  invoice: PropTypes.object,
};

export { InvoiceModal };
