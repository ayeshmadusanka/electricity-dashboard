'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Zap, Menu, X, Home, ChevronRight, Target } from 'lucide-react';
import { useState } from 'react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home, description: 'Overview & Statistics' },
  { name: 'Cross-Sectional Analysis', href: '/cross-sectional', icon: Target, description: 'Advanced R² Analysis' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-gray-200/50 hover:bg-white transition-all duration-200"
        >
          {isOpen ? <X className="h-5 w-5 text-gray-700" /> : <Menu className="h-5 w-5 text-gray-700" />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30 animate-fade-in"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-200/50 transform transition-all duration-300 ease-in-out shadow-xl
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:inset-0 lg:bg-white lg:shadow-none
        `}
      >
        <div className="flex flex-col h-full animate-slide-in">
          {/* Logo/Header */}
          <div className="flex items-center h-20 px-6 border-b border-gray-200/50 bg-white">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                ElectriDash
              </span>
              <p className="text-xs text-gray-500 font-medium">Analytics Platform</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8 space-y-3">
            <div className="mb-6">
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Analytics
              </h3>
            </div>
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    group flex items-center justify-between px-4 py-3.5 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden
                    ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-sm border border-blue-200/50'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
                    }
                  `}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center">
                    <div className={`
                      flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200
                      ${isActive 
                        ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md' 
                        : 'bg-gray-100 group-hover:bg-gray-200'
                      }
                    `}>
                      <item.icon
                        className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'}`}
                      />
                    </div>
                    <div className="ml-4">
                      <p className={`font-medium ${isActive ? 'text-blue-700' : 'text-gray-700'}`}>
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight 
                    className={`h-4 w-4 transition-all duration-200 ${
                      isActive ? 'text-blue-500 opacity-100' : 'text-gray-400 opacity-0 group-hover:opacity-100'
                    }`} 
                  />
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/5 rounded-xl" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200/50 bg-white">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200/50">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-gray-700">Data Overview</h4>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Companies</span>
                  <span className="font-semibold text-gray-800">22</span>
                </div>
                <div className="flex justify-between">
                  <span>Records</span>
                  <span className="font-semibold text-gray-800">264</span>
                </div>
                <div className="flex justify-between">
                  <span>Version</span>
                  <span className="font-semibold text-blue-600">v2.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}