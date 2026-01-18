import React from 'react';
import { QueryLanguage } from '../types';
import { defaultLanguages } from '../contexts/DeveloperModeContext';

interface LanguagePickerProps {
  selectedLanguage: QueryLanguage;
  onLanguageChange: (language: QueryLanguage) => void;
  disabled?: boolean;
  variant?: 'tabs' | 'dropdown' | 'buttons';
}

const LanguagePicker: React.FC<LanguagePickerProps> = ({
  selectedLanguage,
  onLanguageChange,
  disabled = false,
  variant = 'tabs'
}) => {
  const languages = defaultLanguages;

  const handleLanguageChange = (language: QueryLanguage) => {
    onLanguageChange(language);
  };

  if (variant === 'dropdown') {
    return (
      <div className="flex items-center space-x-2">
        <label htmlFor="language-select" className="text-sm font-medium text-gray-700">
          Query Language:
        </label>
        <select
          id="language-select"
          value={selectedLanguage.id}
          onChange={(e) => {
            const language = languages.find(lang => lang.id === e.target.value);
            if (language) {
              handleLanguageChange(language);
            }
          }}
          disabled={disabled}
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          {languages.map((language) => (
            <option key={language.id} value={language.id}>
              {language.icon} {language.name}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (variant === 'buttons') {
    return (
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Query Language:</label>
        <div className="flex flex-wrap gap-2">
          {languages.map((language) => (
            <button
              key={language.id}
              onClick={() => handleLanguageChange(language)}
              disabled={disabled}
              className={`
                inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors
                ${selectedLanguage.id === language.id
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <span className="mr-2">{language.icon}</span>
              {language.name}
            </button>
          ))}
        </div>
        {selectedLanguage.description && (
          <p className="text-xs text-gray-500 mt-1">
            {selectedLanguage.description}
          </p>
        )}
      </div>
    );
  }

  // Default: tabs variant
  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8" aria-label="Tabs">
        {languages.map((language) => (
          <button
            key={language.id}
            onClick={() => handleLanguageChange(language)}
            disabled={disabled}
            className={`
              group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors
              ${selectedLanguage.id === language.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }
            `}
            aria-current={selectedLanguage.id === language.id ? 'page' : undefined}
            aria-label={`Switch to ${language.name} query language`}
            title={`Switch to ${language.name}: ${language.description}`}
          >
            <span className="mr-2 text-lg">{language.icon}</span>
            {language.name}
            {language.dialect && (
              <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                {language.dialect}
              </span>
            )}
          </button>
        ))}
      </nav>
      {selectedLanguage.description && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mt-2">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                {selectedLanguage.description}
              </p>
              <div className="mt-2 text-xs text-blue-600">
                <strong>Features:</strong> 
                {selectedLanguage.mode === 'sql' && ' SQL syntax highlighting, auto-completion, validation'}
                {selectedLanguage.mode === 'graphql' && ' GraphQL query building, schema validation'}
                {selectedLanguage.mode === 'mongodb' && ' MongoDB document queries, JSON validation'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguagePicker;