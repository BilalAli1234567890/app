import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-card border-t border-white/10 py-16 px-6 md:px-12 lg:px-24" data-testid="footer">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
        <div>
          <h3 className="text-2xl font-cinzel text-primary mb-4">L'Essence Noire</h3>
          <p className="text-muted-foreground text-sm">
            Luxury perfumes crafted with AI precision and artisanal excellence.
          </p>
        </div>

        <div>
          <h4 className="font-cinzel text-foreground mb-4">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/shop/spray" className="hover:text-primary transition-colors">Spray Perfumes</Link></li>
            <li><Link to="/shop/rollon" className="hover:text-primary transition-colors">Roll-On Perfumes</Link></li>
            <li><Link to="/custom-builder" className="hover:text-primary transition-colors">Custom Builder</Link></li>
            <li><Link to="/vip" className="hover:text-primary transition-colors">VIP Exclusive</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-cinzel text-foreground mb-4">Account</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/dashboard" className="hover:text-primary transition-colors">My Profile</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary transition-colors">Orders</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary transition-colors">Wishlist</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary transition-colors">Rewards</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-cinzel text-foreground mb-4">Connect</h4>
          <div className="flex gap-4">
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="social-instagram">
              <Instagram className="h-5 w-5" />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="social-facebook">
              <Facebook className="h-5 w-5" />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="social-twitter">
              <Twitter className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-12 pt-8 border-t border-white/10 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} L'Essence Noire. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;