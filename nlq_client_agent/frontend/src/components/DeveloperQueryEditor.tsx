import React, { useState, useRef, useEffect } from 'react';
import { useDeveloperMode } from '../contexts/DeveloperModeContext';
import LanguagePicker from './LanguagePicker';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  PlayIcon,
  DocumentTextIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  Cog6ToothIcon,
  ExclamationTriangleIcon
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
  const { state, setQueryText, validateQuery, setSplitPanelPosition } = useDeveloperMode();
  const [showSettings, setShowSettings] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cursorPosition, setCursorPosition] = useState(0);

  // Handle textarea changes
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newQuery = e.target.value;
    setQueryText(newQuery);
    setCursorPosition(e.target.selectionStart);
  };

  // Handle textarea cursor position changes
  const handleCursorPositionChange = () => {
    if (textareaRef.current) {
      setCursorPosition(textareaRef.current.selectionStart);
    }
  };

  // Handle panel resizing
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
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

  // Handle keyboard shortcuts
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

  return (
    <div className="h-full flex flex-col">
      {/* Header with Language Picker and Settings */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <LanguagePicker
            selectedLanguage={state.selectedLanguage}
            onLanguageChange={(language) => {
              // Language change is handled in the context
            }}
          />
          
          <div className="flex items-center space-x-2">
            {/* Validation Status */}
            {state.validationErrors.length > 0 && (
              <div className="flex items-center text-sm text-red-600">
                <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                {state.validationErrors.filter(e => e.severity === 'error').length} errors
              </div>
            )}
            
            {/* Settings Button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
              title="Developer Settings"
            >
              <Cog6ToothIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Developer Settings</h4>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={state.isAutoValidating}
                  onChange={(e) => {
                    // Auto-validation toggle is handled in context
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
                    // Suggestions toggle is handled in context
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
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">
                  {state.selectedLanguage.name.toUpperCase()}
                </span>
              </div>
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
              className="absolute inset-0 w-full h-full resize-none border-none outline-none p-6 font-mono text-sm bg-gray-900 text-gray-100"
              spellCheck={false}
              style={{
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                lineHeight: '1.5'
              }}
            />

            {/* Line Numbers */}
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gray-800 text-gray-500 text-right pr-2 pt-6 select-none">
              {state.queryText.split('\n').map((_, index) => (
                <div key={index} className="text-xs leading-6">
                  {index + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Editor Footer */}
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                Lines: {state.queryText.split('\n').length} | 
                Characters: {state.queryText.length}
              </div>
              
              <button
                onClick={handleExecute}
                disabled={isExecuting || !state.queryText.trim() || state.validationErrors.some(e => e.severity === 'error')}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <PlayIcon className="h-4 w-4 mr-2" />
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
                className="py-4 px-1 border-b-2 border-blue-500 font-medium text-sm text-blue-600"
              >
                Results
              </button>
              <button
                className="py-4 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300"
              >
                Validation
              </button>
              <button
                className="py-4 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300"
              >
                Explanation
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {/* Results Tab */}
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

            {/* Validation Status */}
            {state.validationErrors.length > 0 && (
              <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-h-48 overflow-y-auto">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900">Validation Results</h4>
                  <span className="text-xs text-red-600">
                    {state.validationErrors.filter(e => e.severity === 'error').length} errors, 
                    {state.validationErrors.filter(e => e.severity === 'warning').length} warnings
                  </span>
                </div>
                <div className="space-y-1">
                  {state.validationErrors.slice(0, 3).map((error, index) => (
                    <div key={index} className="text-xs text-red-600">
                      Line {error.line}: {error.message}
                    </div>
                  ))}
                  {state.validationErrors.length > 3 && (
                    <div className="text-xs text-gray-500">
                      ... and {state.validationErrors.length - 3} more
                    </div>
                  )}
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