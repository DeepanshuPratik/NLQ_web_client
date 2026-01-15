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