import { User, Permission, Organization, SavedQuery } from '../types/mockDataTypes';

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'john.doe@acme.com',
    name: 'John Doe',
    picture: 'https://picsum.photos/seed/johndoe/100/100.jpg',
    organizationId: 'org-123',
    role: 'developer',
    permissions: [],
    createdAt: '2024-01-15T10:30:00Z',
    lastLoginAt: '2024-01-20T09:15:00Z'
  },
  {
    id: '2',
    email: 'jane.smith@acme.com',
    name: 'Jane Smith',
    picture: 'https://picsum.photos/seed/janesmith/100/100.jpg',
    organizationId: 'org-123',
    role: 'admin',
    permissions: [],
    createdAt: '2024-01-10T14:22:00Z',
    lastLoginAt: '2024-01-19T16:45:00Z'
  },
  {
    id: '3',
    email: 'bob.johnson@acme.com',
    name: 'Bob Johnson',
    picture: 'https://picsum.photos/seed/bobjohnson/100/100.jpg',
    organizationId: 'org-123',
    role: 'user',
    permissions: [],
    createdAt: '2024-01-08T11:30:00Z',
    lastLoginAt: '2024-01-18T13:20:00Z'
  }
];

export const mockPermissions: Permission[] = [
  // Admin permissions (full access)
  {
    table: '*',
    actions: ['select', 'insert', 'update', 'delete'],
    conditions: null
  },
  // Developer permissions (select + insert)
  {
    table: 'users',
    actions: ['select'],
    conditions: 'id = current_user_id() OR is_admin = true'
  },
  {
    table: 'products',
    actions: ['select', 'insert', 'update'],
    conditions: null
  },
  {
    table: 'orders',
    actions: ['select', 'insert'],
    conditions: null
  },
  {
    table: 'order_items',
    actions: ['select'],
    conditions: 'order_id IN (SELECT id FROM orders WHERE user_id = current_user_id())'
  },
  {
    table: 'categories',
    actions: ['select', 'insert', 'update'],
    conditions: null
  },
  {
    table: 'analytics',
    actions: ['select'],
    conditions: null
  }
];

export const mockOrganizations: Organization[] = [
  {
    id: 'org-123',
    name: 'Acme Corporation',
    subscriptionType: 'premium',
    durationOfSubscription: '1 year',
    updateQueryEnabled: true,
    orgMetadata: {
      industry: 'Technology',
      size: 'medium',
      location: 'San Francisco, CA',
      department: 'Engineering'
    }
  },
  {
    id: 'org-456',
    name: 'TechStart Inc',
    subscriptionType: 'basic',
    durationOfSubscription: '6 months',
    updateQueryEnabled: false,
    orgMetadata: {
      industry: 'E-commerce',
      size: 'small',
      location: 'Austin, TX',
      department: 'Marketing'
    }
  }
];

export const mockSavedQueries: SavedQuery[] = [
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
    tags: ['users', 'analytics', 'dashboard']
  },
  {
    id: '2',
    name: 'Top Products by Sales',
    description: 'Get top 5 products by total sales',
    naturalLanguageQuery: 'show me top 5 products by sales',
    generatedSQL: 'SELECT p.*, SUM(oi.quantity) as total_sold FROM products p JOIN order_items oi ON p.id = oi.product_id GROUP BY p.id ORDER BY total_sold DESC LIMIT 5;',
    userId: '1',
    createdAt: '2024-01-16T14:22:00Z',
    updatedAt: '2024-01-16T14:22:00Z',
    isPublic: true,
    tags: ['products', 'sales', 'reports']
  },
  {
    id: '3',
    name: 'Recent Orders',
    description: 'Get recent orders from the last 7 days',
    naturalLanguageQuery: 'show me orders from last week',
    generatedSQL: 'SELECT o.*, u.name as customer_name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.created_at >= NOW() - INTERVAL \'7 days\' ORDER BY o.created_at DESC;',
    userId: '2',
    createdAt: '2024-01-17T09:45:00Z',
    updatedAt: '2024-01-17T09:45:00Z',
    isPublic: false,
    tags: ['orders', 'recent', 'personal']
  },
  {
    id: '4',
    name: 'Low Stock Alert',
    description: 'Products with low inventory',
    naturalLanguageQuery: 'which products are running low on stock',
    generatedSQL: 'SELECT name, stock_count, category FROM products WHERE stock_count < 10 ORDER BY stock_count ASC;',
    userId: '1',
    createdAt: '2024-01-18T16:30:00Z',
    updatedAt: '2024-01-18T16:30:00Z',
    isPublic: true,
    tags: ['inventory', 'alerts', 'products']
  },
  {
    id: '5',
    name: 'Monthly Revenue',
    description: 'Total revenue for current month',
    naturalLanguageQuery: 'total revenue this month',
    generatedSQL: 'SELECT SUM(total_amount) as monthly_revenue, COUNT(*) as order_count FROM orders WHERE DATE_TRUNC(\'month\', created_at) = DATE_TRUNC(\'month\', CURRENT_DATE);',
    userId: '2',
    createdAt: '2024-01-19T11:15:00Z',
    updatedAt: '2024-01-19T11:15:00Z',
    isPublic: false,
    tags: ['revenue', 'analytics', 'finance']
  }
];

