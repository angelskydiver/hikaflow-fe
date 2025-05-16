import { motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Save,
  Trash,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Error, Success } from '../../config/helpers/toast-helper';
import { useRepositoryStore } from '../../store/repository';

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
];

const CHAR_LIMITS = {
  description: 60,
  prompt: 400,
};

export default function AddCustomFlagsModal({ isOpen, onClose, categories }) {
  const { id } = useParams();
  const { createRepositorySettings } = useRepositoryStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  const categoryInputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Initial empty flag
  const emptyFlag = {
    key: '',
    prompt: '',
    description: '',
    priority: 'medium',
    category: categories.length > 0 ? categories[0] : '',
  };

  const [flags, setFlags] = useState([{ ...emptyFlag }]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (categories.length > 0 && flags.length === 1 && !flags[0].category) {
      setFlags([{ ...flags[0], category: categories[0] }]);
    }
  }, [categories]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCategoryDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleChange = (index, field, value) => {
    // Apply character limits for specific fields
    if (field === 'description' && value.length > CHAR_LIMITS.description) {
      value = value.slice(0, CHAR_LIMITS.description);
    } else if (field === 'prompt' && value.length > CHAR_LIMITS.prompt) {
      value = value.slice(0, CHAR_LIMITS.prompt);
    }

    const updatedFlags = [...flags];
    updatedFlags[index] = { ...updatedFlags[index], [field]: value };
    setFlags(updatedFlags);

    // Clear error for this field if it exists
    if (errors[`${index}-${field}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${index}-${field}`];
      setErrors(newErrors);
    }
  };

  const handleCategoryChange = (index, value) => {
    setCategoryFilter(value);
    handleChange(index, 'category', value);
  };

  const selectCategory = (index, category) => {
    handleChange(index, 'category', category);
    setCategoryFilter('');
    setShowCategoryDropdown(false);
  };

  const getFilteredCategories = () => {
    if (!categoryFilter) return categories;
    return categories.filter((cat) =>
      cat.toLowerCase().includes(categoryFilter.toLowerCase())
    );
  };

  const addFlag = () => {
    setFlags([...flags, { ...emptyFlag, category: flags[0].category }]);
  };

  const removeFlag = (index) => {
    if (flags.length === 1) {
      setFlags([{ ...emptyFlag }]);
    } else {
      const updatedFlags = flags.filter((_, i) => i !== index);
      setFlags(updatedFlags);
    }
  };

  const validateFlags = () => {
    const newErrors = {};
    let isValid = true;

    flags.forEach((flag, index) => {
      if (!flag.key.trim()) {
        newErrors[`${index}-key`] = 'Key is required';
        isValid = false;
      }

      if (!flag.prompt.trim()) {
        newErrors[`${index}-prompt`] = 'Prompt is required';
        isValid = false;
      } else if (flag.prompt.trim().length < 10) {
        newErrors[`${index}-prompt`] =
          'Prompt should be at least 10 characters';
        isValid = false;
      }

      if (!flag.description.trim()) {
        newErrors[`${index}-description`] = 'Description is required';
        isValid = false;
      }

      if (!flag.category) {
        newErrors[`${index}-category`] = 'Category is required';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateFlags()) return;

    setIsSubmitting(true);
    try {
      // Set active to true for each flag
      const flagsWithActive = flags.map((flag) => ({ ...flag, active: true }));
      await createRepositorySettings(id, flagsWithActive);
      Success('Custom flags added successfully');
      onClose();
      // Reset form
      setFlags([{ ...emptyFlag }]);
    } catch (error) {
      console.error('Failed to add custom flags:', error);
      Error('Failed to add custom flags');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="bg-whatsapp-secondaryGreen rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-800"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">Add Custom Flags</h2>
          <button
            onClick={onClose}
            className="text-whatsapp-disabledGray hover:text-white transition-colors p-1 rounded-full hover:bg-whatsapp-gray"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 max-h-[calc(90vh-120px)]">
          {flags.map((flag, index) => (
            <div
              key={index}
              className="mb-6 p-4 bg-whatsapp-gray rounded-lg border border-gray-800 relative"
            >
              {flags.length > 1 && (
                <button
                  onClick={() => removeFlag(index)}
                  className="absolute top-2 right-2 text-whatsapp-disabledGray hover:text-red-500 transition-colors"
                >
                  <Trash className="w-5 h-5" />
                </button>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-whatsapp-disabledGray">
                    Key*
                  </label>
                  <input
                    type="text"
                    value={flag.key}
                    onChange={(e) => handleChange(index, 'key', e.target.value)}
                    className={`w-full p-2 bg-whatsapp-secondaryGreen border ${
                      errors[`${index}-key`]
                        ? 'border-red-500'
                        : 'border-gray-700'
                    } rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen`}
                    placeholder="E.g., Magic Numbers"
                  />
                  {errors[`${index}-key`] && (
                    <p className="text-red-500 text-xs flex items-center mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors[`${index}-key`]}
                    </p>
                  )}
                </div>

                <div className="space-y-2 relative" ref={dropdownRef}>
                  <label className="block text-sm font-medium text-whatsapp-disabledGray">
                    Category*
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      ref={categoryInputRef}
                      value={flag.category}
                      onChange={(e) =>
                        handleCategoryChange(index, e.target.value)
                      }
                      onFocus={() => setShowCategoryDropdown(true)}
                      className={`w-full p-2 bg-whatsapp-secondaryGreen border ${
                        errors[`${index}-category`]
                          ? 'border-red-500'
                          : 'border-gray-700'
                      } rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen pr-10`}
                      placeholder="Select or type new category"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCategoryDropdown(!showCategoryDropdown)
                      }
                      className="absolute inset-y-0 right-0 flex items-center px-2 text-whatsapp-disabledGray"
                    >
                      {showCategoryDropdown ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {showCategoryDropdown && (
                    <div className="absolute z-10 mt-1 w-full bg-whatsapp-secondaryGreen rounded-md shadow-lg max-h-60 overflow-auto border border-gray-700">
                      {getFilteredCategories().length > 0 ? (
                        getFilteredCategories().map((category, catIndex) => (
                          <div
                            key={catIndex}
                            onClick={() => selectCategory(index, category)}
                            className="px-3 py-2 cursor-pointer hover:bg-whatsapp-gray text-white transition-colors"
                          >
                            {category}
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-whatsapp-disabledGray">
                          {categoryFilter
                            ? `Create new category: "${categoryFilter}"`
                            : 'No categories found'}
                        </div>
                      )}
                    </div>
                  )}

                  {errors[`${index}-category`] && (
                    <p className="text-red-500 text-xs flex items-center mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors[`${index}-category`]}
                    </p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-whatsapp-disabledGray">
                      Description* (Short)
                    </label>
                    <span className="text-xs text-whatsapp-disabledGray">
                      {flag.description.length}/{CHAR_LIMITS.description}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={flag.description}
                    onChange={(e) =>
                      handleChange(index, 'description', e.target.value)
                    }
                    className={`w-full p-2 bg-whatsapp-secondaryGreen border ${
                      errors[`${index}-description`]
                        ? 'border-red-500'
                        : 'border-gray-700'
                    } rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen`}
                    placeholder="Brief summary, e.g.: Long method detection"
                    maxLength={CHAR_LIMITS.description}
                  />
                  {errors[`${index}-description`] && (
                    <p className="text-red-500 text-xs flex items-center mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors[`${index}-description`]}
                    </p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-whatsapp-disabledGray">
                      Prompt* (Detection Rules)
                    </label>
                    <span className="text-xs text-whatsapp-disabledGray">
                      {flag.prompt.length}/{CHAR_LIMITS.prompt}
                    </span>
                  </div>
                  <textarea
                    value={flag.prompt}
                    onChange={(e) =>
                      handleChange(index, 'prompt', e.target.value)
                    }
                    className={`w-full p-2 bg-whatsapp-secondaryGreen border ${
                      errors[`${index}-prompt`]
                        ? 'border-red-500'
                        : 'border-gray-700'
                    } rounded-md text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen min-h-[120px]`}
                    placeholder="Detail the detection criteria, e.g.: Flag methods exceeding 50 lines of code. Exclude test files, generated code, and configuration classes. Consider complexity when judging borderline cases."
                  />
                  {errors[`${index}-prompt`] && (
                    <p className="text-red-500 text-xs flex items-center mt-1">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {errors[`${index}-prompt`]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={addFlag}
            className="flex items-center justify-center w-full p-3 mb-4 rounded-md border border-dashed border-whatsapp-primaryGreen/50 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/10 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Another Flag
          </button>
        </div>

        <div className="flex justify-end gap-3 p-4 border-t border-gray-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-whatsapp-gray text-white hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`px-4 py-2 rounded-md bg-whatsapp-primaryGreen text-white flex items-center ${
              isSubmitting
                ? 'opacity-70 cursor-not-allowed'
                : 'hover:bg-green-600'
            } transition-colors`}
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Flags
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
