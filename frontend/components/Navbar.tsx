'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutDashboard, ListTodo, Shield, Image, FileText, Wallet } from 'lucide-react';
import { WalletOptions } from '@/app/WalletOptions';
import { Button } from './ui/button';

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/tasks', label: 'Tasks', icon: ListTodo },
    { href: '/submissions', label: 'Submissions', icon: FileText },
    { href: '/gallery', label: 'Gallery', icon: Image },
    { href: '/admin', label: 'Admin', icon: Shield },
  ];

  return (
    <nav className="border-b border-gray-800 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-white text-xl font-bold">
              Identity Portal
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex space-x-4">
              {links.slice(1).map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-400 hover:bg-gray-900 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
            
            <WalletOptions>
              <Button 
                variant="outline" 
                size="sm" 
                className="border-gray-700 text-white hover:bg-gray-800 hover:text-white"
              >
                <Wallet className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Connect</span>
              </Button>
            </WalletOptions>
          </div>
        </div>
      </div>
    </nav>
  );
}
