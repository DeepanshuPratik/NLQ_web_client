import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import { QueryLanguage, ValidationError, QuerySuggestion, DeveloperModeState } from '../types';
import ApiService from '../services/api';

interface DeveloperModeContextType {
  state: DeveloperModeState;
  toggleDeveloperMode: () => void;
  setSelectedLanguage: (language: QueryLanguage) => void;
  setQueryText: (query: string) => void;
  validateQuery: (query: string) => void;
  getSuggestions: (query: string, cursorPosition: number) => void;
  setAutoValidating: (enabled: boolean) => void;
  setShowSuggestions: (enabled: boolean) => void;
  setSplitPanelPosition: (position: number) => void;
  setActiveTab: (tab: 'results' | 'validation' | 'explanation') => void;
  clearValidationErrors: () => void;
}

type DeveloperModeAction =
  | { type: 'TOGGLE_DEVELOPER_MODE' }
  | { type: 'SET_SELECTED_LANGUAGE'; payload: QueryLanguage }
  | { type: 'SET_QUERY_TEXT'; payload: string }
  | { type: 'SET_VALIDATION_ERRORS'; payload: ValidationError[] }
  | { type: 'SET_SUGGESTIONS'; payload: QuerySuggestion[] }
  | { type: 'SET_AUTO_VALIDATING'; payload: boolean }
  | { type: 'SET_SHOW_SUGGESTIONS'; payload: boolean }
  | { type: 'SET_SPLIT_PANEL_POSITION'; payload: number }
  | { type: 'CLEAR_VALIDATION_ERRORS' }
  | { type: 'SET_ACTIVE_TAB'; payload: 'results' | 'validation' | 'explanation' }
  | { type: 'LOAD_PREFERENCES'; payload: Partial<DeveloperModeState> };

const defaultLanguages: QueryLanguage[] = [
  {
    id: 'sql',
    name: 'SQL',
    mode: 'sql',
    dialect: 'postgresql',
    description: 'Structured Query Language for relational databases',
    icon: '🔍'
  },
  {
    id: 'graphql',
    name: 'GraphQL',
    mode: 'graphql',
    description: 'Query language for APIs',
    icon: '🌐'
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    mode: 'mongodb',
    description: 'Query language for MongoDB databases',
    icon: '🍃'
  }
];

const initialState: DeveloperModeState = {
  isEnabled: false,
  selectedLanguage: defaultLanguages[0],
  queryText: '',
  validationErrors: [],
  suggestions: [],
  isAutoValidating: true,
  showSuggestions: true,
  splitPanelPosition: 50,
  activeTab: 'results'
};

const developerModeReducer = (state: DeveloperModeState, action: DeveloperModeAction): DeveloperModeState => {
  switch (action.type) {
    case 'TOGGLE_DEVELOPER_MODE':
      return { ...state, isEnabled: !state.isEnabled };
    
    case 'SET_SELECTED_LANGUAGE':
      return { ...state, selectedLanguage: action.payload };
    
    case 'SET_QUERY_TEXT':
      return { ...state, queryText: action.payload };
    
    case 'SET_VALIDATION_ERRORS':
      return { ...state, validationErrors: action.payload };
    
    case 'SET_SUGGESTIONS':
      return { ...state, suggestions: action.payload };
    
    case 'SET_AUTO_VALIDATING':
      return { ...state, isAutoValidating: action.payload };
    
    case 'SET_SHOW_SUGGESTIONS':
      return { ...state, showSuggestions: action.payload };
    
    case 'SET_SPLIT_PANEL_POSITION':
      return { ...state, splitPanelPosition: action.payload };
    
    case 'CLEAR_VALIDATION_ERRORS':
      return { ...state, validationErrors: [] };
    
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };
    
    case 'LOAD_PREFERENCES':
      return { ...state, ...action.payload };
    
    default:
      return state;
  }
};

const DeveloperModeContext = createContext<DeveloperModeContextType | undefined>(undefined);

export const useDeveloperMode = () => {
  const context = useContext(DeveloperModeContext);
  if (context === undefined) {
    throw new Error('useDeveloperMode must be used within a DeveloperModeProvider');
  }
  return context;
};

interface DeveloperModeProviderProps {
  children: React.ReactNode;
  useMockEndpoints: boolean;
}

