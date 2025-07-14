import { Shield, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CommentRequestType } from '../../config/constants/comment';
import { Comments } from '../Comments/Comments';

const Issues = () => {
  const { id } = useParams();
  const [activeFilter, setActiveFilter] = useState('code'); // 'code', 'security'

  return (
    <div className="space-y-6 pb-20">
      {/* Simple Filter Buttons */}
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setActiveFilter('code')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeFilter === 'code'
              ? 'bg-whatsapp-primaryGreen text-white'
              : 'bg-whatsapp-inputField text-whatsapp-disabledGray hover:text-white'
          }`}
        >
          Code Issues
        </button>
        <button
          onClick={() => setActiveFilter('security')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeFilter === 'security'
              ? 'bg-whatsapp-primaryGreen text-white'
              : 'bg-whatsapp-inputField text-whatsapp-disabledGray hover:text-white'
          }`}
        >
          Security Issues
        </button>
      </div>

      {/* Code Issues Section */}
      {activeFilter === 'code' && (
        <div className="mb-8">
          <Comments
            issueType={CommentRequestType.CODE_ISSUES}
            title="Code Issues"
            id={id}
            dropDown={true}
            noRecordFoundDescription="Amazing work! Your code is clean and follows best practices."
            noRecordFoundTitle="Code Excellence!"
            icon={Sparkles}
          />
        </div>
      )}

      {/* Security Issues Section */}
      {activeFilter === 'security' && (
        <div className="mb-8">
          <Comments
            issueType={CommentRequestType.SECURITY_ISSUES}
            title="Security Issues"
            id={id}
            dropDown={true}
            noRecordFoundDescription="Security check complete - your code is well-protected!"
            noRecordFoundTitle="Security Fortress!"
            icon={Shield}
          />
        </div>
      )}
    </div>
  );
};

export default Issues;
