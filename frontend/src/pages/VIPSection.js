import { Crown, Star, Sparkles, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function VIPSection() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        {/* Hero */}
        <div className="mb-24 text-center max-w-4xl mx-auto" data-testid="vip-hero">
          <Crown className="h-20 w-20 text-primary mx-auto mb-8" />
          <h1 className="text-5xl md:text-7xl font-cinzel font-bold mb-6">
            VIP Exclusive Experience
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Unlock rare fragrances, priority service, and personalized experiences available only to our VIP members.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24" data-testid="vip-benefits">
          {
            [
              {
                icon: Sparkles,
                title: 'Exclusive Fragrances',
                description: 'Access to limited-edition perfumes crafted with the rarest ingredients'
              },
              {
                icon: Star,
                title: 'Priority Support',
                description: 'Dedicated concierge service available 24/7 for all your fragrance needs'
              },
              {
                icon: Gift,
                title: 'Special Offers',
                description: 'Early access to new releases, special discounts, and exclusive gifts'
              }
            ].map((benefit, idx) => (
              <div key={idx} className="glass-card p-8 hover-lift">
                <benefit.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-2xl font-cinzel mb-3">{benefit.title}</h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </div>
            ))
          }
        </div>

        {/* Membership Tiers */}
        <div className="mb-24">
          <h2 className="text-4xl font-cinzel text-center mb-12" data-testid="membership-tiers-title">Membership Tiers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-white/10 p-8 hover:border-primary/30 transition-colors" data-testid="tier-admin">
              <div className="text-center mb-6">
                <Crown className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-cinzel mb-2">Admin Access</h3>
                <p className="text-muted-foreground text-sm">By invitation only</p>
              </div>
              <ul className="space-y-3 text-muted-foreground">
                <li>• Full access to all features</li>
                <li>• Manage products & users</li>
                <li>• Priority everything</li>
              </ul>
            </div>

            <div className="border border-primary/50 p-8 gold-glow" data-testid="tier-subscription">
              <div className="text-center mb-6">
                <Star className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-cinzel mb-2">Subscription VIP</h3>
                <div className="text-3xl font-cinzel text-primary">$99<span className="text-base">/month</span></div>
              </div>
              <ul className="space-y-3 text-muted-foreground mb-6">
                <li>• All exclusive perfumes</li>
                <li>• Priority support</li>
                <li>• 15% discount on all orders</li>
                <li>• Early access to launches</li>
              </ul>
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel" data-testid="subscribe-vip-btn">
                Subscribe Now
              </Button>
            </div>

            <div className="border border-white/10 p-8 hover:border-primary/30 transition-colors" data-testid="tier-points">
              <div className="text-center mb-6">
                <Gift className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-cinzel mb-2">Points-Based</h3>
                <div className="text-3xl font-cinzel text-primary">5000<span className="text-base"> pts</span></div>
              </div>
              <ul className="space-y-3 text-muted-foreground mb-6">
                <li>• Earn points with purchases</li>
                <li>• Unlock VIP at 5000 points</li>
                <li>• Same benefits as subscription</li>
              </ul>
              <Link to="/shop">
                <Button variant="outline" className="w-full border-primary/50 text-primary hover:bg-primary/10 font-cinzel" data-testid="start-earning-btn">
                  Start Earning
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="glass-card p-12 text-center" data-testid="vip-cta">
          <h2 className="text-4xl font-cinzel mb-6">Ready to Elevate Your Experience?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join our VIP community and discover a world of exclusive fragrances and personalized service.
          </p>
          <Link to="/shop">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold tracking-wider uppercase px-10 py-6 text-lg">
              Explore VIP Collection
            </Button>
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default VIPSection;