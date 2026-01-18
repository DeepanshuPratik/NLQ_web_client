import React, { useState, useEffect } from 'react';
import { ModelAvailability, Provider, Model } from '../types';
import ApiService from '../services/api';

interface ProviderModelSelectorProps {
  selectedProviderId: string;
  selectedModelId: string;
  onProviderChange: (providerId: string) => void;
  onModelChange: (modelId: string) => void;
  disabled?: boolean;
  showAdvancedInfo?: boolean;
}

const ProviderModelSelector: React.FC<ProviderModelSelectorProps> = ({
  selectedProviderId,
  selectedModelId,
  onProviderChange,
  onModelChange,
  disabled = false,
  showAdvancedInfo = false
}) => {
  const [availability, setAvailability] = useState<ModelAvailability | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const apiService = new ApiService(true); // Use mock for now, will be configurable

  useEffect(() => {
    const loadModelAvailability = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiService.getAvailableModels();
        setAvailability(data);

        // Set default values if not already selected
        if (!selectedProviderId && data.providers.length > 0) {
          const defaultProvider = data.providers.find(p => p.id === data.userPreferences.lastProviderId) || data.providers[0];
          onProviderChange(defaultProvider.id);
          
          if (!selectedModelId && defaultProvider.models.length > 0) {
            const defaultModel = defaultProvider.models.find(m => m.id === data.userPreferences.lastModelId) || defaultProvider.models[0];
            onModelChange(defaultModel.id);
          }
        }
      } catch (err) {
        console.error('Failed to load model availability:', err);
        setError('Failed to load available models. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadModelAvailability();
  }, []); // Only run once on mount

  useEffect(() => {
    // When provider changes, reset model to first available if current model is not available
    if (availability && selectedProviderId) {
      const selectedProvider = availability.providers.find(p => p.id === selectedProviderId);
      if (selectedProvider) {
        const isCurrentModelAvailable = selectedProvider.models.some(m => m.id === selectedModelId);
        if (!isCurrentModelAvailable && selectedProvider.models.length > 0) {
          onModelChange(selectedProvider.models[0].id);
        }
      }
    }
  }, [selectedProviderId, availability, selectedModelId, onModelChange]);

  const selectedProvider = availability?.providers.find(p => p.id === selectedProviderId);
  const availableModels = selectedProvider?.models || [];
  const selectedModel = availableModels.find(m => m.id === selectedModelId);

  const handleProviderChange = (providerId: string) => {
    onProviderChange(providerId);
    // Save user preference
    savePreferences(providerId, selectedModelId);
  };

  const handleModelChange = (modelId: string) => {
    onModelChange(modelId);
    // Save user preference
    savePreferences(selectedProviderId, modelId);
  };

  const savePreferences = async (providerId: string, modelId: string) => {
    try {
      await apiService.saveModelPreferences({ providerId, modelId });
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-4 animate-pulse">
        <div className="flex-1">
          <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
        <div className="flex-1">
          <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-sm text-red-700">{error}</div>
      </div>
    );
  }

  if (!availability || availability.providers.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
        <div className="text-sm text-yellow-700">
          No AI providers are available for your subscription plan.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Provider Selection */}
        <div>
          <label htmlFor="provider-select" className="block text-sm font-medium text-gray-700 mb-1">
            AI Provider
          </label>
          <select
            id="provider-select"
            value={selectedProviderId}
            onChange={(e) => handleProviderChange(e.target.value)}
            disabled={disabled}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            {availability.providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.displayName}
              </option>
            ))}
          </select>
          {selectedProvider?.description && (
            <p className="mt-1 text-xs text-gray-500">
              {selectedProvider.description}
            </p>
          )}
        </div>

        {/* Model Selection */}
        <div>
          <label htmlFor="model-select" className="block text-sm font-medium text-gray-700 mb-1">
            Model
          </label>
          <select
            id="model-select"
            value={selectedModelId}
            onChange={(e) => handleModelChange(e.target.value)}
            disabled={disabled || availableModels.length === 0}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            {availableModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.displayName}
              </option>
            ))}
          </select>
          {selectedModel?.description && (
            <p className="mt-1 text-xs text-gray-500">
              {selectedModel.description}
            </p>
          )}
        </div>
      </div>

      {/* Model Details */}
      {(showAdvancedInfo || showDetails) && selectedModel && (
        <div className="border-t border-gray-200 pt-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-900">Model Details</h4>
            {!showAdvancedInfo && (
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                {showDetails ? 'Hide' : 'Show'} details
              </button>
            )}
          </div>
          
          {(showAdvancedInfo || showDetails) && (
            <div className="bg-gray-50 rounded-md p-3 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedModel.contextWindow && (
                  <div>
                    <span className="font-medium text-gray-700">Context Window:</span>
                    <span className="ml-2 text-gray-600">
                      {selectedModel.contextWindow.toLocaleString()} tokens
                    </span>
                  </div>
                )}
                
                {selectedModel.pricing && (
                  <div>
                    <span className="font-medium text-gray-700">Pricing:</span>
                    <div className="mt-1 space-y-1">
                      <div className="text-gray-600">
                        Input: ${selectedModel.pricing.input}/1K tokens
                      </div>
                      <div className="text-gray-600">
                        Output: ${selectedModel.pricing.output}/1K tokens
                      </div>
                    </div>
                  </div>
                )}
                
                {selectedModel.capabilities && selectedModel.capabilities.length > 0 && (
                  <div className="md:col-span-2">
                    <span className="font-medium text-gray-700">Capabilities:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {selectedModel.capabilities.map((capability, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {capability}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Selection Summary */}
      {selectedProvider && selectedModel && (
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <span>Selected:</span>
          <span className="font-medium text-gray-700">
            {selectedProvider.displayName} - {selectedModel.displayName}
          </span>
          {selectedModel.capabilities && selectedModel.capabilities.includes('code-generation') && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
              Code Generation
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default ProviderModelSelector;