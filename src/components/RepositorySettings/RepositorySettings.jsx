import { motion } from 'framer-motion';
import { Cog, Edit, Loader, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';
import AddCustomFlagsModal from '../Modals/AddCustomFlagsModal';

function SettingsToggle({ setting, isLast }) {
  const { updateRepositorySettings } = useRepositoryStore();
  const [isActive, setIsActive] = useState(setting.active);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(setting.customPrompt || '');

  const handleToggle = async () => {
    setIsUpdating(true);
    setIsActive(!isActive);
    try {
      await updateRepositorySettings(setting.id);
    } catch (error) {
      console.error('Failed to update setting:', error);
      // Revert the UI state on error
      setIsActive(isActive);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveCustomPrompt = async () => {
    try {
      await updateRepositorySettings(setting.id, { customPrompt });
      setIsEditingPrompt(false);
    } catch (error) {
      console.error('Failed to update custom prompt:', error);
    }
  };

  const Icon = setting.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-whatsapp-secondaryGreen rounded-lg p-4 shadow-md border border-gray-800 hover:border-whatsapp-primaryGreen/30 transition-colors duration-200"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          {/* {Icon && <Icon className="w-5 h-5 mr-3 text-whatsapp-primaryGreen" />} */}
          <label
            htmlFor={setting.key}
            className="cursor-pointer text-base sm:text-lg font-medium text-white"
          >
            {setting.key}
          </label>
        </div>
        <div className="flex items-center space-x-2">
          {/* Edit Icon */}
          <button
            onClick={() => setIsEditingPrompt(true)}
            className="p-1 text-gray-400 hover:text-whatsapp-primaryGreen transition-colors"
            title="Edit custom prompt"
          >
            <Edit className="w-4 h-4" />
          </button>

          {/* Toggle Switch */}
          <div className="relative">
            {isUpdating && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader className="w-4 h-4 text-whatsapp-primaryGreen animate-spin" />
              </div>
            )}
            <button
              id={setting.key}
              onClick={handleToggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:ring-offset-2 ${
                isActive
                  ? 'bg-whatsapp-primaryGreen'
                  : 'bg-whatsapp-disabledGray'
              } ${isUpdating ? 'opacity-50' : ''}`}
              disabled={isUpdating}
            >
              <span className="sr-only">Enable {setting.key}</span>
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
      <p className="text-sm text-whatsapp-disabledGray mb-3">
        {setting.description}
      </p>

      {/* Custom Prompt Section */}
      <div className="border-t border-gray-700 pt-3">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-300">
            Custom Prompt
          </label>
        </div>

        {isEditingPrompt ? (
          <div className="space-y-2">
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Enter custom prompt (optional)..."
              className="w-full h-20 px-3 py-2 bg-whatsapp-gray border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-whatsapp-primaryGreen resize-none text-sm"
            />
            <div className="flex space-x-2">
              <button
                onClick={handleSaveCustomPrompt}
                className="px-3 py-1 bg-whatsapp-primaryGreen text-white rounded text-sm hover:bg-whatsapp-primaryGreen/80 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setCustomPrompt(setting.customPrompt || '');
                  setIsEditingPrompt(false);
                }}
                className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs text-gray-400 bg-whatsapp-gray rounded p-2 min-h-[2.5rem]">
            {setting.customPrompt || 'No custom prompt set'}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function SettingsPage() {
  const { getRepositorySettings, repositorySettings, loading } =
    useRepositoryStore();
  const [activeCategory, setActiveCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  let { id } = useParams();

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const settings = await getRepositorySettings(id);
        if (settings && settings.length > 0) {
          setActiveCategory(settings[0].category);
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        // Add a small delay for smooth transition
        setTimeout(() => setIsLoading(false), 300);
      }
    };

    fetchSettings();
  }, [id, getRepositorySettings]);

  // Get unique categories for the modal
  const categories = repositorySettings.map((category) => category.category);

  // Skeleton loaders
  const SidebarSkeleton = () => (
    <div className="w-64 bg-whatsapp-secondaryGreen p-4 overflow-y-auto flex-shrink-0">
      <div className="h-8 bg-whatsapp-gray/40 rounded w-40 mb-4 animate-pulse"></div>
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-10 bg-whatsapp-gray/30 rounded animate-pulse"
          ></div>
        ))}
      </div>
    </div>
  );

  const ContentSkeleton = () => (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="h-10 bg-whatsapp-secondaryGreen/40 rounded w-48 mb-8 animate-pulse"></div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-whatsapp-secondaryGreen rounded-lg p-4 shadow-md animate-pulse"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="h-5 bg-whatsapp-gray/40 rounded w-32"></div>
              <div className="h-6 w-11 bg-whatsapp-gray/40 rounded-full"></div>
            </div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-full mt-2"></div>
            <div className="h-4 bg-whatsapp-gray/30 rounded w-3/4 mt-2"></div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex w-[calc(100vw-366px)] h-[730px] bg-whatsapp-gray overflow-hidden">
      {isLoading ? (
        <>
          <SidebarSkeleton />
          <ContentSkeleton />
        </>
      ) : (
        <>
          {/* Sidebar */}
          <div className="w-64 bg-whatsapp-secondaryGreen p-4 overflow-y-auto flex-shrink-0 border-r border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-whatsapp-primaryGreen flex items-center">
                <Cog className="w-5 h-5 mr-2" />
                Categories
              </h2>
              <button
                onClick={() => setIsModalOpen(true)}
                className="p-1.5 bg-whatsapp-primaryGreen/20 hover:bg-whatsapp-primaryGreen/30 rounded-full text-whatsapp-primaryGreen transition-colors"
                title="Add Custom Flags"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            {repositorySettings.map((category) => (
              <button
                key={category.category}
                onClick={() => setActiveCategory(category.category)}
                className={`w-full text-left p-2.5 rounded-lg mb-2 flex items-center justify-between transition-colors duration-200 ${
                  activeCategory === category.category
                    ? 'bg-whatsapp-primaryGreen text-white'
                    : 'text-whatsapp-disabledGray hover:bg-whatsapp-gray'
                }`}
              >
                {category.category}
              </button>
            ))}
          </div>

          {/* Main content - Scrollable */}
          <div className="flex-1 overflow-y-auto pb-10 scroll-bar">
            <div className="p-4 sm:p-6 md:p-8">
              <h1 className="text-h1 font-bold text-white mb-8">
                Settings - {activeCategory}
              </h1>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {repositorySettings
                  .find((category) => category.category === activeCategory)
                  ?.settings.map((setting, index) => (
                    <SettingsToggle
                      key={setting.key}
                      setting={setting}
                      isLast={index === repositorySettings.length - 1}
                    />
                  ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add Custom Flags Modal */}
      <AddCustomFlagsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        categories={categories}
      />

      {/* Loading overlay for settings operations */}
      {loading && !isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-whatsapp-gray p-6 rounded-lg shadow-xl flex items-center space-x-4">
            <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin" />
            <p className="text-white font-medium">Updating settings...</p>
          </div>
        </div>
      )}
    </div>
  );
}
