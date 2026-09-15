import { Link } from 'react-router-dom';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src={zebraLinkLogo} alt="ZebraLink" className="w-6 h-6" />
            <span className="font-bold text-sm text-foreground">ZebraLink</span>
          </Link>
          <nav className="flex items-center gap-5 flex-wrap justify-center">
            <Link to="/about" className="text-xs text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link to="/brands" className="text-xs text-muted-foreground hover:text-foreground transition-colors">For Brands</Link>
            <Link to="/press" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Press</Link>
            <Link to="/contact" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
            <Link to="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</Link>
          </nav>
          <p className="text-xs text-muted-foreground">One Tap. Infinite Connection.</p>
        </div>
      </div>
    </footer>
  );
}
