import Link from "next/link";
import { STORE_INFO } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-secondary text-cream mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-primary font-bold text-xl font-[family-name:var(--font-display)] mb-4">
              🥯 {STORE_INFO.name}
            </h3>
            <p className="text-sm text-cream/80">{STORE_INFO.tagline}</p>
            <p className="text-sm text-cream/80 mt-2">{STORE_INFO.address}</p>
            <p className="text-sm text-cream/80">{STORE_INFO.phone}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-primary font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/menu" className="hover:text-primary transition-colors">Menu</Link></li>
              <li><Link href="/menu/catering" className="hover:text-primary transition-colors">Catering</Link></li>
              <li><Link href="/orders" className="hover:text-primary transition-colors">Order History</Link></li>
              <li><Link href="/support" className="hover:text-primary transition-colors">FAQ & Support</Link></li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="text-primary font-semibold mb-4">Store Hours</h4>
            <ul className="space-y-2 text-sm">
              <li>Mon-Fri: {STORE_INFO.hours.weekday}</li>
              <li>Saturday: {STORE_INFO.hours.saturday}</li>
              <li>Sunday: {STORE_INFO.hours.sunday}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-cream/20 mt-8 pt-8 text-center text-sm text-cream/60">
          <p>&copy; {new Date().getFullYear()} {STORE_INFO.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
