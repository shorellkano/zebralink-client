import { Link } from 'react-router-dom';
import zebraLinkLogo from '@/assets/zebralink-logo.png';

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr_1fr]">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img
                src={zebraLinkLogo}
                alt="ZebraLink"
                className="w-7 h-7"
              />

              <span className="font-bold text-sm text-foreground">
                ZebraLink
              </span>
            </Link>

            <p className="mt-3 text-xs text-muted-foreground max-w-sm leading-relaxed">
              Digital and NFC business cards for professionals, brands and organisations.
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              One Tap. Infinite Connection.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">
              Explore
            </p>

            <nav className="flex flex-col gap-2.5">
              <Link
                to="/about"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                About
              </Link>

              <Link
                to="/brands"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                For Brands
              </Link>

              <Link
                to="/for-enterprise"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                For Enterprise
              </Link>

              <Link
                to="/press"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Press
              </Link>

              <Link
                to="/contact"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Contact
              </Link>
            </nav>
          </div>

          <div>
            <p className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">
              Resources
            </p>

            <nav className="flex flex-col gap-2.5">
              <Link
                to="/guides/what-is-a-digital-business-card"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                What Is a Digital Business Card?
              </Link>

              <Link
                to="/guides/nfc-business-card-vs-qr-code"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                NFC Business Card vs QR Code
              </Link>

              <Link
                to="/digital-business-card-nigeria"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Digital Business Card Nigeria
              </Link>

              <Link
                to="/nfc-business-card-nigeria"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                NFC Business Card Nigeria
              </Link>

              <Link
                to="/business-card-lead-capture"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Business Card Lead Capture
              </Link>

              <Link
                to="/paper-business-card-alternative"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Paper Business Card Alternative
              </Link>

              <Link
                to="/brands"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Corporate Smart Cards
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © 2026 ZebraLink. All rights reserved.
          </p>

          <nav className="flex items-center gap-4 flex-wrap justify-center">
            <Link
              to="/privacy"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Terms
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
