import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    try {
      await axios.post(
        `${API}/cart/add`,
        { product_id: product.product_id, quantity },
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

  const addToWishlist = async () => {
    try {
      await axios.post(`${API}/wishlist/add/${product.product_id}`, {}, { withCredentials: true });
      toast.success('Added to wishlist!');
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Please login to add to wishlist');
      } else {
        toast.error('Failed to add to wishlist');
      }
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

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 text-center">
          <p className="text-muted-foreground text-lg">Product not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="aspect-square border border-white/10" data-testid="product-image-container">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Product Details */}
          <div data-testid="product-details">
            {product.is_vip_exclusive && (
              <div className="inline-block bg-primary text-primary-foreground px-4 py-2 text-sm font-cinzel font-bold mb-4">
                VIP EXCLUSIVE
              </div>
            )}
            
            <h1 className="text-4xl md:text-5xl font-cinzel font-semibold mb-4" data-testid="product-name">
              {product.name}
            </h1>
            
            <div className="text-3xl text-primary font-cinzel mb-6" data-testid="product-price">
              ${product.price}
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8" data-testid="product-description">
              {product.description}
            </p>

            {/* Product Info */}
            <div className="grid grid-cols-2 gap-4 mb-8 glass-card p-6">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Intensity</div>
                <div className="font-cinzel capitalize">{product.intensity}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Longevity</div>
                <div className="font-cinzel capitalize">{product.longevity}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Category</div>
                <div className="font-cinzel capitalize">{product.category}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Stock</div>
                <div className="font-cinzel">{product.stock} available</div>
              </div>
            </div>

            {/* Fragrance Notes */}
            <div className="mb-8">
              <h3 className="text-xl font-cinzel mb-4">Fragrance Notes</h3>
              <div className="space-y-4">
                {Object.entries(product.notes).map(([layer, notes]) => (
                  <div key={layer} className="glass-card p-4">
                    <div className="text-sm text-primary font-cinzel uppercase mb-2">{layer} Notes</div>
                    <div className="text-muted-foreground">{notes.join(', ')}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-white/10">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-white/5 transition-colors"
                  data-testid="quantity-decrease"
                >
                  -
                </button>
                <div className="px-6 py-3 font-cinzel" data-testid="quantity-display">{quantity}</div>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="px-4 py-3 hover:bg-white/5 transition-colors"
                  data-testid="quantity-increase"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={addToCart}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold tracking-wider uppercase py-6"
                data-testid="add-to-cart-btn"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
              <Button
                onClick={addToWishlist}
                variant="outline"
                className="border-primary/50 text-primary hover:bg-primary/10 py-6 px-6"
                data-testid="add-to-wishlist-btn"
              >
                <Heart className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ProductDetail;
