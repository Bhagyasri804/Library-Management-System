import { workspaceTabs } from '../workspaces/registry';
import React from 'react';
import { LayoutDashboard, BookText, Tags, Users, Lightbulb } from 'lucide-react';

export default function AdminSidebar({ activeTab, onSelectTab }) {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'books', label: 'Book Management', icon: BookText },
    { id: 'categories', label: 'Category Management', icon: Tags },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'intelligence', label: 'Smart Library Intelligence', icon: Lightbulb },
    ...workspaceTabs('ADMIN').map(tab => ({ ...tab, icon: LayoutDashboard })),
  ];

  return (
    <aside className="sidebar" aria-label="Admin navigation menu">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            className={`nav-btn ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectTab(tab.id)}
          >
            <Icon size={19} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </aside>
  );
}
