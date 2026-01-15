export interface NLQRequest {
  natural_language_query: string;
  user_id: string;
  organization_id: string;
  context?: Record<string, any>;
  max_response_tokens?: number;
  temperature?: number;
  provider_selected: string;
  model_selected: string;
  sample_records?: string[];
}

export interface NLQResponse {
  status: 'success' | 'error';
  query: string;
  tokens_used: number;
  error_message?: string;
}

export interface NLQPlanTable {
  columns: string[];
}

export interface ParserAgentResponse {
  intent?: string;
  tables: Record<string, NLQPlanTable>;
  is_complex: boolean;
  is_update: boolean;
  tokens_used: number;
}

export interface QueryGenerationAgentResponse {
  sql_query: string;
  explanation?: string;
  tokens_used: number;
}

export interface ValidationAgentResponse {
  is_valid: boolean;
  issues?: string[];
  tokens_used: number;
  is_update_query: boolean;
  query: string;
}

export interface ImpactAgentResponse {
  columns: string[];
  before: Record<string, any>[];
  after: Record<string, any>[];
}

export interface ClientNLQRequest {
  natural_language_query: string;
  provider_selected: string;
  model_selected: string;
}

export interface ClientNLQResponse extends NLQResponse {}

export interface ErrorResponse {
  message: string;
  status_code?: number;
  details?: any;
}

export interface ApiError extends Error {
  response?: {
    status: number;
    data: ErrorResponse;
  };
}

export interface AuthenticatedUser {
  userId: string;
  organizationId: string;
  email?: string;
  role?: string;
}

export interface AuthenticatedContext {
  user: AuthenticatedUser;
}

export interface SaveQueryRequest {
  name?: string;
  description?: string;
  naturalLanguageQuery?: string;
  generatedSQL?: string;
  isPublic?: boolean;
  tags?: string[];
}
