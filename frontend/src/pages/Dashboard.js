import { useState, useEffect } from 'react';
import { Package, Heart, Star, MapPin, User, ShoppingBag, Crown } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import axios from 'axios';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Dashboard() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customPerfumes, setCustomPerfumes] = useState([]);
  const [wishlist, setWishlist] = useState({ products: [] });
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [profileRes, ordersRes, customRes, wishlistRes, addressesRes] = await Promise.all([
        axios.get(`${API}/profile`, { withCredentials: true }),
        axios.get(`${API}/orders`, { withCredentials: true }),
        axios.get(`${API}/custom-perfume`, { withCredentials: true }),
        axios.get(`${API}/wishlist`, { withCredentials: true }),
        axios.get(`${API}/addresses`, { withCredentials: true }),
      ]);

      setUser(profileRes.data);
      setOrders(ordersRes.data);
      setCustomPerfumes(customRes.data);
      setWishlist(wishlistRes.data);
      setAddresses(addressesRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 text-center">
          <div className="text-primary text-xl font-cinzel">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        {/* Profile Header */}
        <div className="glass-card p-8 mb-12" data-testid="profile-header">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-primary/20 flex items-center justify-center text-3xl font-cinzel text-primary">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-cinzel mb-2" data-testid="user-name">{user?.name}</h1>
              <p className="text-muted-foreground" data-testid="user-email">{user?.email}</p>
              {user?.vip_status && (
                <div className="mt-2 inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-1 text-sm font-cinzel" data-testid="vip-badge">
                  <Crown className="h-4 w-4" />
                  VIP Member
                </div>
              )}
            </div>
            <div className="text-center">
              <div className="text-4xl font-cinzel text-primary" data-testid="reward-points">{user?.reward_points || 0}</div>
              <div className="text-sm text-muted-foreground">Reward Points</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="glass-card mb-8 p-2 grid grid-cols-4 gap-2">
            <TabsTrigger value="orders" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-orders">
              <Package className="h-4 w-4 mr-2" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="custom" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-custom">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Custom Perfumes
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-wishlist">
              <Heart className="h-4 w-4 mr-2" />
              Wishlist
            </TabsTrigger>
            <TabsTrigger value="addresses" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-addresses">
              <MapPin className="h-4 w-4 mr-2" />
              Addresses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" data-testid="orders-content">
            {orders.length === 0 ? (
              <div className="text-center py-20 glass-card">
                <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No orders yet</p>
                <Link to="/shop">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Start Shopping</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.order_id} className="glass-card p-6" data-testid={`order-${order.order_id}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-cinzel text-lg mb-1">Order #{order.order_id}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-cinzel text-primary">${order.total}</div>
                        <div className="text-sm text-muted-foreground capitalize">{order.status}</div>
                      </div>
                    </div>
                    <div className="border-t border-white/10 pt-4">
                      <div className="text-sm text-muted-foreground">{order.items.length} item(s)</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="custom" data-testid="custom-content">
            {customPerfumes.length === 0 ? (
              <div className="text-center py-20 glass-card">
                <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No custom perfumes created yet</p>
                <Link to="/custom-builder">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Create Custom Perfume</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customPerfumes.map((perfume) => (
                  <div key={perfume.custom_id} className="glass-card p-6" data-testid={`custom-${perfume.custom_id}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="font-cinzel text-xl">{perfume.label_text}</div>
                      <div className="text-xl font-cinzel text-primary">${perfume.price}</div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div><span className="text-muted-foreground">Bottle:</span> {perfume.bottle_shape} - {perfume.bottle_color}</div>
                      <div><span className="text-muted-foreground">Score:</span> {perfume.ml_score}/100</div>
                      <div><span className="text-muted-foreground">Status:</span> <span className="capitalize">{perfume.status}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="wishlist" data-testid="wishlist-content">
            {wishlist.products.length === 0 ? (
              <div className="text-center py-20 glass-card">
                <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Your wishlist is empty</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {wishlist.products.map((product) => (
                  <Link key={product.product_id} to={`/product/${product.product_id}`}>
                    <div className="border border-white/5 hover:border-primary/30 transition-colors hover-lift" data-testid={`wishlist-${product.product_id}`}>
                      <div className="aspect-square relative overflow-hidden">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4">
                        <h3 className="font-cinzel mb-2">{product.name}</h3>
                        <div className="text-primary font-cinzel">${product.price}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="addresses" data-testid="addresses-content">
            {addresses.length === 0 ? (
              <div className="text-center py-20 glass-card">
                <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No saved addresses</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addresses.map((address) => (
                  <div key={address.address_id} className="glass-card p-6" data-testid={`address-${address.address_id}`}>
                    <div className="font-cinzel text-lg mb-3">{address.label}</div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div>{address.street}</div>
                      <div>{address.city}, {address.state} {address.zip_code}</div>
                      <div>{address.country}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}

export default Dashboard;