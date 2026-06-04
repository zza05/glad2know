import React from 'react';
import { Sparkles, User, LogIn, LogOut, Info, Phone, ShieldCheck, ShoppingBag } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  currentUser: UserProfile | null;
  currentAdmin: { fullName: string; email: string; role: string } | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Navbar({
  currentTab,
  setTab,
  currentUser,
  currentAdmin,
  onLogout,
  onOpenLogin
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-rose-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo and Title */}
        <div 
          onClick={() => setTab('catalog')} 
          className="flex cursor-pointer items-center space-x-2 group"
          id="logo-brand-container"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-400 text-white shadow-md shadow-rose-200 transition-transform group-hover:scale-105">
            <Sparkles className="h-5.5 w-5.5" />
          </div>
          <div>
            <h1 className="font-sans text-xl font-extrabold tracking-tight text-gray-900">
              Glad<span className="text-rose-500 font-black">2Know</span>
            </h1>
            <p className="text-[10px] font-mono tracking-widest text-rose-400 capitalize">
              AI Beauty Advisor
            </p>
          </div>
        </div>

        {/* Navigation - Sidetop Bar Horizontal Access */}
        <nav className="hidden md:flex items-center space-x-1" id="main-navigation">
          <button
            onClick={() => setTab('catalog')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              currentTab === 'catalog' 
                ? 'bg-rose-50 text-rose-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Katalog</span>
          </button>

          <button
            onClick={() => setTab('ai_recs')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              currentTab === 'ai_recs' 
                ? 'bg-rose-50 text-rose-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Rekomendasi AI</span>
          </button>

          <button
            onClick={() => setTab('about')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all relative ${
              currentTab === 'about'
                ? 'bg-rose-50 text-rose-600'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Info className="h-4 w-4" />
            <span>Tentang Kami</span>
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
          </button>

          <button
            onClick={() => setTab('contact')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              currentTab === 'contact'
                ? 'bg-rose-50 text-rose-600'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Phone className="h-4 w-4" />
            <span>Kontak</span>
          </button>

          {currentUser && (
            <button
              onClick={() => setTab('profile')}
              className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                currentTab === 'profile'
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <User className="h-4 w-4" />
              <span>Profil Saya</span>
            </button>
          )}

          {currentAdmin && (
            <button
              onClick={() => setTab('admin')}
              className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                currentTab === 'admin'
                  ? 'bg-rose-100 text-rose-700 font-bold'
                  : 'text-rose-600 hover:bg-rose-50'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Admin Panel</span>
            </button>
          )}
        </nav>

        {/* User Actions */}
        <div className="flex items-center space-x-3">
          {currentUser || currentAdmin ? (
            <div className="flex items-center space-x-2">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-gray-800">
                  {currentUser ? currentUser.fullName : currentAdmin?.fullName}
                </p>
                <p className="text-[10px] font-mono text-gray-400">
                  {currentUser ? 'Pengguna' : 'Admin'}
                </p>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center space-x-1 rounded-lg border border-gray-100 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                title="Keluar Akun"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="flex items-center space-x-1.5 rounded-lg bg-rose-400 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-all hover:bg-rose-500 hover:shadow-md"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk / Daftar</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile sidetop bar list */}
      <div className="flex md:hidden border-t border-rose-50 bg-rose-50/50 px-2 py-1 justify-around overflow-x-auto">
        <button
          onClick={() => setTab('catalog')}
          className={`px-2.5 py-1 text-xs font-semibold rounded ${
            currentTab === 'catalog' ? 'text-rose-600 bg-white shadow-xs' : 'text-gray-500'
          }`}
        >
          Katalog
        </button>
        <button
          onClick={() => setTab('ai_recs')}
          className={`px-2.5 py-1 text-xs font-semibold rounded ${
            currentTab === 'ai_recs' ? 'text-rose-600 bg-white shadow-xs' : 'text-gray-500'
          }`}
        >
          Rekomendasi AI
        </button>
        <button
          onClick={() => setTab('about')}
          className={`px-2.5 py-1 text-xs font-semibold rounded relative ${
            currentTab === 'about' ? 'text-rose-600 bg-white shadow-xs' : 'text-gray-500'
          }`}
        >
          <span>Tentang &amp; Code</span>
          <span className="absolute top-0 right-0 flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
          </span>
        </button>
        <button
          onClick={() => setTab('contact')}
          className={`px-2.5 py-1 text-xs font-semibold rounded ${
            currentTab === 'contact' ? 'text-rose-600 bg-white shadow-xs' : 'text-gray-500'
          }`}
        >
          Kontak
        </button>
        {currentUser && (
  <>
    <button
      onClick={() => setTab('dashboard')}
      className={`px-2.5 py-1 text-xs font-semibold rounded ${
        currentTab === 'dashboard'
          ? 'text-rose-600 bg-white shadow-xs'
          : 'text-gray-500'
      }`}
    >
      Dashboard
    </button>

    <button
      onClick={() => setTab('profile')}
      className={`px-2.5 py-1 text-xs font-semibold rounded ${
        currentTab === 'profile'
          ? 'text-rose-600 bg-white shadow-xs'
          : 'text-gray-500'
      }`}
    >
      Profil
    </button>
  </>
)}
        {currentAdmin && (
          <button
            onClick={() => setTab('admin')}
            className={`px-2.5 py-1 text-xs font-semibold rounded ${
              currentTab === 'admin' ? 'bg-rose-100 text-rose-700' : 'text-rose-500'
            }`}
          >
            Admin
          </button>
        )}
      </div>
    </header>
  );
}
