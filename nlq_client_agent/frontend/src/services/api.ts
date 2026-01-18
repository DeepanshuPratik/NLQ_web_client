import axios from 'axios';
import { 
  User, 
  Permission, 
  Organization, 
  SavedQuery, 
  DatabaseSchema, 
  QueryRequest, 
  QueryResponse,
  ModelAvailability,
  QueryLanguage,
  ValidationError,
  QuerySuggestion,
  UserPreferences
} from '../types';

class ApiService {
  private baseURL: string;
  private useMockEndpoints: boolean;
  private token: string | null = null;

  constructor(useMockEndpoints: boolean = true) {
    this.useMockEndpoints = useMockEndpoints;
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    axios.defaults.baseURL = this.baseURL;
  }

  setToken(token: string) {
    this.token = token;
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  clearToken() {
    this.token = null;
    delete axios.defaults.headers.common['Authorization'];
  }

  // Auth endpoints
  async loginWithGoogle(token: string): Promise<{ token: string; user: User }> {
    if (this.useMockEndpoints) {
      return this.mockLogin(token);
    }
    
    const response = await axios.post('/api/v1/auth/google', { token });
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    if (this.useMockEndpoints) {
      return this.mockCurrentUser();
    }
    
    const response = await axios.get('/api/v1/auth/me');
    return response.data;
  }

  // User and Organization endpoints
  async getUserProfile(): Promise<{ user: User; organization: Organization; permissions: Permission[] }> {
    if (this.useMockEndpoints) {
      return this.mockUserProfile();
    }
    
    const response = await axios.get('/api/v1/user/profile');
    return response.data;
  }

  async getUserPermissions(): Promise<Permission[]> {
    if (this.useMockEndpoints) {
      return this.mockPermissions();
    }
    
    const response = await axios.get('/api/v1/user/permissions');
    return response.data;
  }

  // Query endpoints
  async generateQuery(request: QueryRequest): Promise<QueryResponse> {
    if (this.useMockEndpoints) {
      return this.mockQueryGeneration(request);
    }
    
    const response = await axios.post('/api/v1/nlq/query', request);
    return response.data;
  }

  async executeQuery(sql: string): Promise<any[]> {
    if (this.useMockEndpoints) {
      return this.mockQueryExecution(sql);
    }
    
    const response = await axios.post('/api/v1/query/execute', { sql });
    return response.data;
  }

  // Saved queries endpoints
  async getSavedQueries(): Promise<SavedQuery[]> {
    if (this.useMockEndpoints) {
      return this.mockSavedQueries();
    }
    
    const response = await axios.get('/api/v1/queries/saved');
    return response.data;
  }

  async saveQuery(query: Partial<SavedQuery>): Promise<SavedQuery> {
    if (this.useMockEndpoints) {
      return this.mockSaveQuery(query);
    }
    
    const response = await axios.post('/api/v1/queries/save', query);
    return response.data;
  }

  async deleteQuery(queryId: string): Promise<void> {
    if (this.useMockEndpoints) {
      return this.mockDeleteQuery(queryId);
    }
    
    await axios.delete(`/api/v1/queries/${queryId}`);
  }

  // Schema endpoints
  async getDatabaseSchema(): Promise<DatabaseSchema> {
    if (this.useMockEndpoints) {
      return this.mockDatabaseSchema();
    }
    
    const response = await axios.get('/api/v1/schema/current');
    return response.data;
  }

  // Model and Provider endpoints
  async getAvailableModels(): Promise<ModelAvailability> {
    if (this.useMockEndpoints) {
      return this.mockAvailableModels();
    }
    
    const response = await axios.get('/api/v1/models/available');
    return response.data;
  }

  async saveModelPreferences(preferences: {
    providerId: string;
    modelId: string;
  }): Promise<void> {
    if (this.useMockEndpoints) {
      localStorage.setItem('modelPreferences', JSON.stringify(preferences));
      return;
    }
    
    await axios.post('/api/v1/user/preferences/models', preferences);
  }

  // Query validation and suggestions endpoints
  async validateQuery(query: string, language: QueryLanguage): Promise<ValidationError[]> {
    if (this.useMockEndpoints) {
      return this.mockValidateQuery(query, language);
    }
    
    const response = await axios.post('/api/v1/query/validate', {
      query,
      language: language.id,
      mode: language.mode
    });
    return response.data.errors || [];
  }

  async getQuerySuggestions(
    query: string, 
    cursorPosition: number, 
    language: QueryLanguage
  ): Promise<QuerySuggestion[]> {
    if (this.useMockEndpoints) {
      return this.mockGetQuerySuggestions(query, cursorPosition, language);
    }
    
    const response = await axios.post('/api/v1/query/suggestions', {
      query,
      cursorPosition,
      language: language.id,
      mode: language.mode
    });
    return response.data.suggestions || [];
  }

  // User preferences endpoints
  async getUserPreferences(): Promise<UserPreferences> {
    if (this.useMockEndpoints) {
      return this.mockGetUserPreferences();
    }
    
    const response = await axios.get('/api/v1/user/preferences');
    return response.data;
  }

  async saveDeveloperModePreferences(preferences: {
    languageId?: string;
    autoValidate?: boolean;
    showSuggestions?: boolean;
    splitPanelPosition?: number;
  }): Promise<void> {
    if (this.useMockEndpoints) {
      const existingPrefs = JSON.parse(localStorage.getItem('developerModePreferences') || '{}');
      const updatedPrefs = { ...existingPrefs, ...preferences };
      localStorage.setItem('developerModePreferences', JSON.stringify(updatedPrefs));
      return;
    }
    
    await axios.post('/api/v1/user/preferences/developer-mode', preferences);
  }

  // Mock methods
  private async mockLogin(token: string): Promise<{ token: string; user: User }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock different users based on token
    let mockUser: User;
    let mockUserId;
    
    if (token === 'john.doe@acme.com') {
      mockUserId = '1';
      mockUser = {
        id: '1',
        email: 'john.doe@acme.com',
        name: 'John Doe',
        picture: 'https://picsum.photos/seed/johndoe/100/100.jpg',
        organizationId: 'org-123',
        role: 'developer',
        permissions: [{} as Permission],
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
    } else if (token === 'jane.smith@acme.com') {
      mockUserId = '2';
      mockUser = {
        id: '2',
        email: 'jane.smith@acme.com',
        name: 'Jane Smith',
        picture: 'https://picsum.photos/seed/janesmith/100/100.jpg',
        organizationId: 'org-123',
        role: 'admin',
        permissions: [{} as Permission],
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
    } else if (token === 'bob.johnson@acme.com') {
      mockUserId = '3';
      mockUser = {
        id: '3',
        email: 'bob.johnson@acme.com',
        name: 'Bob Johnson',
        picture: 'https://picsum.photos/seed/bobjohnson/100/100.jpg',
        organizationId: 'org-123',
        role: 'user',
        permissions: [{} as Permission],
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
    } else {
      // Default to first user for any other token
      mockUserId = '1';
      mockUser = {
        id: '1',
        email: 'john.doe@acme.com',
        name: 'John Doe',
        picture: 'https://picsum.photos/seed/johndoe/100/100.jpg',
        organizationId: 'org-123',
        role: 'developer',
        permissions: [{} as Permission],
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
    }
    
    return {
      token: `mock-jwt-${Date.now()}-${mockUserId}`,
      user: mockUser
    };
  }

  private async mockCurrentUser(): Promise<User> {
    return {
      id: '1',
      email: 'john.doe@example.com',
      name: 'John Doe',
      picture: 'https://picsum.photos/seed/johndoe/100/100.jpg',
      organizationId: 'org-123',
      role: 'developer',
      permissions: [],
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };
  }

  private async mockUserProfile(): Promise<{ user: User; organization: Organization; permissions: Permission[]; }> {
    const permissions = await this.mockPermissions();
    return {
      user: await this.mockCurrentUser(),
      organization: {
        id: 'org-123',
        name: 'Acme Corporation',
        subscriptionType: 'premium',
        durationOfSubscription: '1 year',
        updateQueryEnabled: true,
        orgMetadata: {
          industry: 'Technology',
          size: 'medium'
        }
      },
      permissions: permissions
    };
  }

  private async mockPermissions(): Promise<Permission[]> {
    return [
      {
        table: 'users',
        actions: ['select'],
        conditions: 'id = current_user_id() OR is_admin = true'
      },
      {
        table: 'products',
        actions: ['select', 'insert'],
        conditions: undefined
      },
      {
        table: 'orders',
        actions: ['select'],
        conditions: 'user_id = current_user_id()'
      },
      {
        table: 'order_items',
        actions: ['select'],
        conditions: 'order_id IN (SELECT id FROM orders WHERE user_id = current_user_id())'
      }
    ];
  }

  private async mockQueryGeneration(request: QueryRequest): Promise<QueryResponse> {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const queries: Record<string, string> = {
      'show me all users': 'SELECT * FROM users;',
      'how many products do we have': 'SELECT COUNT(*) as total_products FROM products;',
      'show me recent orders': 'SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;',
      'total revenue this month': 'SELECT SUM(total_amount) as monthly_revenue FROM orders WHERE created_at >= date_trunc(\'month\', CURRENT_DATE);'
    };
    
    const nlq = request.naturalLanguageQuery.toLowerCase();
    const query = Object.keys(queries).find(key => nlq.includes(key)) || queries['show me all users'];
    
    return {
      status: 'success',
      query,
      tokensUsed: 150,
      executionTime: 1.2
    };
  }

  private async mockQueryExecution(sql: string): Promise<any[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (sql.includes('users')) {
      return [
        { id: 1, name: 'John Doe', email: 'john@example.com', created_at: '2024-01-15T10:30:00Z' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', created_at: '2024-01-16T14:22:00Z' },
        { id: 3, name: 'Bob Johnson', email: 'bob@example.com', created_at: '2024-01-17T09:15:00Z' }
      ];
    }
    
    if (sql.includes('products')) {
      return [
        { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics', stock_count: 45 },
        { id: 2, name: 'Mouse', price: 29.99, category: 'Electronics', stock_count: 120 },
        { id: 3, name: 'Keyboard', price: 79.99, category: 'Electronics', stock_count: 67 }
      ];
    }
    
    if (sql.includes('orders')) {
      return [
        { id: 1, user_id: 1, total_amount: 1109.97, status: 'completed', created_at: '2024-01-18T16:45:00Z' },
        { id: 2, user_id: 2, total_amount: 109.98, status: 'pending', created_at: '2024-01-19T11:30:00Z' }
      ];
    }
    
    return [{ result: 'Query executed successfully' }];
  }

  private async mockSavedQueries(): Promise<SavedQuery[]> {
    return [
      {
        id: '1',
        name: 'Active Users Count',
        description: 'Get count of all active users',
        naturalLanguageQuery: 'how many active users do we have',
        generatedSQL: 'SELECT COUNT(*) as active_users FROM users WHERE status = \'active\';',
        userId: '1',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
        isPublic: true,
        tags: ['users', 'analytics']
      },
      {
        id: '2',
        name: 'Top Products',
        description: 'Get top 5 products by sales',
        naturalLanguageQuery: 'show me top 5 products by sales',
        generatedSQL: 'SELECT p.*, SUM(oi.quantity) as total_sold FROM products p JOIN order_items oi ON p.id = oi.product_id GROUP BY p.id ORDER BY total_sold DESC LIMIT 5;',
        userId: '1',
        createdAt: '2024-01-16T14:22:00Z',
        updatedAt: '2024-01-16T14:22:00Z',
        isPublic: false,
        tags: ['products', 'sales']
      }
    ];
  }

  private async mockSaveQuery(query: Partial<SavedQuery>): Promise<SavedQuery> {
    const newQuery: SavedQuery = {
      id: String(Date.now()),
      name: query.name || 'Untitled Query',
      description: query.description,
      naturalLanguageQuery: query.naturalLanguageQuery || '',
      generatedSQL: query.generatedSQL,
      userId: '1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublic: query.isPublic || false,
      tags: query.tags || []
    };
    
    return newQuery;
  }

  private async mockDeleteQuery(queryId: string): Promise<void> {
    console.log(`Mock deleting query: ${queryId}`);
  }

  // Mock methods
  private async mockAvailableModels(): Promise<ModelAvailability> {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay
    
    return {
      providers: [
        {
          id: 'openai',
          name: 'OpenAI',
          displayName: 'OpenAI',
          description: 'GPT models from OpenAI with advanced reasoning capabilities',
          models: [
            {
              id: 'gpt-4-turbo-preview',
              name: 'GPT-4 Turbo',
              displayName: 'GPT-4 Turbo',
              description: 'Latest GPT-4 model with improved performance and lower cost',
              capabilities: ['text-generation', 'code-generation', 'reasoning'],
              contextWindow: 128000,
              pricing: { input: 0.01, output: 0.03 }
            },
            {
              id: 'gpt-4',
              name: 'GPT-4',
              displayName: 'GPT-4',
              description: 'Original GPT-4 model with excellent reasoning capabilities',
              capabilities: ['text-generation', 'code-generation', 'reasoning'],
              contextWindow: 8192,
              pricing: { input: 0.03, output: 0.06 }
            },
            {
              id: 'gpt-3.5-turbo',
              name: 'GPT-3.5 Turbo',
              displayName: 'GPT-3.5 Turbo',
              description: 'Fast and efficient model for most general tasks',
              capabilities: ['text-generation', 'code-generation'],
              contextWindow: 16385,
              pricing: { input: 0.001, output: 0.002 }
            }
          ]
        },
        {
          id: 'gemini',
          name: 'Gemini',
          displayName: 'Google Gemini',
          description: 'Google\'s multimodal AI models with large context windows',
          models: [
            {
              id: 'gemini-1.5-pro-latest',
              name: 'Gemini 1.5 Pro',
              displayName: 'Gemini 1.5 Pro',
              description: 'Google\'s advanced multimodal model with massive context window',
              capabilities: ['text-generation', 'code-generation', 'multimodal', 'reasoning'],
              contextWindow: 2000000,
              pricing: { input: 0.0025, output: 0.0075 }
            },
            {
              id: 'gemini-1.0-pro',
              name: 'Gemini 1.0 Pro',
              displayName: 'Gemini 1.0 Pro',
              description: 'Stable and reliable model for production workloads',
              capabilities: ['text-generation', 'code-generation'],
              contextWindow: 32768,
              pricing: { input: 0.0005, output: 0.0015 }
            }
          ]
        },
        {
          id: 'claude',
          name: 'Claude',
          displayName: 'Anthropic Claude',
          description: 'Constitutional AI models with strong safety features',
          models: [
            {
              id: 'claude-3-sonnet',
              name: 'Claude 3 Sonnet',
              displayName: 'Claude 3 Sonnet',
              description: 'Balanced model with good performance and safety',
              capabilities: ['text-generation', 'code-generation', 'reasoning'],
              contextWindow: 200000,
              pricing: { input: 0.003, output: 0.015 }
            },
            {
              id: 'claude-3-haiku',
              name: 'Claude 3 Haiku',
              displayName: 'Claude 3 Haiku',
              description: 'Fast and efficient model for simple tasks',
              capabilities: ['text-generation'],
              contextWindow: 200000,
              pricing: { input: 0.00025, output: 0.00125 }
            }
          ]
        }
      ],
      userPreferences: {
        lastProviderId: 'openai',
        lastModelId: 'gpt-4-turbo-preview'
      }
    };
  }

  private async mockValidateQuery(query: string, language: QueryLanguage): Promise<ValidationError[]> {
    await new Promise(resolve => setTimeout(resolve, 200)); // Simulate validation delay
    
    const errors: ValidationError[] = [];
    
    if (language.mode === 'sql') {
      // Basic SQL syntax validation
      const trimmedQuery = query.trim();
      
      // Check if query starts with valid SQL keyword
      if (!trimmedQuery.toLowerCase().match(/^(select|insert|update|delete|create|alter|drop|with|show|describe|explain)/)) {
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
          message: `Unmatched parentheses: ${Math.abs(openParens - closeParens)} unclosed ${openParens > closeParens ? 'opening' : 'closing'} parenthesis`,
          severity: 'error'
        });
      }
      
      // Check for unclosed quotes
      const singleQuotes = (query.match(/'/g) || []).length;
      const doubleQuotes = (query.match(/"/g) || []).length;
      if (singleQuotes % 2 !== 0) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Unclosed single quotes in query',
          severity: 'error'
        });
      }
      if (doubleQuotes % 2 !== 0) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Unclosed double quotes in query',
          severity: 'error'
        });
      }
      
      // Check for SELECT without FROM (common mistake)
      if (trimmedQuery.toLowerCase().startsWith('select') && 
          !trimmedQuery.toLowerCase().includes(' from ') &&
          !trimmedQuery.toLowerCase().match(/select\s+\d+/)) { // Allow SELECT 1, etc.
        errors.push({
          line: 1,
          column: 1,
          message: 'SELECT statement should typically include a FROM clause to specify the table',
          severity: 'warning'
        });
      }
      
      // Check for missing semicolon at the end
      if (!trimmedQuery.endsWith(';')) {
        errors.push({
          line: query.split('\n').length,
          column: trimmedQuery.length + 1,
          message: 'Query should end with a semicolon',
          severity: 'warning'
        });
      }
    } else if (language.mode === 'graphql') {
      // Basic GraphQL validation
      const trimmedQuery = query.trim();
      
      if (!trimmedQuery.startsWith('{') && !trimmedQuery.startsWith('query') && !trimmedQuery.startsWith('mutation')) {
        errors.push({
          line: 1,
          column: 1,
          message: 'GraphQL query should start with {, query, or mutation',
          severity: 'error'
        });
      }
      
      // Check for balanced braces
      const openBraces = (query.match(/{/g) || []).length;
      const closeBraces = (query.match(/}/g) || []).length;
      if (openBraces !== closeBraces) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Unmatched braces in GraphQL query',
          severity: 'error'
        });
      }
    } else if (language.mode === 'mongodb') {
      // Basic MongoDB query validation
      try {
        if (query.trim() && !query.trim().startsWith('{')) {
          errors.push({
            line: 1,
            column: 1,
            message: 'MongoDB query should be a valid JSON object',
            severity: 'warning'
          });
        }
        
        // Try to parse as JSON
        if (query.trim()) {
          JSON.parse(query);
        }
      } catch (e) {
        errors.push({
          line: 1,
          column: 1,
          message: 'Invalid JSON syntax in MongoDB query',
          severity: 'error'
        });
      }
    }
    
