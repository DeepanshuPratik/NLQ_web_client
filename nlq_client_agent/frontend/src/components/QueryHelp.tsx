import React from 'react';
import { 
  QuestionMarkCircleIcon,
  BookOpenIcon,
  CommandLineIcon,
  CodeBracketIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

interface QueryHelpProps {
  selectedLanguage: string;
  className?: string;
}

const QueryHelp: React.FC<QueryHelpProps> = ({ 
  selectedLanguage, 
  className = '' 
}) => {
  const sqlHelp = [
    {
      category: 'Basic SELECT',
      examples: [
        {
          query: 'SELECT * FROM users;',
          description: 'Select all columns from the users table'
        },
        {
          query: 'SELECT name, email FROM users WHERE status = \'active\';',
          description: 'Select specific columns with a condition'
        }
      ]
    },
    {
      category: 'Aggregation Functions',
      examples: [
        {
          query: 'SELECT COUNT(*) FROM orders;',
          description: 'Count total number of orders'
        },
        {
          query: 'SELECT SUM(price) FROM products WHERE category = \'electronics\';',
          description: 'Calculate total price for electronics'
        }
      ]
    },
    {
      category: 'JOIN Operations',
      examples: [
        {
          query: 'SELECT u.name, o.total FROM users u JOIN orders o ON u.id = o.user_id;',
          description: 'Join users with their orders'
        }
      ]
    }
  ];

  const graphqlHelp = [
    {
      category: 'Basic Queries',
      examples: [
        {
          query: `query {
  users {
    id
    name
    email
  }
}`,
          description: 'Get basic user information'
        }
      ]
    },
    {
      category: 'Queries with Arguments',
      examples: [
        {
          query: `query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts {
      title
      content
    }
  }
}`,
          description: 'Get user with their posts using variables'
        }
      ]
    }
  ];

  const mongodbHelp = [
    {
      category: 'Basic Find',
      examples: [
        {
          query: '{ "status": "active" }',
          description: 'Find all documents where status is active'
        },
        {
          query: '{ "price": { "$gt": 100 } }',
          description: 'Find products with price greater than 100'
        }
      ]
    },
    {
      category: 'Complex Queries',
      examples: [
        {
          query: '{ "$and": [{ "status": "active" }, { "created_at": { "$gte": "2024-01-01" } }] }',
          description: 'Find active documents created after a specific date'
        }
      ]
    }
  ];

  const getHelpContent = () => {
    switch (selectedLanguage.toLowerCase()) {
      case 'sql':
        return sqlHelp;
      case 'graphql':
        return graphqlHelp;
      case 'mongodb':
        return mongodbHelp;
      default:
        return sqlHelp;
    }
  };

  const helpContent = getHelpContent();

  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      <div className="flex items-center mb-6">
        <BookOpenIcon className="h-5 w-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-medium text-gray-900">
          {selectedLanguage.toUpperCase()} Query Help
        </h3>
      </div>

      <div className="space-y-6">
        {helpContent.map((section, sectionIndex) => (
          <div key={sectionIndex} className="border-l-4 border-gray-200 pl-4">
            <h4 className="text-md font-medium text-gray-900 mb-3">
              {section.category}
            </h4>
            
            <div className="space-y-4">
              {section.examples.map((example, exampleIndex) => (
                <div key={exampleIndex} className="bg-gray-50 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <CodeBracketIcon className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700">Example {exampleIndex + 1}</span>
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(example.query)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                      title="Copy to clipboard"
                    >
                      Copy
                    </button>
                  </div>
                  
                  <pre className="bg-gray-900 text-gray-100 p-3 rounded-md overflow-x-auto text-sm">
                    <code>{example.query}</code>
                  </pre>
                  
                  <div className="flex items-start mt-2">
                    <LightBulbIcon className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600">{example.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Reference */}
      <div className="border-t pt-6 mt-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">
          <CommandLineIcon className="h-4 w-4 text-gray-500 mr-2 inline" />
          Quick Reference
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-md p-4">
            <h5 className="text-sm font-medium text-blue-900 mb-2">Keyboard Shortcuts</h5>
            <ul className="text-sm text-blue-700 space-y-1">
              <li><kbd className="bg-white px-2 py-1 rounded text-xs border">Ctrl+Enter</kbd> - Execute query</li>
              <li><kbd className="bg-white px-2 py-1 rounded text-xs border">Ctrl+S</kbd> - Save query</li>
              <li><kbd className="bg-white px-2 py-1 rounded text-xs border">Ctrl+/</kbd> - Toggle comments</li>
            </ul>
          </div>
          
          <div className="bg-green-50 rounded-md p-4">
            <h5 className="text-sm font-medium text-green-900 mb-2">Common Patterns</h5>
            <ul className="text-sm text-green-700 space-y-1">
              {selectedLanguage.toLowerCase() === 'sql' && (
                <>
                  <li><code>SELECT * FROM table LIMIT 10;</code> - First 10 rows</li>
                  <li><code>SELECT COUNT(*) FROM table;</code> - Total count</li>
                  <li><code>SELECT DISTINCT column FROM table;</code> - Unique values</li>
                </>
              )}
              {selectedLanguage.toLowerCase() === 'graphql' && (
                <>
                  <li>
                    <code>{'query { ... }'}</code> - Read operations
                  </li>
                  <li>
                    <code>{'mutation { ... }'}</code> - Write operations
                  </li>
                  <li>
                    <code>{'fragment { ... }'}</code> - Reusable fields
                  </li>
                </>
              )}
              {selectedLanguage.toLowerCase() === 'mongodb' && (
                <>
                  <li>
                    <code>{'{ "key": "value" }'}</code> - Exact match
                  </li>
                  <li>
                    <code>{'{ "key": { "$regex": "pattern" } }'}</code> - Regex match
                  </li>
                  <li>
                    <code>{'{ "key": { "$gt": value } }'}</code> - Greater than
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Best Practices */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-6">
        <h4 className="text-md font-medium text-yellow-900 mb-3">
          <QuestionMarkCircleIcon className="h-4 w-4 text-yellow-600 mr-2 inline" />
          Best Practices
        </h4>
        <ul className="text-sm text-yellow-700 space-y-2">
          <li>• Always validate your query before execution to prevent errors</li>
          <li>• Use meaningful aliases for complex queries to improve readability</li>
          <li>• Test with LIMIT clause on large datasets before running full queries</li>
          <li>• Consider indexes on frequently queried columns for better performance</li>
          <li>• Use proper formatting and comments to make queries maintainable</li>
          <li>• For production queries, consider using prepared statements to prevent SQL injection</li>
        </ul>
      </div>
    </div>
  );
};

export default QueryHelp;