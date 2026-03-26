import React from 'react';
import { useDeveloperMode } from '../contexts/DeveloperModeContext';
import {
  ExclamationTriangleIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface ValidationPanelProps {
  className?: string;
  closable?: boolean;
}

const ValidationPanel: React.FC<ValidationPanelProps> = ({
  className = '',
  closable = false
}) => {
  const { state, clearValidationErrors } = useDeveloperMode();
  const { validationErrors } = state;

  if (validationErrors.length === 0) {
    return (
      <div className={`bg-green-50 border border-green-200 rounded-md p-4 ${className}`}>
        <div className="flex items-center">
          <CheckCircleIcon className="h-5 w-5 text-green-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">Query is valid</h3>
            <div className="mt-2 text-sm text-green-700">
              No syntax errors or warnings detected.
            </div>
          </div>
          {closable && (
            <button
              onClick={clearValidationErrors}
              className="ml-auto text-green-400 hover:text-green-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const errors = validationErrors.filter(error => error.severity === 'error');
  const warnings = validationErrors.filter(error => error.severity === 'warning');

  const getErrorIcon = (severity: 'error' | 'warning') => {
    return severity === 'error' ? (
      <ExclamationCircleIcon className="h-5 w-5 text-red-400" />
    ) : (
      <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
    );
  };

  const getErrorColor = (severity: 'error' | 'warning') => {
    if (severity === 'error') {
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        title: 'text-red-800',
        text: 'text-red-700',
        icon: 'text-red-400'
      };
    }
    return {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      title: 'text-yellow-800',
      text: 'text-yellow-700',
      icon: 'text-yellow-400'
    };
  };

  const getErrorTitle = (severity: 'error' | 'warning', count: number) => {
    if (severity === 'error') {
      return count === 1 ? '1 Error' : `${count} Errors`;
    }
    return count === 1 ? '1 Warning' : `${count} Warnings`;
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Errors Section */}
      {errors.length > 0 && (
        <div className={`border rounded-md p-4 ${getErrorColor('error').bg} ${getErrorColor('error').border}`}>
          <div className="flex items-start">
            {getErrorIcon('error')}
            <div className="ml-3 flex-1">
              <h3 className={`text-sm font-medium ${getErrorColor('error').title}`}>
                {getErrorTitle('error', errors.length)}
              </h3>
              <div className="mt-2 space-y-2">
                {errors.map((error, index) => (
                  <div key={index} className={`text-sm ${getErrorColor('error').text}`}>
                    <div className="flex items-start">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-800 text-xs font-medium mr-2 flex-shrink-0">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="font-medium">{error.message}</div>
                        <div className="text-xs mt-1 opacity-75">
                          Line {error.line}, Column {error.column}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {closable && (
              <button
                onClick={clearValidationErrors}
                className={`ml-4 ${getErrorColor('error').icon} hover:${getErrorColor('error').text}`}
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Warnings Section */}
      {warnings.length > 0 && (
        <div className={`border rounded-md p-4 ${getErrorColor('warning').bg} ${getErrorColor('warning').border}`}>
          <div className="flex items-start">
            {getErrorIcon('warning')}
            <div className="ml-3 flex-1">
              <h3 className={`text-sm font-medium ${getErrorColor('warning').title}`}>
                {getErrorTitle('warning', warnings.length)}
              </h3>
              <div className="mt-2 space-y-2">
                {warnings.map((warning, index) => (
                  <div key={index} className={`text-sm ${getErrorColor('warning').text}`}>
                    <div className="flex items-start">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 flex-shrink-0">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="font-medium">{warning.message}</div>
                        <div className="text-xs mt-1 opacity-75">
                          Line {warning.line}, Column {warning.column}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {closable && (
              <button
                onClick={clearValidationErrors}
                className={`ml-4 ${getErrorColor('warning').icon} hover:${getErrorColor('warning').text}`}
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Suggestions Section */}
      {errors.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Suggestions</h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  {errors.some(e => e.message.includes('parentheses')) && (
                    <li>Check that all opening parentheses have matching closing parentheses</li>
                  )}
                  {errors.some(e => e.message.includes('quotes')) && (
                    <li>Ensure all string literals are properly quoted and closed</li>
                  )}
                  {errors.some(e => e.message.includes('keyword')) && (
                    <li>Make sure your query starts with a valid SQL keyword (SELECT, INSERT, UPDATE, DELETE, etc.)</li>
                  )}
                  {errors.length > 0 && (
                    <li>Consider using the query suggestions panel to help build your query</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidationPanel;