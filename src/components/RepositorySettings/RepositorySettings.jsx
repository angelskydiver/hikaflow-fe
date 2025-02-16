import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRepositoryStore } from '../../store/repository';

function SettingsToggle({ setting, isLast }) {
  let { updateRepositorySettings } = useRepositoryStore();

  const [isActive, setIsActive] = useState(setting.active);

  const handleToggle = async () => {
    setIsActive(!isActive);
    // Here you would typically update the setting in your backend
    console.log(`${setting.key} toggled to ${!isActive}`);
    console.log('setting.id: ', setting.id);
    await updateRepositorySettings(setting.id);
  };

  const Icon = setting.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-whatsapp-secondaryGreen rounded-lg p-4 shadow-md"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          {/* <Icon className="w-5 h-5 mr-3 text-whatsapp-primaryGreen" /> */}
          <label
            htmlFor={setting.key}
            className="cursor-pointer text-base sm:text-lg font-medium text-white"
          >
            {setting.key}
          </label>
        </div>
        <button
          id={setting.key}
          onClick={handleToggle}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen focus:ring-offset-2 ${
            isActive ? 'bg-whatsapp-primaryGreen' : 'bg-whatsapp-disabledGray'
          }`}
        >
          <span className="sr-only">Enable {setting.key}</span>
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      <p className="text-sm text-whatsapp-disabledGray">
        {setting.description}
      </p>
    </motion.div>
  );
}

export default function SettingsPage() {
  const { getRepositorySettings, repositorySettings } = useRepositoryStore();

  const [activeCategory, setActiveCategory] = useState(null);

  let { id } = useParams();

  useEffect(() => {
    fetchSettings();
  }, [id]);

  async function fetchSettings() {
    let settings = await getRepositorySettings(id);
    setActiveCategory(settings[0].category);
  }

  return (
    <div className="flex w-[calc(100vw-366px)] h-[730px] bg-whatsapp-gray overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 bg-whatsapp-secondaryGreen p-4 overflow-y-auto flex-shrink-0">
        <h2 className="text-xl font-bold text-whatsapp-primaryGreen mb-4">
          Categories
        </h2>
        {repositorySettings.map((category) => (
          <button
            key={category.category}
            onClick={() => setActiveCategory(category.category)}
            className={`w-full text-left p-2 rounded-lg mb-2 flex items-center justify-between ${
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
    </div>
  );
}
