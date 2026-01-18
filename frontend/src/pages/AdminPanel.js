import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import axios from 'axios';
import { toast } from 'sonner';
import { Users, Package, Grid, Crown } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        axios.get(`${API}/admin/users`, { withCredentials: true }),
        axios.get(`${API}/products`, { withCredentials: true }),
        axios.get(`${API}/admin/orders`, { withCredentials: true }),
      ]);

      setUsers(usersRes.data);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const toggleVIPStatus = async (userId, currentStatus) => {
    try {
      await axios.put(
        `${API}/profile/vip-status`,
        {
          user_id: userId,
          vip_status: !currentStatus,
          vip_type: !currentStatus ? 'admin' : null,
        },
        { withCredentials: true }
      );
      toast.success('VIP status updated');
      loadAdminData();
    } catch (error) {
      toast.error('Failed to update VIP status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 text-center">
          <div className="text-primary text-xl font-cinzel">Loading admin panel...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="mb-12">
          <h1 className="text-4xl font-cinzel mb-2" data-testid="admin-title">Admin Panel</h1>
          <p className="text-muted-foreground">Manage users, products, and orders</p>
        </div>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="glass-card mb-8 p-2 grid grid-cols-3 gap-2">
            <TabsTrigger value="users" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="admin-tab-users">
              <Users className="h-4 w-4 mr-2" />
              Users ({users.length})
            </TabsTrigger>
            <TabsTrigger value="products" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="admin-tab-products">
              <Package className="h-4 w-4 mr-2" />
              Products ({products.length})
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="admin-tab-orders">
              <Grid className="h-4 w-4 mr-2" />
              Orders ({orders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" data-testid="admin-users-content">
            <div className="glass-card p-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 font-cinzel">Name</th>
                    <th className="text-left py-4 font-cinzel">Email</th>
                    <th className="text-left py-4 font-cinzel">VIP Status</th>
                    <th className="text-left py-4 font-cinzel">Reward Points</th>
                    <th className="text-left py-4 font-cinzel">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.user_id} className="border-b border-white/5" data-testid={`admin-user-${user.user_id}`}>
                      <td className="py-4">{user.name}</td>
                      <td className="py-4 text-muted-foreground">{user.email}</td>
                      <td className="py-4">
                        {user.vip_status ? (
                          <span className="inline-flex items-center gap-1 text-primary">
                            <Crown className="h-4 w-4" />
                            VIP
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Regular</span>
                        )}
                      </td>
                      <td className="py-4 font-cinzel">{user.reward_points}</td>
                      <td className="py-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleVIPStatus(user.user_id, user.vip_status)}
                          className="border-primary/50 text-primary hover:bg-primary/10"
                          data-testid={`toggle-vip-${user.user_id}`}
                        >
                          {user.vip_status ? 'Remove VIP' : 'Make VIP'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="products" data-testid="admin-products-content">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product.product_id} className="glass-card p-6" data-testid={`admin-product-${product.product_id}`}>
                  <div className="aspect-square mb-4 relative overflow-hidden">
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-cinzel text-lg mb-2">{product.name}</h3>
                  <div className="flex justify-between items-center">
                    <span className="text-primary font-cinzel">${product.price}</span>
                    <span className="text-muted-foreground text-sm">Stock: {product.stock}</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="orders" data-testid="admin-orders-content">
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.order_id} className="glass-card p-6" data-testid={`admin-order-${order.order_id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-cinzel text-lg mb-1">Order #{order.order_id}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-muted-foreground mt-2">
                        User: {order.user_id}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-cinzel text-primary mb-2">${order.total}</div>
                      <div className="inline-block px-3 py-1 bg-primary/20 text-primary text-sm font-cinzel capitalize">
                        {order.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}

export default AdminPanel;