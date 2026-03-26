import React, { useState, useRef, useCallback, useMemo } from 'react';
import { useDeveloperMode } from '../contexts/DeveloperModeContext';
import LanguagePicker from './LanguagePicker';
import QueryHelp from './QueryHelp';
import {
  PlayIcon,
  DocumentTextIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  Cog6ToothIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  QuestionMarkCircleIcon
} from '@heroicons/react/24/outline';

interface DeveloperQueryEditorProps {
  onExecuteQuery: (query: string) => void;
  queryResults: any[] | null;
  isExecuting: boolean;
  generatedResponse?: any;
}

const DeveloperQueryEditor: React.FC<DeveloperQueryEditorProps> = ({
  onExecuteQuery,
  queryResults,
  isExecuting,
  generatedResponse
}) => {
  const { state, setQueryText, validateQuery, setSplitPanelPosition, setActiveTab } = useDeveloperMode();
  const [showSettings, setShowSettings] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newQuery = e.target.value;
    setQueryText(newQuery);
    setCursorPosition(e.target.selectionStart);
  };

  const handleCursorPositionChange = () => {
    if (textareaRef.current) {
      setCursorPosition(textareaRef.current.selectionStart);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          handleExecute();
          break;
        case 's':
          e.preventDefault();
          // TODO: Save query functionality
          break;
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const newLeftWidth = e.clientX - containerRect.left;
    const newPosition = (newLeftWidth / containerWidth) * 100;

    // Clamp between 20% and 80%
    const clampedPosition = Math.min(80, Math.max(20, newPosition));
    setSplitPanelPosition(clampedPosition);
  };

  const [isDragging, setIsDragging] = useState(false);

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleExecute = () => {
    if (state.queryText.trim()) {
      onExecuteQuery(state.queryText);
    }
  };

  const getLanguageMode = () => {
    switch (state.selectedLanguage.mode) {
      case 'sql':
        return 'sql';
      case 'graphql':
        return 'graphql';
      case 'mongodb':
        return 'javascript';
      default:
        return 'sql';
    }
  };

  // Handle mouse movement for panel resizing
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const containerWidth = containerRect.width;
      const newLeftWidth = e.clientX - containerRect.left;
      const newPosition = (newLeftWidth / containerWidth) * 100;

      // Clamp between 20% and 80%
      const clampedPosition = Math.min(80, Math.max(20, newPosition));
      setSplitPanelPosition(clampedPosition);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, setSplitPanelPosition]);

  return (
    <div className="h-full flex flex-col">
      {/* Header with Language Picker and Settings */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <LanguagePicker
            selectedLanguage={state.selectedLanguage}
            onLanguageChange={(language) => {
              setActiveTab('results');
            }}
            variant="tabs"
          />
          
          <div className="flex items-center space-x-2">
            {/* Validation Status */}
            {state.validationErrors.length > 0 && (
              <div className="flex items-center text-sm text-red-600">
                <ExclamationCircleIcon className="h-4 w-4 mr-1" />
                {state.validationErrors.filter(e => e.severity === 'error').length} errors
              </div>
            )}
            
            {/* Settings Button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
              title="Developer Settings"
            >
              <Cog6ToothIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mt-2">
            <h4 className="text-sm font-medium text-blue-900 mb-3">Developer Settings</h4>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={state.isAutoValidating}
                  onChange={(e) => {
                    // Auto-validation toggle would be handled in context
                  }}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Auto-validate query</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={state.showSuggestions}
                  onChange={(e) => {
                    // Suggestions toggle would be handled in context
                  }}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Show suggestions</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Split Panel Container */}
      <div ref={containerRef} className="flex-1 flex overflow-hidden">
        {/* Left Panel - Query Editor */}
        <div 
          className="flex flex-col bg-white border-r border-gray-200"
          style={{ width: `${state.splitPanelPosition}%` }}
        >
          {/* Editor Header */}
          <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">Query Editor</h3>
              <button
                onClick={() => {/* TODO: Open help modal */}}
                className="text-gray-400 hover:text-gray-600"
                title="Query Help & Documentation"
              >
                <QuestionMarkCircleIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">
                {state.selectedLanguage.name.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={state.queryText}
              onChange={handleTextareaChange}
              onSelect={handleCursorPositionChange}
              onKeyDown={handleKeyDown}
              placeholder={`Write your ${state.selectedLanguage.name} query here...`}
              className="absolute inset-0 w-full h-full resize-none border-none outline-none p-6 pl-20 pb-20 font-mono text-sm bg-gray-900 text-gray-100"
              spellCheck={false}
              style={{
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                lineHeight: '1.5',
                minHeight: '200px'
              }}
            />

            {/* Line Numbers */}
            <div className="absolute left-0 top-0 bottom-12 w-16 bg-gray-800 text-gray-500 text-right pr-2 pt-6 select-none">
              {state.queryText.split('\n').map((_, index) => (
                <div key={index} className="text-xs leading-6">
                  {index + 1}
                </div>
              ))}
            </div>

            {/* Editor Footer */}
            <div className="absolute bottom-0 left-16 right-0 bg-gray-900 bg-opacity-90 px-4 py-2 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                Lines: {state.queryText.split('\n').length} | Characters: {state.queryText.length}
              </div>
              
              <button
                onClick={handleExecute}
                disabled={isExecuting || !state.queryText.trim() || state.validationErrors.some(e => e.severity === 'error')}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExecuting ? 'Executing...' : 'Execute Query'}
              </button>
            </div>
          </div>
        </div>

        {/* Resize Handle */}
        <div
          className="w-1 bg-gray-200 hover:bg-gray-300 cursor-col-resize flex items-center justify-center"
          onMouseDown={handleMouseDown}
        >
          <div className="w-1 h-8 bg-gray-400 rounded-full" />
        </div>

        {/* Right Panel - Results and Validation */}
        <div className="flex-1 flex flex-col bg-gray-50">
          {/* Tab Headers */}
          <div className="bg-white border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('results')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  state.activeTab === 'results' || !state.activeTab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Results
              </button>
              <button
                onClick={() => setActiveTab('validation')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  state.activeTab === 'validation'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Validation
                {state.validationErrors.length > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {state.validationErrors.filter(e => e.severity === 'error').length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('explanation')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  state.activeTab === 'explanation'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Explanation
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {/* Results Tab */}
            {(state.activeTab === 'results' || !state.activeTab) && (
              <div className="h-full">
                {queryResults !== null ? (
                  <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Query Results</h3>
                    
                    {queryResults.length === 0 ? (
                      <div className="text-center py-8">
                        <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No results</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          The query executed successfully but returned no results.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-300">
                          <thead className="bg-gray-50">
                            <tr>
                              {Object.keys(queryResults[0]).map((key) => (
                                <th
                                  key={key}
                                  scope="col"
                                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {queryResults.map((row, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                {Object.values(row).map((value, valueIndex) => (
                                  <td
                                    key={valueIndex}
                                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                                  >
                                    {value === null ? (
                                      <span className="text-gray-400 italic">NULL</span>
                                    ) : value === '' ? (
                                      <span className="text-gray-400 italic">empty</span>
                                    ) : (
                                      String(value)
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <p className="mt-2 text-sm">Execute a query to see results</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Validation Tab */}
            {state.activeTab === 'validation' && (
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Validation Results</h3>
                
                {state.validationErrors.length === 0 ? (
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 1.414l8-8a1 1 0 000-1.414-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">Query is valid</h3>
                        <div className="mt-2 text-sm text-green-700">
                          No syntax errors or warnings detected for your {state.selectedLanguage.name} query.
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Errors Section */}
                    {state.validationErrors.filter(e => e.severity === 'error').length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="flex items-start">
                          <ExclamationCircleIcon className="h-5 w-5 text-red-400 flex-shrink-0" />
                          <div className="ml-3 flex-1">
                            <h3 className="text-sm font-medium text-red-800">
                              {state.validationErrors.filter(e => e.severity === 'error').length} Error{state.validationErrors.filter(e => e.severity === 'error').length !== 1 ? 's' : ''}
                            </h3>
                            <div className="mt-2 space-y-2">
                              {state.validationErrors.filter(e => e.severity === 'error').map((error, index) => (
                                <div key={index} className="text-sm text-red-700">
                                  <div className="flex items-start">
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-800 text-xs font-medium mr-2 flex-shrink-0">
                                      {index + 1}
                                    </span>
                                    <div className="flex-1">
                                      <div className="font-medium">Line {error.line}, Column {error.column}</div>
                                      <div className="text-xs mt-1 opacity-75">{error.message}</div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Warnings Section */}
                    {state.validationErrors.filter(e => e.severity === 'warning').length > 0 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                        <div className="flex items-start">
                          <ExclamationCircleIcon className="h-5 w-5 text-yellow-400 flex-shrink-0" />
                          <div className="ml-3 flex-1">
                            <h3 className="text-sm font-medium text-yellow-800">
                              {state.validationErrors.filter(e => e.severity === 'warning').length} Warning{state.validationErrors.filter(e => e.severity === 'warning').length !== 1 ? 's' : ''}
                            </h3>
                            <div className="mt-2 space-y-2">
                              {state.validationErrors.filter(e => e.severity === 'warning').map((warning, index) => (
                                <div key={index} className="text-sm text-yellow-700">
                                  <div className="flex items-start">
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 flex-shrink-0">
                                      {index + 1}
                                    </span>
                                    <div className="flex-1">
                                      <div className="font-medium">Line {warning.line}, Column {warning.column}</div>
                                      <div className="text-xs mt-1 opacity-75">{warning.message}</div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Suggestions Section */}
                    {state.validationErrors.some(e => e.severity === 'error') && (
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
                                {state.validationErrors.some(e => e.message.includes('parentheses')) && (
                                  <li>Check that all opening parentheses have matching closing parentheses</li>
                                )}
                                {state.validationErrors.some(e => e.message.includes('quotes')) && (
                                  <li>Ensure all string literals are properly quoted and closed</li>
                                )}
                                {state.validationErrors.some(e => e.message.includes('keyword')) && (
                                  <li>Make sure your query starts with a valid {state.selectedLanguage.name} keyword</li>
                                )}
                                {state.validationErrors.length > 0 && (
                                  <li>Use the auto-complete feature to help build your query</li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Explanation Tab */}
            {state.activeTab === 'explanation' && (
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Query Help & Documentation</h3>
                <QueryHelp selectedLanguage={state.selectedLanguage.mode} />
              </div>
            )}

            {/* Validation Status Overlay */}
            {state.validationErrors.some(e => e.severity === 'error') &&
 state.activeTab !== 'validation' && (
              <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-3 max-w-xs">
                <div className="flex items-center space-x-2">
                  <ExclamationCircleIcon className="h-4 w-4 text-red-500" />
                  <div>
                    <div className="text-xs font-medium text-gray-900">Validation Issues</div>
                    <div className="text-xs text-gray-500">
                      {state.validationErrors.filter(e => e.severity === 'error').length} errors, {state.validationErrors.filter(e => e.severity === 'warning').length} warnings
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('validation')}
                    className="text-blue-600 hover:text-blue-800 text-xs"
                  >
                    View Details
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperQueryEditor;