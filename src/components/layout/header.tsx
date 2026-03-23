"use client";

import Link from "next/link";
import { useState } from "react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-secondary text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl">🥯</span>
            <span className="font-bold text-xl text-primary font-[family-name:var(--font-display)]">
              Manhattan Bagel
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/menu" className="text-cream hover:text-primary transition-colors">
              Menu
            </Link>
            <Link href="/orders" className="text-cream hover:text-primary transition-colors">
              Orders
            </Link>
            <Link href="/support" className="text-cream hover:text-primary transition-colors">
              Support
            </Link>
            <Link href="/cart" className="relative text-cream hover:text-primary transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
            </Link>
            <Link
              href="/auth/signin"
              className="bg-primary text-secondary px-4 py-2 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            >
              Sign In
            </Link>
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-cream"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/menu" className="block py-2 text-cream hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Menu
            </Link>
            <Link href="/orders" className="block py-2 text-cream hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Orders
            </Link>
            <Link href="/support" className="block py-2 text-cream hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Support
            </Link>
            <Link href="/cart" className="block py-2 text-cream hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Cart
            </Link>
            <Link href="/auth/signin" className="block py-2 text-primary font-semibold" onClick={() => setMobileMenuOpen(false)}>
              Sign In
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
