import React, { useState } from 'react';
import AsyncSelect from 'react-select/async';

const Select = ({
  handleAttendees,
  loadOptions,
  defaultOptions = [],
  disabled = false,
  placeholder = 'Select...',
  value = null,
}) => {
  const [state, setState] = useState();
  return (
    <div>
      {/* need to work here. */}
      <AsyncSelect
        isDisabled={disabled}
        menuPosition="fixed" // Ensure the menu is positioned absolutely in the viewport
        menuPlacement="bottom" // Adjust if you need the menu to open above the control
        minMenuHeight={300}
        theme={(theme) => ({
          ...theme,
          borderWidth: '0px',
          marginTop: '10px',
          colors: {
            text: 'orangered',
            primary25: 'hotpink',
            primary: 'white',
          },
        })}
        styles={{
          control: (baseStyles, state) => ({
            ...baseStyles,
            padding: '4px',
            borderRadius: '5px',
            borderWidth: '0px',
            borderColor: '#1A242A',
            backgroundColor: '#1A242A',
            border: '1px solid #1A242A',
            boxShadow: 0,
            color: '#ffffff',
            marginBottom: '1px',
            ':active': {
              border: '1px solid #1A242A',
            },
            ':hover': {
              border: '1px solid #1A242A',
            },
          }),
          option: () => ({
            cursor: 'pointer',
            backgroundColor: '#1A242A',
            fontSize: '13px',
            padding: '3px 6px',
            color: '#ffffff',
            ':hover': {
              backgroundColor: '#00A884',
            },
            ':active': {
              backgroundColor: '#00A884',
            },
          }),
          menu: (baseStyles) => ({
            ...baseStyles,
            marginTop: '0px',
            background: '#1A242A',
          }),
          menuPortal: (base) => ({
            ...base,
            zIndex: 9999, // Ensure the menu appears above other content
          }),
        }}
        placeholder={placeholder}
        cacheOptions
        loadOptions={loadOptions}
        defaultOptions={defaultOptions}
        value={value}
        className="text-white text-[16px] font-normal"
        onChange={(choice) => handleAttendees(choice)}
        menuPortalTarget={document.body} // Ensure the menu is appended to the body
      />
    </div>
  );
};

Select.propTypes = {};

export { Select };
