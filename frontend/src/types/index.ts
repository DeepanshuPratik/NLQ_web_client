export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  organizationId: string;
  role: 'admin' | 'developer' | 'user';
  permissions: Permission[];
  createdAt: string;
  lastLoginAt?: string;
}

export interface Permission {
  table: string;
  actions: ('select' | 'insert' | 'update' | 'delete')[];
  conditions?: string;
}

export interface Organization {
  id: string;
  name: string;
  subscriptionType: string;
  durationOfSubscription: string;
  updateQueryEnabled: boolean;
  orgMetadata: Record<string, any>;
}

export interface SavedQuery {
  id: string;
  name: string;
  description?: string;
  naturalLanguageQuery: string;
  generatedSQL?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  isPublic: boolean;
  tags: string[];
}

export interface DatabaseSchema {
  databaseName: string;
  databaseType: string;
  tables: TableInfo[];
  schemas?: string[];
  extractedAt: string;
}

export interface TableInfo {
  name: string;
  schema?: string;
  columns: ColumnInfo[];
  rowCount?: number;
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  defaultValue?: string;
  maxLength?: number;
}

export interface QueryRequest {
  naturalLanguageQuery: string;
  providerSelected: string;
  modelSelected: string;
}

export interface Provider {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  models: Model[];
}

export interface Model {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  capabilities?: string[];
  contextWindow?: number;
  pricing?: {
    input: number;
    output: number;
  };
}

export interface ModelAvailability {
  providers: Provider[];
  userPreferences: {
    lastProviderId?: string;
    lastModelId?: string;
  };
}

export interface QueryLanguage {
  id: string;
  name: string;
  mode: 'sql' | 'graphql' | 'mongodb';
  dialect?: string;
  icon?: string;
  description?: string;
}

export interface ValidationError {
  line: number;
  column: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface QuerySuggestion {
  type: 'table' | 'column' | 'function' | 'keyword';
  text: string;
  description?: string;
  insertText?: string;
}

export interface UserPreferences {
  modelPreferences: {
    providerId?: string;
    modelId?: string;
  };
  developerModePreferences: {
    languageId?: string;
    autoValidate: boolean;
    showSuggestions: boolean;
    splitPanelPosition: number; // 0-100, percentage for left panel
  };
}

export interface DeveloperModeState {
  isEnabled: boolean;
  selectedLanguage: QueryLanguage;
  queryText: string;
  validationErrors: ValidationError[];
  suggestions: QuerySuggestion[];
  isAutoValidating: boolean;
  showSuggestions: boolean;
  splitPanelPosition: number;
  activeTab: 'results' | 'validation' | 'explanation';
}

export interface QueryResponse {
  status: 'success' | 'error';
  query?: string;
  tokensUsed?: number;
  errorMessage?: string;
  executionTime?: number;
  data?: any[];
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

export interface AppConfig {
  useMockEndpoints: boolean;
  bypassGoogleAuth: boolean;
  apiBaseUrl: string;
  googleClientId?: string;
}