export const DeveloperModeProvider: React.FC<DeveloperModeProviderProps> = ({ 
  children, 
  useMockEndpoints 
}) => {
  const [state, dispatch] = useReducer(developerModeReducer, initialState);
  const apiService = useMemo(() => new ApiService(useMockEndpoints), [useMockEndpoints]);

  // Load preferences on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const preferences = await apiService.getUserPreferences();
        if (preferences.developerModePreferences) {
          const devPrefs = preferences.developerModePreferences;
          const selectedLanguage = defaultLanguages.find(lang => lang.id === devPrefs.languageId) || defaultLanguages[0];
          
          dispatch({ type: 'SET_SELECTED_LANGUAGE', payload: selectedLanguage });
          dispatch({ type: 'SET_AUTO_VALIDATING', payload: devPrefs.autoValidate });
          dispatch({ type: 'SET_SHOW_SUGGESTIONS', payload: devPrefs.showSuggestions });
          dispatch({ type: 'SET_SPLIT_PANEL_POSITION', payload: devPrefs.splitPanelPosition });
        }
      } catch (error) {
        console.error('Failed to load developer mode preferences:', error);
      }
    };

    loadPreferences();
  }, [apiService, useMockEndpoints]);

  // Auto-validate query when text changes (if enabled)
  useEffect(() => {
    if (state.isAutoValidating && state.queryText.trim()) {
      const timer = setTimeout(() => {
        validateQuery(state.queryText);
      }, 500); // Debounce for 500ms

      return () => clearTimeout(timer);
    }
  }, [state.queryText, state.isAutoValidating]);

  const toggleDeveloperMode = () => {
    dispatch({ type: 'TOGGLE_DEVELOPER_MODE' });
  };

  const setSelectedLanguage = (language: QueryLanguage) => {
    dispatch({ type: 'SET_SELECTED_LANGUAGE', payload: language });
    // Clear validation errors when language changes
    dispatch({ type: 'CLEAR_VALIDATION_ERRORS' });
    
    // Save preference
    savePreferences({ languageId: language.id });
  };

  const setQueryText = (query: string) => {
    dispatch({ type: 'SET_QUERY_TEXT', payload: query });
  };

  const validateQuery = useCallback(async (query: string) => {
    if (!query.trim()) {
      dispatch({ type: 'SET_VALIDATION_ERRORS', payload: [] });
      return;
    }

    try {
      const errors = await apiService.validateQuery(query, state.selectedLanguage);
      dispatch({ type: 'SET_VALIDATION_ERRORS', payload: errors });
    } catch (error) {
      console.error('Query validation failed:', error);
      // Fallback to client-side validation for basic syntax
      const basicErrors = performBasicValidation(query, state.selectedLanguage);
      dispatch({ type: 'SET_VALIDATION_ERRORS', payload: basicErrors });
    }
  }, [apiService, state.selectedLanguage]);

  const getSuggestions = async (query: string, cursorPosition: number) => {
    if (!state.showSuggestions) return;

    try {
      const suggestions = await apiService.getQuerySuggestions(query, cursorPosition, state.selectedLanguage);
      dispatch({ type: 'SET_SUGGESTIONS', payload: suggestions });
    } catch (error) {
      console.error('Failed to get suggestions:', error);
      dispatch({ type: 'SET_SUGGESTIONS', payload: [] });
    }
  };

  const setAutoValidating = (enabled: boolean) => {
    dispatch({ type: 'SET_AUTO_VALIDATING', payload: enabled });
    savePreferences({ autoValidate: enabled });
  };

  const setShowSuggestions = (enabled: boolean) => {
    dispatch({ type: 'SET_SHOW_SUGGESTIONS', payload: enabled });
    savePreferences({ showSuggestions: enabled });
  };

  const setSplitPanelPosition = (position: number) => {
    dispatch({ type: 'SET_SPLIT_PANEL_POSITION', payload: position });
    savePreferences({ splitPanelPosition: position });
  };

  const clearValidationErrors = () => {
    dispatch({ type: 'CLEAR_VALIDATION_ERRORS' });
  };

  const setActiveTab = (tab: 'results' | 'validation' | 'explanation') => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  };

  const savePreferences = async (updates: Partial<any>) => {
    try {
      await apiService.saveDeveloperModePreferences(updates);
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  };

  // Basic client-side validation as fallback
  const performBasicValidation = (query: string, language: QueryLanguage): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    if (language.mode === 'sql') {
      // Basic SQL validation
      if (!query.trim().toLowerCase().match(/^(select|insert|update|delete|create|alter|drop|with)/)) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Query should start with a valid SQL keyword (SELECT, INSERT, UPDATE, DELETE, etc.)',
          severity: 'warning'
        });
      }
      
      // Check for unmatched parentheses
      const openParens = (query.match(/\(/g) || []).length;
      const closeParens = (query.match(/\)/g) || []).length;
      if (openParens !== closeParens) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Unmatched parentheses in query',
          severity: 'error'
        });
      }
      
      // Check for unclosed quotes
      const singleQuotes = (query.match(/'/g) || []).length;
      const doubleQuotes = (query.match(/"/g) || []).length;
      if (singleQuotes % 2 !== 0 || doubleQuotes % 2 !== 0) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Unclosed quotes in query',
          severity: 'error'
        });
      }
    }
    
    return errors;
  };

  const value: DeveloperModeContextType = {
    state,
    toggleDeveloperMode,
    setSelectedLanguage,
    setQueryText,
    validateQuery,
    getSuggestions,
    setAutoValidating,
    setShowSuggestions,
    setSplitPanelPosition,
    setActiveTab,
    clearValidationErrors
  };

  return (
    <DeveloperModeContext.Provider value={value}>
      {children}
    </DeveloperModeContext.Provider>
  );
};

export { defaultLanguages };