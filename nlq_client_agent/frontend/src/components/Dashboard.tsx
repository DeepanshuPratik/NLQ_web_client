import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Organization, Permission, SavedQuery } from '../types';
import { Tab } from '@headlessui/react';
import {
  UserIcon,
  ShieldCheckIcon,
  CodeBracketIcon,
  DocumentTextIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  CircleStackIcon,
  KeyIcon
} from '@heroicons/react/24/outline';
import ApiService from '../services/api';
import QueryBuilder from './QueryBuilder';

interface DashboardProps {
  organization: Organization;
  permissions: Permission[];
}

const Dashboard: React.FC<DashboardProps> = ({ organization, permissions }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);
  const apiService = new ApiService(true);

  useEffect(() => {
    const loadSavedQueries = async () => {
      try {
        const queries = await apiService.getSavedQueries();
        setSavedQueries(queries);
      } catch (error) {
        console.error('Failed to load saved queries:', error);
      }
    };

    if (activeTab === 3) { // Saved Queries tab
      loadSavedQueries();
    }
  }, [activeTab]);

  const handleQuerySaved = (newQuery: SavedQuery) => {
    setSavedQueries(prev => [newQuery, ...prev]);
  };

  const handleLogout = () => {
    logout();
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'developer':
        return 'bg-blue-100 text-blue-800';
      case 'user':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-blue-100">
                <CodeBracketIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">NLQ Dashboard</h1>
                <p className="text-sm text-gray-500">{organization.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {user?.picture && (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="h-8 w-8 rounded-full"
                  />
                )}
                <div>
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-gray-500 rounded-md hover:bg-gray-100"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Tab.Group selectedIndex={activeTab} onChange={setActiveTab}>
          <Tab.List className="flex space-x-1 rounded-xl bg-white p-1 shadow">
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 ${
                selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
              }`
            }>
              <div className="flex items-center space-x-2">
                <UserIcon className="h-4 w-4" />
                <span>Profile</span>
              </div>
            </Tab>
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 ${
                selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
              }`
            }>
              <div className="flex items-center space-x-2">
                <ShieldCheckIcon className="h-4 w-4" />
                <span>Permissions</span>
              </div>
            </Tab>
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 ${
                selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
              }`
            }>
              <div className="flex items-center space-x-2">
                <CodeBracketIcon className="h-4 w-4" />
                <span>Query Builder</span>
              </div>
            </Tab>
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 ${
                selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
              }`
            }>
              <div className="flex items-center space-x-2">
                <DocumentTextIcon className="h-4 w-4" />
                <span>Saved Queries</span>
              </div>
            </Tab>
          </Tab.List>

          <Tab.Panels className="mt-6">
            {/* Profile Tab */}
            <Tab.Panel className="rounded-xl bg-white p-6 shadow">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">User Profile</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <p className="mt-1 text-sm text-gray-900">{user?.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <p className="mt-1 text-sm text-gray-900">{user?.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Role</label>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(user?.role || '')}`}>
                        {user?.role}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Organization ID</label>
                      <p className="mt-1 text-sm text-gray-900">{organization.id}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Member Since</label>
                      <p className="mt-1 text-sm text-gray-900">{new Date(user?.createdAt || '').toLocaleDateString()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Last Login</label>
                      <p className="mt-1 text-sm text-gray-900">{new Date(user?.lastLoginAt || '').toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Organization Details</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Organization Name</label>
                      <p className="mt-1 text-sm text-gray-900">{organization.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Subscription Type</label>
                      <p className="mt-1 text-sm text-gray-900">{organization.subscriptionType}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Duration</label>
                      <p className="mt-1 text-sm text-gray-900">{organization.durationOfSubscription}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Update Queries</label>
                      <p className="mt-1">
                        {organization.updateQueryEnabled ? (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            Enabled
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                            Disabled
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  {Object.keys(organization.orgMetadata).length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-md font-medium text-gray-900 mb-2">Additional Information</h4>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        {Object.entries(organization.orgMetadata).map(([key, value]) => (
                          <div key={key} className="flex justify-between py-1">
                            <span className="text-sm font-medium text-gray-700 capitalize">{key.replace('_', ' ')}:</span>
                            <span className="text-sm text-gray-900">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Tab.Panel>

            {/* Permissions Tab */}
            <Tab.Panel className="rounded-xl bg-white p-6 shadow">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Database Access Permissions</h3>
                  
                  {permissions.length === 0 ? (
                    <div className="text-center py-12">
                      <ShieldCheckIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No permissions configured</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        You don't have any database permissions assigned yet.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {permissions.map((permission, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center mb-2">
                            <CircleStackIcon className="h-5 w-5 text-blue-500 mr-2" />
                            <h4 className="text-sm font-medium text-gray-900">
                              {permission.table === '*' ? 'All Tables' : permission.table}
                            </h4>
                          </div>
                          
                          <div className="space-y-2">
                            <div>
                              <label className="text-xs font-medium text-gray-500">Actions</label>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {permission.actions.map((action) => (
                                  <span
                                    key={action}
                                    className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800"
                                  >
                                    {action.toUpperCase()}
                                  </span>
                                ))}
                              </div>
                            </div>
                            
                            {permission.conditions && (
                              <div>
                                <label className="text-xs font-medium text-gray-500">Conditions</label>
                                <p className="text-xs text-gray-900 mt-1 font-mono bg-gray-50 p-2 rounded">
                                  {permission.conditions}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Tab.Panel>

            {/* Query Builder Tab */}
            <Tab.Panel className="rounded-xl bg-white p-6 shadow">
              <QueryBuilder onQuerySaved={handleQuerySaved} />
            </Tab.Panel>

            {/* Saved Queries Tab */}
            <Tab.Panel className="rounded-xl bg-white p-6 shadow">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Saved Queries</h3>
                  <span className="text-sm text-gray-500">
                    {savedQueries.length} {savedQueries.length === 1 ? 'query' : 'queries'}
                  </span>
                </div>

                {savedQueries.length === 0 ? (
                  <div className="text-center py-12">
                    <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No saved queries</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Create and save your first query to see it here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {savedQueries.map((query) => (
                      <div key={query.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {query.name}
                          </h4>
                          {query.isPublic && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              Public
                            </span>
                          )}
                        </div>
                        
                        {query.description && (
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {query.description}
                          </p>
                        )}

                        <div className="space-y-2">
                          <div>
                            <label className="text-xs font-medium text-gray-500">Natural Language</label>
                            <p className="text-xs text-gray-900 italic bg-gray-50 p-2 rounded">
                              {query.naturalLanguageQuery}
                            </p>
                          </div>

                          {query.tags && query.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {query.tags.map((tag, index) => (
                                <span
                                  key={index}
                                  className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex justify-between items-center text-xs text-gray-500">
                            <span>Created: {new Date(query.createdAt).toLocaleDateString()}</span>
                            <span>Updated: {new Date(query.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </main>
    </div>
  );
};

export default Dashboard;