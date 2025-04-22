import PropTypes from 'prop-types';
import React from 'react';
import ReactModal from 'react-modal';
import { useModalStore } from '../../store/modal';

const modalStyles = {
  content: {
    top: '50%',
    left: '100%',
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)',
    background: '#222E35', // Dark background for modal
    color: '#ffffff', // White text color
    border: 'none',
    borderRadius: '10px',
    padding: '20px',
    width: '60vw',
    height: '100vh',
    overflowY: 'auto',
    fontFamily: 'Poppins, sans-serif',
    zIndex: 9999, // Ensure modal appears above everything
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.4)',
    zIndex: 9998, // High z-index for overlay
  },
};

const PRReportModal = ({ isOpen, onRequestClose }) => {
  let { prReport } = useModalStore();
  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      style={modalStyles}
      contentLabel="PR Report Modal"
      ariaHideApp={false}
    >
      <>
        {prReport ? (
          <div>
            <h2
              style={{ color: '#00A884', fontSize: '20px', fontWeight: 'bold' }}
            >
              PR Report
            </h2>

            <div style={{ marginTop: '15px' }}>
              <h3
                style={{
                  color: '#00A884',
                  fontSize: '18px',
                  fontWeight: 'bold',
                }}
              >
                Summary
              </h3>
              <ul>
                <li>Added Files: {prReport.summary.added}</li>
                <li>Modified Files: {prReport.summary.modified}</li>
              </ul>

              <h3
                style={{
                  color: '#00A884',
                  fontSize: '18px',
                  fontWeight: 'bold',
                }}
              >
                Code Churn
              </h3>
              {prReport.summary.codeChurn.codeChurn.files.map((file, index) => (
                <div key={index} style={{ marginBottom: '10px' }}>
                  <strong>{file.fileName}</strong>
                  <p>{file.description}</p>
                  <p>Modification Count: {file.modificationCount}</p>
                </div>
              ))}

              <h3
                style={{
                  color: '#00A884',
                  fontSize: '18px',
                  fontWeight: 'bold',
                }}
              >
                Complexity
              </h3>
              {prReport.summary.complexityAndDuplication.complexity.files.map(
                (file, index) => (
                  <div key={index} style={{ marginBottom: '10px' }}>
                    <strong>{file.fileName}</strong>
                    <p>{file.description}</p>
                    <p>Function: {file.functionName}</p>
                  </div>
                )
              )}
              <p>
                Complexity Percentage:{' '}
                {/* {prReport?.summary?.complexityAndDuplication?.complexity
                  ?.percentage || 0} */}{' '}
                0 %
              </p>

              <h3
                style={{
                  color: '#00A884',
                  fontSize: '18px',
                  fontWeight: 'bold',
                }}
              >
                Duplication
              </h3>
              <p>
                Duplication Percentage:{' '}
                {/* {prReport?.summary?.complexityAndDuplication?.duplication
                  ?.percentage || 0} */}{' '}
                0 %
              </p>

              <h3
                style={{
                  color: '#00A884',
                  fontSize: '18px',
                  fontWeight: 'bold',
                }}
              >
                Contributors
              </h3>
              {prReport.summary.contributorsAndCodeOwnership.contributors.list.map(
                (contributor, index) => (
                  <div key={index} style={{ marginBottom: '10px' }}>
                    <p>Contributor: {contributor.contributor}</p>
                    <p>Commits: {contributor.commitCount}</p>
                  </div>
                )
              )}

              <h3
                style={{
                  color: '#00A884',
                  fontSize: '18px',
                  fontWeight: 'bold',
                }}
              >
                Code Ownership
              </h3>
              {prReport.summary.contributorsAndCodeOwnership.codeOwnership.files.map(
                (file, index) => (
                  <div key={index} style={{ marginBottom: '10px' }}>
                    <strong>{file.fileName}</strong>
                    {file.contributors.map((contributor, cIndex) => (
                      <div key={cIndex} style={{ marginLeft: '10px' }}>
                        <p>Contributor: {contributor.contributor}</p>
                        <p>Commits: {contributor.commitCount}</p>
                        <ul>
                          {contributor.commitUrls.map((url, uIndex) => (
                            <li key={uIndex}>
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: '#00A884' }}
                              >
                                {url}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>

            <button
              onClick={onRequestClose}
              style={{
                marginTop: '20px',
                background: '#00A884',
                color: '#ffffff',
                padding: '10px 15px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 'bold',
                alignSelf: 'flex-end',
              }}
            >
              Close
            </button>
          </div>
        ) : null}
      </>
    </ReactModal>
  );
};

PRReportModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { PRReportModal };
