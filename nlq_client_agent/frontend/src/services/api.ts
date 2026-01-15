import axios from 'axios';
import { User, Permission, Organization, SavedQuery, DatabaseSchema, QueryRequest, QueryResponse } from '../types';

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