import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import axios from 'axios';
import { toast } from 'sonner';
import { ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BOTTLE_SHAPES = ['Classic', 'Modern', 'Vintage', 'Geometric'];
const BOTTLE_COLORS = ['Clear', 'Amber', 'Obsidian', 'Rose Gold', 'Emerald'];
const PACKAGING_TYPES = ['Minimal Box', 'Luxury Box', 'Velvet Pouch', 'Wooden Case'];

const FRAGRANCE_NOTES = {
  top: ['Bergamot', 'Lemon', 'Orange', 'Lavender', 'Mint', 'Sage', 'Cardamom', 'Pink Pepper'],
  middle: ['Rose', 'Jasmine', 'Iris', 'Geranium', 'Ylang Ylang', 'Neroli', 'Lavender', 'Violet'],
  base: ['Oud', 'Sandalwood', 'Cedarwood', 'Amber', 'Musk', 'Vanilla', 'Patchouli', 'Leather', 'Tobacco']
};

function CustomBuilder() {
  const [step, setStep] = useState(1);
  const [builderData, setBuilderData] = useState({
    bottleShape: '',
    bottleColor: '',
    fragranceNotes: { top: [], middle: [], base: [] },
    labelText: '',
    packagingType: '',
  });
  const [mlRecommendation, setMlRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleNoteToggle = (layer, note) => {
    const currentNotes = builderData.fragranceNotes[layer];
    const updated = currentNotes.includes(note)
      ? currentNotes.filter((n) => n !== note)
      : [...currentNotes, note];
    
    setBuilderData({
      ...builderData,
      fragranceNotes: { ...builderData.fragranceNotes, [layer]: updated }
    });
  };

  const getMlRecommendation = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/custom-perfume/recommend`, builderData.fragranceNotes);
      setMlRecommendation(response.data);
      toast.success('AI recommendation generated!');
    } catch (error) {
      toast.error('Failed to get recommendation');
    } finally {
      setLoading(false);
    }
  };

  const saveCustomPerfume = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${API}/custom-perfume`,
        {
          bottle_shape: builderData.bottleShape,
          bottle_color: builderData.bottleColor,
          fragrance_notes: builderData.fragranceNotes,
          label_text: builderData.labelText,
          packaging_type: builderData.packagingType,
        },
        { withCredentials: true }
      );
      toast.success('Custom perfume saved!');
      // Optionally redirect to dashboard
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Please login to save custom perfumes');
      } else {
        toast.error('Failed to save perfume');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="animate-fade-in" data-testid="builder-step-1">
            <h2 className="text-3xl font-cinzel mb-6">Choose Your Bottle</h2>
            <p className="text-muted-foreground mb-8">Select the shape and color of your perfume bottle</p>
            
            <div className="mb-8">
              <h3 className="text-xl font-cinzel mb-4">Bottle Shape</h3>
              <RadioGroup value={builderData.bottleShape} onValueChange={(value) => setBuilderData({ ...builderData, bottleShape: value })}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {BOTTLE_SHAPES.map((shape) => (
                    <div key={shape} className="glass-card p-6 cursor-pointer hover:border-primary/50 border border-white/10 transition-colors">
                      <RadioGroupItem value={shape} id={shape} className="sr-only" />
                      <Label htmlFor={shape} className="cursor-pointer block text-center" data-testid={`bottle-shape-${shape}`}>
                        <div className="text-4xl mb-2">▣</div>
                        <div className="font-cinzel">{shape}</div>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-xl font-cinzel mb-4">Bottle Color</h3>
              <RadioGroup value={builderData.bottleColor} onValueChange={(value) => setBuilderData({ ...builderData, bottleColor: value })}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {BOTTLE_COLORS.map((color) => (
                    <div key={color} className="glass-card p-6 cursor-pointer hover:border-primary/50 border border-white/10 transition-colors">
                      <RadioGroupItem value={color} id={color} className="sr-only" />
                      <Label htmlFor={color} className="cursor-pointer block text-center" data-testid={`bottle-color-${color}`}>
                        <div className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-white/20" style={{ background: color.toLowerCase() === 'clear' ? 'transparent' : color.toLowerCase().replace(' ', '') }}></div>
                        <div className="font-cinzel text-sm">{color}</div>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="animate-fade-in" data-testid="builder-step-2">
            <h2 className="text-3xl font-cinzel mb-6">Select Fragrance Notes</h2>
            <p className="text-muted-foreground mb-8">Choose your preferred notes for each layer</p>
            
            {Object.entries(FRAGRANCE_NOTES).map(([layer, notes]) => (
              <div key={layer} className="mb-8">
                <h3 className="text-xl font-cinzel mb-4 capitalize">{layer} Notes</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {notes.map((note) => (
                    <div
                      key={note}
                      onClick={() => handleNoteToggle(layer, note)}
                      className={`glass-card p-4 cursor-pointer border transition-all ${
                        builderData.fragranceNotes[layer].includes(note)
                          ? 'border-primary bg-primary/10'
                          : 'border-white/10 hover:border-white/20'
                      }`}
                      data-testid={`note-${layer}-${note}`}
                    >
                      <div className="flex items-center gap-2">
                        <Checkbox checked={builderData.fragranceNotes[layer].includes(note)} />
                        <span className="font-cinzel text-sm">{note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case 3:
        return (
          <div className="animate-fade-in" data-testid="builder-step-3">
            <h2 className="text-3xl font-cinzel mb-6">AI Recommendation</h2>
            <p className="text-muted-foreground mb-8">Let our AI analyze your selection and provide expert recommendations</p>
            
            {!mlRecommendation ? (
              <div className="text-center py-12">
                <Button
                  onClick={getMlRecommendation}
                  disabled={loading}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold px-8 py-6"
                  data-testid="get-recommendation-btn"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  {loading ? 'Analyzing...' : 'Get AI Recommendation'}
                </Button>
              </div>
            ) : (
              <div className="glass-card p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-cinzel text-primary mb-2">Perfect Blend Score</h3>
                  <div className="text-5xl font-cinzel">85<span className="text-2xl">/100</span></div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-cinzel text-lg mb-2">Harmony Analysis</h4>
                    <p className="text-muted-foreground">{mlRecommendation.recommendation}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-cinzel text-lg mb-2">Your Selected Notes</h4>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(builderData.fragranceNotes).map(([layer, notes]) => 
                        notes.map((note) => (
                          <span key={note} className="bg-primary/20 text-primary px-3 py-1 text-sm font-cinzel">
                            {note}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 4:
        return (
          <div className="animate-fade-in" data-testid="builder-step-4">
            <h2 className="text-3xl font-cinzel mb-6">Label & Packaging</h2>
            <p className="text-muted-foreground mb-8">Personalize your perfume with a custom label and packaging</p>
            
            <div className="space-y-8">
              <div>
                <Label htmlFor="labelText" className="text-foreground text-lg font-cinzel mb-3 block">Label Text</Label>
                <Input
                  id="labelText"
                  value={builderData.labelText}
                  onChange={(e) => setBuilderData({ ...builderData, labelText: e.target.value })}
                  placeholder="My Signature Scent"
                  className="bg-black/20 border-white/10 focus:border-primary text-lg py-6"
                  maxLength={30}
                  data-testid="label-text-input"
                />
                <p className="text-sm text-muted-foreground mt-2">{builderData.labelText.length}/30 characters</p>
              </div>

              <div>
                <h3 className="text-xl font-cinzel mb-4">Packaging Type</h3>
                <RadioGroup value={builderData.packagingType} onValueChange={(value) => setBuilderData({ ...builderData, packagingType: value })}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {PACKAGING_TYPES.map((pkg) => (
                      <div key={pkg} className="glass-card p-6 cursor-pointer hover:border-primary/50 border border-white/10 transition-colors">
                        <RadioGroupItem value={pkg} id={pkg} className="sr-only" />
                        <Label htmlFor={pkg} className="cursor-pointer" data-testid={`packaging-${pkg}`}>
                          <div className="font-cinzel text-lg">{pkg}</div>
                          <div className="text-sm text-muted-foreground mt-1">Premium {pkg.toLowerCase()} presentation</div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="animate-fade-in" data-testid="builder-step-5">
            <h2 className="text-3xl font-cinzel mb-6">Review Your Creation</h2>
            <p className="text-muted-foreground mb-8">Review and save your custom perfume</p>
            
            <div className="glass-card p-8 space-y-6">
              <div>
                <h3 className="font-cinzel text-lg mb-2">Bottle</h3>
                <p className="text-muted-foreground">{builderData.bottleShape} - {builderData.bottleColor}</p>
              </div>

              <div>
                <h3 className="font-cinzel text-lg mb-2">Fragrance Notes</h3>
                {Object.entries(builderData.fragranceNotes).map(([layer, notes]) => (
                  <div key={layer} className="mb-2">
                    <span className="text-primary capitalize">{layer}: </span>
                    <span className="text-muted-foreground">{notes.join(', ')}</span>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-cinzel text-lg mb-2">Label</h3>
                <p className="text-muted-foreground">{builderData.labelText}</p>
              </div>

              <div>
                <h3 className="font-cinzel text-lg mb-2">Packaging</h3>
                <p className="text-muted-foreground">{builderData.packagingType}</p>
              </div>

              <div className="pt-6 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-cinzel">Estimated Price</span>
                  <span className="text-3xl font-cinzel text-primary">$250</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-4">
              <Button
                onClick={saveCustomPerfume}
                disabled={loading}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-cinzel font-bold tracking-wider uppercase py-6"
                data-testid="save-custom-perfume-btn"
              >
                {loading ? 'Saving...' : 'Save Custom Perfume'}
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return builderData.bottleShape && builderData.bottleColor;
      case 2:
        return Object.values(builderData.fragranceNotes).every((notes) => notes.length > 0);
      case 3:
        return mlRecommendation !== null;
      case 4:
        return builderData.labelText && builderData.packagingType;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-5xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-12" data-testid="builder-progress">
            <div className="flex justify-between mb-4">
              {[1, 2, 3, 4, 5].map((s) => (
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
            <div className="h-2 bg-white/10 relative">
              <div
                className="absolute top-0 left-0 h-full bg-primary transition-all duration-500"
                style={{ width: `${(step / 5) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Step Content */}
          {renderStep()}

          {/* Navigation */}
          <div className="mt-12 flex justify-between">
            <Button
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
              variant="outline"
              className="border-white/10 hover:bg-white/5 px-8"
              data-testid="builder-prev-btn"
            >
              <ChevronLeft className="mr-2 h-5 w-5" />
              Previous
            </Button>
            <Button
              onClick={() => setStep(step + 1)}
              disabled={step === 5 || !canProceed()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
              data-testid="builder-next-btn"
            >
              Next
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default CustomBuilder;
