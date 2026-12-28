import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

export function MarketingHeader() {
  const { user, loading } = useAuth();

  return (
    <header className="relative z-10 border-b border-white/15 bg-background text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex shrink-0 items-center gap-2.5 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <img src={zebraLinkLogo} alt="" className="h-9 w-9 object-contain" />
          <span className="text-xl font-extrabold tracking-tight">ZebraLink</span>
        </Link>

        <nav aria-label="Main navigation" className="order-last flex w-full flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-3 text-sm font-medium text-white/90 sm:order-none sm:w-auto sm:border-0 sm:pt-0">
          <a href="/#personal" className="hover:text-primary">Personal</a>
          <Link to="/brands" className="hover:text-primary">Brands</Link>
          <Link to="/for-enterprise" className="hover:text-primary">Enterprise</Link>
          <Link to="/demo" className="hover:text-primary">Live demo</Link>
          {!loading && !user && <Link to="/auth" className="hover:text-primary sm:hidden">Sign in</Link>}
        </nav>

        <div className="flex items-center gap-3">
          {!loading && !user && (
            <Link to="/auth" className="hidden rounded text-sm font-semibold text-white hover:text-primary sm:inline-block">Sign in</Link>
          )}
          <Link
            to={user ? '/my-card' : '/auth?mode=signup'}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-5"
          >
            {user ? 'My card' : 'Get started'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
