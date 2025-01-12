import { FileX } from 'lucide-react';
import React from 'react';

export const NoRecordFound = ({ title }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] rounded-lg p-8">
      <FileX size={64} className="text-whatsapp-disabledGray mb-6" />
      <h2 className="text-[22px] font-semibold mb-4 text-white">{title}</h2>
      <p className="text-whatsapp-disabledGray text-center mb-8 max-w-md">
        We couldn't find any records.
      </p>
    </div>
  );
};
