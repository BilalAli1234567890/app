import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    checkAuth();
    loadCart();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      if (response.status === 200) {
        setUser(response.data);
      }
    } catch (error) {
      // Not authenticated
    }
  };

  const loadCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`, { withCredentials: true });
      const itemCount = response.data.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(itemCount);
    } catch (error) {
      // Ignore
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      localStorage.removeItem('auth_token');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/10" data-testid="navbar">
      <div className="px-6 md:px-12 lg:px-24 py-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3" data-testid="nav-logo">
          <div className="text-2xl font-cinzel text-primary font-bold tracking-wider">L'Essence Noire</div>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link to="/shop" className="text-foreground/80 hover:text-primary transition-colors" data-testid="nav-shop">
            Shop
          </Link>
          <Link to="/custom-builder" className="text-foreground/80 hover:text-primary transition-colors" data-testid="nav-custom">
            Custom Builder
          </Link>
          <Link to="/vip" className="text-foreground/80 hover:text-primary transition-colors flex items-center gap-1" data-testid="nav-vip">
            <Crown className="h-4 w-4" />
            VIP
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost" className="text-foreground hover:text-primary" data-testid="nav-dashboard">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <Button variant="ghost" onClick={handleLogout} className="text-foreground hover:text-primary" data-testid="nav-logout">
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10" data-testid="nav-login">
                Sign In
              </Button>
            </Link>
          )}
          <Link to="/checkout" className="relative" data-testid="nav-cart">
            <Button variant="ghost" className="text-foreground hover:text-primary">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full w-5 h-5 text-xs flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;