export const mockDatabaseSchema = {
  databaseName: 'ecommerce_db',
  databaseType: 'postgresql',
  tables: [
    {
      name: 'users',
      schema: 'public',
      columns: [
        { name: 'id', type: 'integer', nullable: false, primaryKey: true },
        { name: 'name', type: 'varchar', nullable: false, primaryKey: false, maxLength: 255 },
        { name: 'email', type: 'varchar', nullable: false, primaryKey: false, maxLength: 255, unique: true },
        { name: 'password_hash', type: 'varchar', nullable: false, primaryKey: false, maxLength: 255 },
        { name: 'status', type: 'varchar', nullable: false, primaryKey: false, maxLength: 50, enum: ['active', 'inactive', 'suspended'] },
        { name: 'is_admin', type: 'boolean', nullable: false, primaryKey: false, default: false },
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
        { name: 'price', type: 'decimal(10,2)', nullable: false, primaryKey: false },
        { name: 'category_id', type: 'integer', nullable: false, primaryKey: false },
        { name: 'stock_count', type: 'integer', nullable: false, primaryKey: false, default: 0 },
        { name: 'is_active', type: 'boolean', nullable: false, primaryKey: false, default: true },
        { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false },
        { name: 'updated_at', type: 'timestamp', nullable: true, primaryKey: false }
      ],
      rowCount: 450
    },
    {
      name: 'categories',
      schema: 'public',
      columns: [
        { name: 'id', type: 'integer', nullable: false, primaryKey: true },
        { name: 'name', type: 'varchar', nullable: false, primaryKey: false, maxLength: 100 },
        { name: 'description', type: 'text', nullable: true, primaryKey: false },
        { name: 'parent_id', type: 'integer', nullable: true, primaryKey: false },
        { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false }
      ],
      rowCount: 25
    },
    {
      name: 'orders',
      schema: 'public',
      columns: [
        { name: 'id', type: 'integer', nullable: false, primaryKey: true },
        { name: 'user_id', type: 'integer', nullable: false, primaryKey: false },
        { name: 'order_number', type: 'varchar', nullable: false, primaryKey: false, maxLength: 50, unique: true },
        { name: 'total_amount', type: 'decimal(10,2)', nullable: false, primaryKey: false },
        { name: 'status', type: 'varchar', nullable: false, primaryKey: false, maxLength: 50, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] },
        { name: 'shipping_address', type: 'jsonb', nullable: true, primaryKey: false },
        { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false },
        { name: 'updated_at', type: 'timestamp', nullable: true, primaryKey: false }
      ],
      rowCount: 3200
    },
    {
      name: 'order_items',
      schema: 'public',
      columns: [
        { name: 'id', type: 'integer', nullable: false, primaryKey: true },
        { name: 'order_id', type: 'integer', nullable: false, primaryKey: false },
        { name: 'product_id', type: 'integer', nullable: false, primaryKey: false },
        { name: 'quantity', type: 'integer', nullable: false, primaryKey: false },
        { name: 'unit_price', type: 'decimal(10,2)', nullable: false, primaryKey: false },
        { name: 'total_price', type: 'decimal(10,2)', nullable: false, primaryKey: false },
        { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false }
      ],
      rowCount: 8750
    },
    {
      name: 'analytics',
      schema: 'public',
      columns: [
        { name: 'id', type: 'integer', nullable: false, primaryKey: true },
        { name: 'event_type', type: 'varchar', nullable: false, primaryKey: false, maxLength: 100 },
        { name: 'user_id', type: 'integer', nullable: true, primaryKey: false },
        { name: 'product_id', type: 'integer', nullable: true, primaryKey: false },
        { name: 'metadata', type: 'jsonb', nullable: true, primaryKey: false },
        { name: 'created_at', type: 'timestamp', nullable: false, primaryKey: false }
      ],
      rowCount: 25000
    }
  ],
  schemas: ['public'],
  extractedAt: '2024-01-20T10:30:00Z'
};

export const getUserPermissions = (userId: string, userRole: string): Permission[] => {
  if (userRole === 'admin') {
    return mockPermissions.filter(p => p.table === '*');
  }
  
  return mockPermissions.filter(p => p.table !== '*');
};

export const getUserByEmail = (email: string): User | undefined => {
  return mockUsers.find(user => user.email === email);
};

export const getUserById = (id: string): User | undefined => {
  return mockUsers.find(user => user.id === id);
};

export const getOrganizationById = (id: string): Organization | undefined => {
  return mockOrganizations.find(org => org.id === id);
};