    return errors;
  }

  private async mockGetQuerySuggestions(
    query: string, 
    cursorPosition: number, 
    language: QueryLanguage
  ): Promise<QuerySuggestion[]> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate suggestion delay
    
    const suggestions: QuerySuggestion[] = [];
    
    if (language.mode === 'sql') {
      // Get word before cursor
      const beforeCursor = query.substring(0, cursorPosition);
      const words = beforeCursor.split(/\s+/);
      const currentWord = words[words.length - 1].toLowerCase();
      
      // SQL keywords
      const sqlKeywords = [
        { text: 'SELECT', description: 'Retrieve data from database' },
        { text: 'FROM', description: 'Specify table to query' },
        { text: 'WHERE', description: 'Filter results' },
        { text: 'JOIN', description: 'Combine rows from multiple tables' },
        { text: 'INNER JOIN', description: 'Return records that have matching values in both tables' },
        { text: 'LEFT JOIN', description: 'Return all records from the left table' },
        { text: 'RIGHT JOIN', description: 'Return all records from the right table' },
        { text: 'GROUP BY', description: 'Group rows that have the same values' },
        { text: 'ORDER BY', description: 'Sort the result set' },
        { text: 'HAVING', description: 'Filter groups based on aggregate function results' },
        { text: 'LIMIT', description: 'Limit the number of returned rows' },
        { text: 'OFFSET', description: 'Skip a number of rows before starting to return rows' },
        { text: 'INSERT INTO', description: 'Add new rows to a table' },
        { text: 'UPDATE', description: 'Modify existing rows in a table' },
        { text: 'DELETE FROM', description: 'Remove rows from a table' },
        { text: 'CREATE TABLE', description: 'Create a new table' },
        { text: 'ALTER TABLE', description: 'Modify an existing table' },
        { text: 'DROP TABLE', description: 'Delete a table' }
      ];
      
      // Table names from mock schema
      const tables = [
        { text: 'users', description: 'User information table' },
        { text: 'products', description: 'Product catalog table' },
        { text: 'orders', description: 'Customer orders table' }
      ];
      
      // Common functions
      const functions = [
        { text: 'COUNT()', description: 'Count the number of rows' },
        { text: 'SUM()', description: 'Calculate the sum of values' },
        { text: 'AVG()', description: 'Calculate the average of values' },
        { text: 'MAX()', description: 'Find the maximum value' },
        { text: 'MIN()', description: 'Find the minimum value' },
        { text: 'UPPER()', description: 'Convert to uppercase' },
        { text: 'LOWER()', description: 'Convert to lowercase' },
        { text: 'LENGTH()', description: 'Get string length' },
        { text: 'SUBSTRING()', description: 'Extract part of a string' },
        { text: 'NOW()', description: 'Get current timestamp' }
      ];
      
      // Filter suggestions based on current word
      const allSuggestions = [...sqlKeywords, ...tables, ...functions];
      
      if (currentWord.length > 0) {
        suggestions.push(
          ...allSuggestions
            .filter(s => s.text.toLowerCase().startsWith(currentWord))
            .map(s => ({
              type: (['users', 'products', 'orders'].includes(s.text) ? 'table' : 
                     ['COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'UPPER', 'LOWER', 'LENGTH', 'SUBSTRING', 'NOW'].includes(s.text) ? 'function' : 'keyword') as 'table' | 'function' | 'column' | 'keyword',
              text: s.text,
              description: s.description,
              insertText: s.text
            }))
        );
      } else {
        // Show top suggestions
        suggestions.push(
          ...sqlKeywords.slice(0, 5).map(s => ({
            type: 'keyword' as const,
            text: s.text,
            description: s.description,
            insertText: s.text
          }))
        );
      }
    }
    
    return suggestions.slice(0, 10); // Limit to 10 suggestions
  }

  private async mockGetUserPreferences(): Promise<UserPreferences> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const saved = localStorage.getItem('developerModePreferences');
    const savedDevPrefs = saved ? JSON.parse(saved) : {};
    
    return {
      modelPreferences: {
        providerId: 'openai',
        modelId: 'gpt-4-turbo-preview'
      },
      developerModePreferences: {
        languageId: savedDevPrefs.languageId || 'sql',
        autoValidate: savedDevPrefs.autoValidate !== false, // Default to true
        showSuggestions: savedDevPrefs.showSuggestions !== false, // Default to true
        splitPanelPosition: savedDevPrefs.splitPanelPosition || 50
      }
    };
  }

  private async mockDatabaseSchema(): Promise<DatabaseSchema> {
    return {
      databaseName: 'ecommerce_db',
      databaseType: 'postgresql',
      tables: [
        {
          name: 'users',
          schema: 'public',
          columns: [
            { name: 'id', type: 'integer', nullable: false, primaryKey: true },
            { name: 'name', type: 'varchar', nullable: false, primaryKey: false, maxLength: 255 },
            { name: 'email', type: 'varchar', nullable: false, primaryKey: false, maxLength: 255 },
            { name: 'status', type: 'varchar', nullable: false, primaryKey: false, maxLength: 50 },
            { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false },
            { name: 'updated_at', type: 'timestamp', nullable: true, primaryKey: false }
          ],
          rowCount: 1250
        },
        {
          name: 'products',
          schema: 'public',
          columns: [
            { name: 'id', type: 'integer', nullable: false, primaryKey: true },
            { name: 'name', type: 'varchar', nullable: false, primaryKey: false, maxLength: 255 },
            { name: 'description', type: 'text', nullable: true, primaryKey: false },
            { name: 'price', type: 'decimal', nullable: false, primaryKey: false },
            { name: 'category', type: 'varchar', nullable: false, primaryKey: false, maxLength: 100 },
            { name: 'stock_count', type: 'integer', nullable: false, primaryKey: false },
            { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false }
          ],
          rowCount: 450
        },
        {
          name: 'orders',
          schema: 'public',
          columns: [
            { name: 'id', type: 'integer', nullable: false, primaryKey: true },
            { name: 'user_id', type: 'integer', nullable: false, primaryKey: false },
            { name: 'total_amount', type: 'decimal', nullable: false, primaryKey: false },
            { name: 'status', type: 'varchar', nullable: false, primaryKey: false, maxLength: 50 },
            { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false },
            { name: 'updated_at', type: 'timestamp', nullable: true, primaryKey: false }
          ],
          rowCount: 3200
        }
      ],
      schemas: ['public'],
      extractedAt: new Date().toISOString()
    };
  }
}

export default ApiService;