import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDeveloperMode } from '../contexts/DeveloperModeContext';
import { QueryRequest, QueryResponse, SavedQuery } from '../types';
import ApiService from '../services/api';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  SparklesIcon,
  PlayIcon,
  DocumentTextIcon,
  BookmarkIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';
import ProviderModelSelector from './ProviderModelSelector';
import DeveloperQueryEditor from './DeveloperQueryEditor';

interface QueryBuilderProps {
  onQuerySaved?: (query: SavedQuery) => void;
}

const QueryBuilder: React.FC<QueryBuilderProps> = ({ onQuerySaved }) => {
  const { user } = useAuth();
  const { state: devModeState, toggleDeveloperMode, setQueryText } = useDeveloperMode();
  const apiService = new ApiService(true);
  
  const [naturalLanguageQuery, setNaturalLanguageQuery] = useState('');
  const [generatedResponse, setGeneratedResponse] = useState<QueryResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [queryResults, setQueryResults] = useState<any[] | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveForm, setSaveForm] = useState({
    name: '',
    description: '',
    isPublic: false,
    tags: ''
  });
  
  // AI Provider and Model Selection State
  const [selectedProviderId, setSelectedProviderId] = useState('openai');
  const [selectedModelId, setSelectedModelId] = useState('gpt-4-turbo-preview');
  const [modelAvailability, setModelAvailability] = useState<any>(null);

  const handleGenerateQuery = async () => {
    if (!naturalLanguageQuery.trim()) {
      return;
    }

    setIsGenerating(true);
    setGeneratedResponse(null);
    setQueryResults(null);

    try {
      const request: QueryRequest = {
        naturalLanguageQuery,
        providerSelected: selectedProviderId,
        modelSelected: selectedModelId
      };

      const response = await apiService.generateQuery(request);
      setGeneratedResponse(response);
    } catch (error) {
      console.error('Query generation failed:', error);
      setGeneratedResponse({
        status: 'error',
        errorMessage: 'Failed to generate query. Please try again.'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExecuteQuery = async () => {
    if (!generatedResponse?.query) {
      return;
    }

    setIsExecuting(true);
    setQueryResults(null);

    try {
      const results = await apiService.executeQuery(generatedResponse.query);
      setQueryResults(results);
    } catch (error) {
      console.error('Query execution failed:', error);
      setQueryResults([]);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSaveQuery = async () => {
    if (!generatedResponse?.query || !saveForm.name.trim()) {
      return;
    }

    try {
      const query: Partial<SavedQuery> = {
        name: saveForm.name,
        description: saveForm.description,
        naturalLanguageQuery,
        generatedSQL: generatedResponse.query,
        isPublic: saveForm.isPublic,
        tags: saveForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };

      const savedQuery = await apiService.saveQuery(query);
      setShowSaveDialog(false);
      setSaveForm({ name: '', description: '', isPublic: false, tags: '' });
      
      if (onQuerySaved) {
        onQuerySaved(savedQuery);
      }
    } catch (error) {
      console.error('Save query failed:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'error':
        return <ExclamationCircleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  // Check if user is developer or admin
  const isDeveloper = user?.role === 'developer' || user?.role === 'admin';

  // Handle query execution in developer mode
  const handleDeveloperModeExecute = async (query: string) => {
    setIsExecuting(true);
    setQueryResults(null);

    try {
      const results = await apiService.executeQuery(query);
      setQueryResults(results);
    } catch (error) {
      console.error('Query execution failed:', error);
      setQueryResults([]);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle Header - Only for developers/admins */}
      {isDeveloper && (
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h3 className="text-lg font-medium text-gray-900">Query Mode</h3>
              <div className="flex items-center space-x-2">
                <span className={`text-sm ${!devModeState.isEnabled ? 'font-medium text-blue-600' : 'text-gray-500'}`}>
                  Natural Language
                </span>
                <button
                  onClick={toggleDeveloperMode}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    devModeState.isEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      devModeState.isEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className={`text-sm ${devModeState.isEnabled ? 'font-medium text-blue-600' : 'text-gray-500'}`}>
                  Developer Mode
                </span>
              </div>
            </div>
            
            {devModeState.isEnabled && (
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Cog6ToothIcon className="h-4 w-4" />
                <span>Advanced Query Editor</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Developer Mode */}
      {(devModeState.isEnabled && isDeveloper) ? (
        <DeveloperQueryEditor
          onExecuteQuery={handleDeveloperModeExecute}
          queryResults={queryResults}
          isExecuting={isExecuting}
          generatedResponse={generatedResponse}
        />
      ) : (
        /* Natural Language Mode */
        <>
          {/* Query Input Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Natural Language Query</h3>
              {generatedResponse && (
                <button
                  onClick={() => setShowSaveDialog(true)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <BookmarkIcon className="h-4 w-4 mr-2" />
                  Save Query
                </button>
              )}
            </div>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="query-input" className="block text-sm font-medium text-gray-700">
                  Describe what data you want to retrieve
                </label>
                <textarea
                  id="query-input"
                  rows={4}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g., Show me all users who registered in the last month"
                  value={naturalLanguageQuery}
                  onChange={(e) => setNaturalLanguageQuery(e.target.value)}
                />
              </div>

              {/* Provider/Model Selection */}
              <ProviderModelSelector
                selectedProviderId={selectedProviderId}
                selectedModelId={selectedModelId}
                onProviderChange={setSelectedProviderId}
                onModelChange={setSelectedModelId}
                disabled={isGenerating}
              />
              
              <button
                onClick={handleGenerateQuery}
                disabled={isGenerating || !naturalLanguageQuery.trim()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SparklesIcon className="h-4 w-4 mr-2" />
                {isGenerating ? 'Generating...' : 'Generate SQL Query'}
              </button>
            </div>
          </div>

          {/* Generated Query Section */}
          {generatedResponse && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(generatedResponse.status)}
                  <h3 className="text-lg font-medium text-gray-900">
                    Generated SQL Query
                  </h3>
                </div>
                
                {generatedResponse.status === 'success' && (
                  <button
                    onClick={handleExecuteQuery}
                    disabled={isExecuting}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                  >
                    <PlayIcon className="h-4 w-4 mr-2" />
                    {isExecuting ? 'Executing...' : 'Execute Query'}
                  </button>
                )}
              </div>

              {generatedResponse.status === 'success' && generatedResponse.query && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">SQL Query</label>
                      {generatedResponse.tokensUsed && (
                        <span className="text-xs text-gray-500">
                          Tokens used: {generatedResponse.tokensUsed}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <SyntaxHighlighter
                        language="sql"
                        style={tomorrow}
                        customStyle={{
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem'
                        }}
                      >
                        {generatedResponse.query}
                      </SyntaxHighlighter>
                    </div>
                  </div>

                  {generatedResponse.executionTime && (
                    <div className="text-sm text-gray-500">
                      Execution time: {generatedResponse.executionTime}s
                    </div>
                  )}
                </div>
              )}

              {generatedResponse.status === 'error' && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <ExclamationCircleIcon className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Error</h3>
                      <div className="mt-2 text-sm text-red-700">
                        {generatedResponse.errorMessage}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Query Results Section */}
          {queryResults !== null && (
            <div className="bg-white rounded-lg shadow p-6">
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
          )}
        </>
      )}

      {/* Save Query Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Save Query</h3>
                  <button
                    onClick={() => setShowSaveDialog(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="query-name" className="block text-sm font-medium text-gray-700">
                      Name *
                    </label>
                    <input
                      type="text"
                      id="query-name"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      value={saveForm.name}
                      onChange={(e) => setSaveForm({ ...saveForm, name: e.target.value })}
                      placeholder="e.g., Active Users Count"
                    />
                  </div>

                  <div>
                    <label htmlFor="query-description" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      id="query-description"
                      rows={3}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      value={saveForm.description}
                      onChange={(e) => setSaveForm({ ...saveForm, description: e.target.value })}
                      placeholder="Brief description of what this query does"
                    />
                  </div>

                  <div>
                    <label htmlFor="query-tags" className="block text-sm font-medium text-gray-700">
                      Tags
                    </label>
                    <input
                      type="text"
                      id="query-tags"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      value={saveForm.tags}
                      onChange={(e) => setSaveForm({ ...saveForm, tags: e.target.value })}
                      placeholder="e.g., analytics, users, dashboard (comma separated)"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="query-public"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      checked={saveForm.isPublic}
                      onChange={(e) => setSaveForm({ ...saveForm, isPublic: e.target.checked })}
                    />
                    <label htmlFor="query-public" className="ml-2 block text-sm text-gray-900">
                      Make this query public (visible to all users)
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleSaveQuery}
                  disabled={!saveForm.name.trim()}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Query
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveDialog(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueryBuilder;