import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="bg-foreground text-background py-16">
    <div className="container">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <Link to="/" className="flex items-center gap-1 mb-4">
            <span className="text-2xl font-display font-bold">Zayka</span>
            <span className="text-2xl font-display font-bold text-accent">Box</span>
          </Link>
          <p className="text-sm text-background/60 max-w-xs">
            Premium event catering for every occasion. From intimate gatherings to grand celebrations.
          </p>
        </div>
        <div>
          <h4 className="font-display font-bold mb-4">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm text-background/60">
            <Link to="/" className="hover:text-accent transition-colors">Home</Link>
            <Link to="/packages" className="hover:text-accent transition-colors">Packages</Link>
            <Link to="/checkout" className="hover:text-accent transition-colors">Checkout</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold mb-4">Contact</h4>
          <div className="flex flex-col gap-2 text-sm text-background/60">
            <span>hello@zaykabox.com</span>
            <span>+91 98765 43210</span>
            <span>Delhi NCR, India</span>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-background/10 text-center text-sm text-background/40">
        © 2026 ZaykaBox. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
