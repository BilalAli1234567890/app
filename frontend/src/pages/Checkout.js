import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import axios from 'axios';
import { toast } from 'sonner';
import { ShoppingCart, Trash2, CheckCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Checkout({ successMode = false }) {
  const [searchParams] = useSearchParams();
  const [cart, setCart] = useState({ items: [] });
  const [step, setStep] = useState(successMode ? 4 : 1);
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'USA',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  useEffect(() => {
    if (successMode) {
      const sessionId = searchParams.get('session_id');
      if (sessionId) {
        pollPaymentStatus(sessionId);
      }
    } else {
      loadCart();
    }
  }, [successMode]);

  const loadCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`, { withCredentials: true });
      setCart(response.data);
    } catch (error) {
      toast.error('Failed to load cart');
    }
  };

  const removeFromCart = async (productId) => {
    // Simplified - would need proper API
    toast.info('Item removal not yet implemented');
  };

  const calculateTotal = () => {
    // Simplified calculation
    return cart.items.reduce((sum, item) => sum + item.quantity * 100, 0); // Placeholder
  };

  const pollPaymentStatus = async (sessionId, attempts = 0) => {
    const maxAttempts = 5;
    if (attempts >= maxAttempts) {
      setPaymentStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(`${API}/checkout/status/${sessionId}`);
      const status = response.data;

      if (status.payment_status === 'paid') {
        setPaymentStatus('success');
        toast.success('Payment successful!');
      } else if (status.status === 'expired') {
        setPaymentStatus('failed');
        toast.error('Payment session expired');
      } else {
        setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), 2000);
      }
    } catch (error) {
      toast.error('Error checking payment status');
      setPaymentStatus('failed');
    }
  };

  const handleCreateOrder = async () => {
    setLoading(true);
    try {
      // Create order
      const orderResponse = await axios.post(
        `${API}/orders`,
        {
          items: cart.items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            price: 100, // Placeholder
          })),
          shipping_address: shippingAddress,
        },
        { withCredentials: true }
      );

      const orderId = orderResponse.data.order_id;
      const total = calculateTotal();

      // Create Stripe checkout session
      const checkoutResponse = await axios.post(
        `${API}/checkout/create-session`,
        {
          amount: total,
          order_id: orderId,
          host_url: window.location.origin,
        },
        { withCredentials: true }
      );

      // Redirect to Stripe
      window.location.href = checkoutResponse.data.url;
    } catch (error) {
      toast.error('Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    if (successMode) {
      return (
        <div className="text-center py-20" data-testid="checkout-success">
          <CheckCircle className="h-24 w-24 text-primary mx-auto mb-8" />
          <h2 className="text-4xl font-cinzel mb-4">Order Complete!</h2>
          <p className="text-lg text-muted-foreground mb-8">
            {paymentStatus === 'success'
              ? 'Your payment was successful and your order is being processed.'
              : 'Checking payment status...'}
          </p>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => (window.location.href = '/dashboard')} className="bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel">
              View Orders
            </Button>
            <Button onClick={() => (window.location.href = '/shop')} variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-cinzel">
              Continue Shopping
            </Button>
          </div>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <div data-testid="checkout-cart">
            <h2 className="text-3xl font-cinzel mb-8">Shopping Cart</h2>
            {cart.items.length === 0 ? (
              <div className="text-center py-20 glass-card">
                <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Your cart is empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.items.map((item, idx) => (
                  <div key={idx} className="glass-card p-6 flex items-center gap-6" data-testid={`cart-item-${idx}`}>
                    <div className="flex-1">
                      <div className="font-cinzel text-lg mb-2">Product {item.product_id}</div>
                      <div className="text-muted-foreground">Quantity: {item.quantity}</div>
                    </div>
                    <div className="text-2xl font-cinzel text-primary">$100</div>
                    <Button variant="ghost" onClick={() => removeFromCart(item.product_id)} data-testid={`remove-item-${idx}`}>
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div data-testid="checkout-shipping">
            <h2 className="text-3xl font-cinzel mb-8">Shipping Address</h2>
            <div className="glass-card p-8 space-y-6">
              <div>
                <Label htmlFor="street">Street Address</Label>
                <Input
                  id="street"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  className="mt-2 bg-black/20 border-white/10"
                  data-testid="shipping-street"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    className="mt-2 bg-black/20 border-white/10"
                    data-testid="shipping-city"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    className="mt-2 bg-black/20 border-white/10"
                    data-testid="shipping-state"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input
                    id="zip"
                    value={shippingAddress.zip_code}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, zip_code: e.target.value })}
                    className="mt-2 bg-black/20 border-white/10"
                    data-testid="shipping-zip"
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                    className="mt-2 bg-black/20 border-white/10"
                    data-testid="shipping-country"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div data-testid="checkout-review">
            <h2 className="text-3xl font-cinzel mb-8">Review & Pay</h2>
            <div className="glass-card p-8 space-y-6">
              <div>
                <h3 className="font-cinzel text-xl mb-4">Order Summary</h3>
                <div className="space-y-2 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${calculateTotal()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>$10</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-foreground font-cinzel text-xl">
                    <span>Total:</span>
                    <span className="text-primary">${calculateTotal() + 10}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-cinzel text-xl mb-4">Shipping Address</h3>
                <div className="text-muted-foreground">
                  <div>{shippingAddress.street}</div>
                  <div>
                    {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip_code}
                  </div>
                  <div>{shippingAddress.country}</div>
                </div>
              </div>

              <Button
                onClick={handleCreateOrder}
                disabled={loading}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold tracking-wider uppercase py-6"
                data-testid="proceed-to-payment-btn"
              >
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-4xl mx-auto">
          {!successMode && (
            <div className="mb-12" data-testid="checkout-progress">
              <div className="flex justify-between mb-4">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`flex items-center justify-center w-12 h-12 border-2 font-cinzel font-bold ${
                      s === step
                        ? 'border-primary text-primary'
                        : s < step
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-white/10 text-muted-foreground'
                    }`}
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {renderStep()}

          {!successMode && (
            <div className="mt-12 flex justify-between">
              <Button
                onClick={() => setStep(Math.max(1, step - 1))}
                disabled={step === 1}
                variant="outline"
                className="border-white/10 hover:bg-white/5"
                data-testid="checkout-back-btn"
              >
                Back
              </Button>
              {step < 3 && (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={step === 1 && cart.items.length === 0}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="checkout-next-btn"
                >
                  Continue
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Checkout;