import { Link } from 'react-router-dom';
import { Sparkles, Droplet, Crown, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function Homepage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-start px-6 md:px-12 lg:px-24" data-testid="hero-section">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1760860992203-85ca32536788?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBwZXJmdW1lJTIwYm90dGxlJTIwY2luZW1hdGljJTIwbGlnaHRpbmclMjBkYXJrJTIwYmFja2dyb3VuZHxlbnwwfHx8fDE3Njg3Mjg1Nzd8MA&ixlib=rb-4.1.0&q=85)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl animate-fade-in">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6 font-manrope" data-testid="hero-tagline">
            L'Essence Noire
          </p>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-none mb-8 font-cinzel text-glow" data-testid="hero-title">
            Craft Your
            <br />
            Signature Scent
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-muted-foreground mb-12 max-w-xl" data-testid="hero-description">
            Discover luxury fragrances or create a bespoke perfume tailored to your essence. Powered by AI, perfected by artistry.
          </p>
          <div className="flex gap-6 flex-wrap">
            <Link to="/custom-builder">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold tracking-wider uppercase px-8 py-6 transition-all duration-300" data-testid="cta-custom-builder">
                <Wand2 className="mr-2 h-5 w-5" />
                Create Custom Perfume
              </Button>
            </Link>
            <Link to="/shop">
              <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-cinzel tracking-wider uppercase px-8 py-6" data-testid="cta-shop">
                Explore Collection
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24" data-testid="categories-section">
        <div className="mb-16">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight font-cinzel mb-4" data-testid="categories-title">Our Collections</h2>
          <p className="text-lg text-muted-foreground">Discover perfumes crafted for every moment</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              id: 'spray',
              title: 'Spray Perfumes',
              description: 'Luxurious spray perfumes with lasting fragrance',
              image: 'https://images.unsplash.com/photo-1672848700906-2b8ca62639e4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwyfHxwZXJmdW1lJTIwaW5ncmVkaWVudHMlMjByb3NlJTIwb3VkJTIwc2FuZGFsd29vZCUyMGFydGlzdGljfGVufDB8fHx8MTc2ODcyODU3OXww&ixlib=rb-4.1.0&q=85',
              icon: Sparkles,
            },
            {
              id: 'rollon',
              title: 'Roll-On Perfumes',
              description: 'Convenient roll-on perfumes for on-the-go',
              image: 'https://images.unsplash.com/photo-1737424065216-bc51dd626175?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODF8MHwxfHNlYXJjaHwzfHxlbXB0eSUyMGx1eHVyeSUyMHBlcmZ1bWUlMjBib3R0bGUlMjBnbGFzcyUyMHNpbGhvdWV0dGV8ZW58MHx8fHwxNzY4NzI4NTkyfDA&ixlib=rb-4.1.0&q=85',
              icon: Droplet,
            },
            {
              id: 'vip',
              title: 'VIP Exclusive',
              description: 'Rare, exclusive fragrances for VIP members only',
              image: 'https://images.unsplash.com/photo-1765229281761-3d51c3c7a8fe?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjB2aXAlMjBwYXJ0eSUyMG5pZ2h0JTIwZmFzaGlvbiUyMGVsZWdhbnR8ZW58MHx8fHwxNzY4NzI4NTk5fDA&ixlib=rb-4.1.0&q=85',
              icon: Crown,
            },
          ].map((category) => (
            <Link
              key={category.id}
              to={category.id === 'vip' ? '/vip' : `/shop/${category.id}`}
              data-testid={`category-card-${category.id}`}
            >
              <div className="group relative overflow-hidden bg-transparent border border-white/5 hover:border-primary/30 transition-all duration-500 hover-lift">
                <div className="aspect-square relative overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
                  <category.icon className="absolute top-6 right-6 h-8 w-8 text-primary opacity-70" />
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-medium font-cinzel mb-2 tracking-wide">{category.title}</h3>
                  <p className="text-muted-foreground">{category.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Custom Builder CTA */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 glass-card mx-6 md:mx-12 lg:mx-24 mb-24" data-testid="custom-cta-section">
        <div className="max-w-4xl mx-auto text-center">
          <Wand2 className="h-16 w-16 text-primary mx-auto mb-8" />
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight font-cinzel mb-6">Create Your Own Perfume</h2>
          <p className="text-lg md:text-xl leading-relaxed text-muted-foreground mb-12">
            Our AI-powered custom perfume builder helps you design a unique fragrance. Choose your bottle, select premium notes, and let our master perfumer AI guide your creation.
          </p>
          <Link to="/custom-builder">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold tracking-wider uppercase px-10 py-6 text-lg" data-testid="start-custom-builder-btn">
              Start Creating
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Homepage;