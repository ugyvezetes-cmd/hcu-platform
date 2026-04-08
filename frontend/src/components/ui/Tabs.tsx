'use client';

import { ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';

interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  icon?: ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  className?: string;
  variant?: 'underline' | 'pills';
}

export const Tabs = ({
  tabs,
  defaultTab,
  onChange,
  className,
  variant = 'underline',
}: TabsProps) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Tab Navigation */}
      <div
        className={cn(
          'flex',
          variant === 'underline'
            ? 'border-b border-gray-200 gap-8'
            : 'gap-2 mb-4'
        )}
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 font-medium text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-hcu-primary focus:ring-offset-2 rounded',
              variant === 'underline'
                ? activeTab === tab.id
                  ? 'text-hcu-primary border-b-2 border-hcu-primary'
                  : 'text-gray-600 hover:text-gray-900'
                : activeTab === tab.id
                  ? 'bg-hcu-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`tabpanel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          className={cn(
            activeTab === tab.id ? 'block' : 'hidden'
          )}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
};
