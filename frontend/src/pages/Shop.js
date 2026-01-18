import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Filter, ChevronDown, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Shop() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    intensity: '',
    longevity: '',
    minPrice: '',
    maxPrice: '',
  });

  useEffect(() => {
    loadProducts();
  }, [category, filters]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (filters.intensity) params.append('intensity', filters.intensity);
      if (filters.longevity) params.append('longevity', filters.longevity);
      if (filters.minPrice) params.append('min_price', filters.minPrice);
      if (filters.maxPrice) params.append('max_price', filters.maxPrice);

      const response = await axios.get(`${API}/products?${params.toString()}`);
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product) => {
    try {
      await axios.post(
        `${API}/cart/add`,
        { product_id: product.product_id, quantity: 1 },
        { withCredentials: true }
      );
      toast.success('Added to cart!');
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Please login to add items to cart');
      } else {
        toast.error('Failed to add to cart');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-cinzel font-semibold mb-4" data-testid="shop-title">
            {category ? `${category.charAt(0).toUpperCase() + category.slice(1)} Perfumes` : 'All Perfumes'}
          </h1>
          <p className="text-lg text-muted-foreground">Discover your signature scent</p>
        </div>

        {/* Filters */}
        <div className="mb-12 glass-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4" data-testid="shop-filters">
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Intensity</label>
            <Select value={filters.intensity} onValueChange={(value) => setFilters({ ...filters, intensity: value })}>
              <SelectTrigger className="bg-black/20 border-white/10" data-testid="filter-intensity">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="strong">Strong</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Longevity</label>
            <Select value={filters.longevity} onValueChange={(value) => setFilters({ ...filters, longevity: value })}>
              <SelectTrigger className="bg-black/20 border-white/10" data-testid="filter-longevity">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                <SelectItem value="short">Short (2-4h)</SelectItem>
                <SelectItem value="medium">Medium (4-8h)</SelectItem>
                <SelectItem value="long">Long (8h+)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Min Price</label>
            <input
              type="number"
              placeholder="$0"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="w-full px-4 py-2 bg-black/20 border border-white/10 focus:border-primary focus:ring-1 focus:ring-primary text-white"
              data-testid="filter-min-price"
            />
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Max Price</label>
            <input
              type="number"
              placeholder="$1000"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="w-full px-4 py-2 bg-black/20 border border-white/10 focus:border-primary focus:ring-1 focus:ring-primary text-white"
              data-testid="filter-max-price"
            />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="text-primary text-xl font-cinzel">Loading products...</div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="products-grid">
            {products.map((product) => (
              <div
                key={product.product_id}
                className="group border border-white/5 hover:border-primary/30 transition-all duration-500 hover-lift"
                data-testid={`product-card-${product.product_id}`}
              >
                <Link to={`/product/${product.product_id}`}>
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
                    {product.is_vip_exclusive && (
                      <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 text-xs font-cinzel font-bold">
                        VIP ONLY
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-6">
                  <Link to={`/product/${product.product_id}`}>
                    <h3 className="text-xl font-cinzel mb-2 hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">
                      <span className="block">Intensity: {product.intensity}</span>
                      <span className="block">Longevity: {product.longevity}</span>
                    </div>
                    <div className="text-2xl font-cinzel text-primary">${product.price}</div>
                  </div>

                  <Button
                    onClick={() => addToCart(product)}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel"
                    data-testid={`add-to-cart-${product.product_id}`}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default Shop;
