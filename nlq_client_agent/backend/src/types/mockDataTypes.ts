// types/database.ts

import { DatabaseConfig, SchemaExtractionOptions } from "./database";

export type UserRole = 'admin' | 'developer' | 'user';

export interface Permission {
  table: string;
  actions: Array<'select' | 'insert' | 'update' | 'delete'>;
  conditions: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  organizationId: string;
  role: UserRole;
  permissions: Permission[];
  createdAt: string;
  lastLoginAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  subscriptionType: 'basic' | 'premium' | 'enterprise';
  durationOfSubscription: string;
  updateQueryEnabled: boolean;
  orgMetadata: {
    industry?: string;
    size?: string;
    location?: string;
    department?: string;
    [key: string]: any;
  };
}

export interface SavedQuery {
  id: string;
  name: string;
  description: string;
  naturalLanguageQuery: string;
  generatedSQL: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  isPublic: boolean;
  tags: string[];
}

export interface ExtractSchemaRequest {
  databaseConfig: DatabaseConfig;
  options?: SchemaExtractionOptions;
}
