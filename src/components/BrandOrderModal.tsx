import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { X, Copy, Check, Building2, CreditCard, Smartphone, MessageCircle, Upload, Palette, Image } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface BrandOrderModalProps {
  open: boolean;
  onClose: () => void;
}

const TIERS = [
  { units: 5, pricePerUnit: 30000, label: 'Starter Pack', badge: 'Most Popular' },
  { units: 20, pricePerUnit: 20000, label: 'Brand Pack', badge: 'Best Value' },
  { units: 0, pricePerUnit: 0, label: 'Custom Order', badge: 'Enterprise' },
];

function getCustomPricePerUnit(qty: number): number {
  if (qty >= 20) return 20000;
  return 30000;
}

const BANK = {
  name: 'ZebraLink Upbeatz',
  number: '3002959181',
  bank: 'Kuda Bank',
};

const WHATSAPP_NUMBER = '2349097927111';

type Step = 'select' | 'details' | 'brand' | 'payment';

const STEPS: Step[] = ['select', 'details', 'brand', 'payment'];
const STEP_LABELS = ['Package', 'Your Details', 'Brand Assets', 'Payment'];

export function BrandOrderModal({ open, onClose }: BrandOrderModalProps) {
  const [step, setStep] = useState<Step>('select');
  const [selectedTier, setSelectedTier] = useState(TIERS[0]);
  const [customQty, setCustomQty] = useState<string>('');
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', proofLink: '' });
  const [brand, setBrand] = useState({
    logoUrl: '',
    primaryColor: '#F5C518',
    secondaryColor: '#0A0F2C',
    designNotes: '',
    logoPreview: '' as string,
  });
  const [copied, setCopied] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCustom = selectedTier.label === 'Custom Order';
  const customQtyNum = parseInt(customQty) || 0;
  const customPricePerUnit = isCustom ? getCustomPricePerUnit(customQtyNum) : 0;
  const effectiveUnits = isCustom ? customQtyNum : selectedTier.units;
  const effectivePricePerUnit = isCustom ? customPricePerUnit : selectedTier.pricePerUnit;
  const total = effectiveUnits * effectivePricePerUnit;
  const canProceedFromSelect = !isCustom || (customQtyNum >= 5);
  const stepIndex = STEPS.indexOf(step);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
    toast({ title: 'Copied!' });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Please upload a logo under 5MB', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBrand(b => ({ ...b, logoPreview: ev.target?.result as string }));
    };
    reader.readAsDataURL(file);
    toast({ title: 'Logo uploaded', description: 'Your logo preview is ready. Send it via WhatsApp to complete.' });
  };

  const handleWhatsApp = () => {
    const brandInfo = [
      brand.logoUrl ? `Logo: ${brand.logoUrl}` : brand.logoPreview ? '(Logo uploaded - will share via WhatsApp)' : '',
      `Brand Primary Colour: ${brand.primaryColor}`,
      `Brand Secondary Colour: ${brand.secondaryColor}`,
      brand.designNotes ? `Design Notes: ${brand.designNotes}` : '',
    ].filter(Boolean).join('\n');

    const msg = encodeURIComponent(
      `Hello ZebraLink! I'd like to order Corporate Brand Cards.\n\n` +
      `Name: ${form.name}\n` +
      `Company: ${form.company}\n` +
      `Email: ${form.email || 'N/A'}\n` +
      `Phone: ${form.phone}\n` +
      `Package: ${selectedTier.label} - ${effectiveUnits} units @ ₦${effectivePricePerUnit.toLocaleString()}/unit\n` +
      `Total: ₦${total.toLocaleString()}\n\n` +
      `--- Brand Brief ---\n${brandInfo}\n\n` +
      (form.proofLink ? `Payment Proof: ${form.proofLink}` : `(I will share payment proof shortly)`)
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  };

  const canProceedToPayment = form.name.trim() && form.company.trim() && form.phone.trim();

  const handleClose = () => {
    setStep('select');
    setCustomQty('');
    setForm({ name: '', company: '', email: '', phone: '', proofLink: '' });
    setBrand({ logoUrl: '', primaryColor: '#F5C518', secondaryColor: '#0A0F2C', designNotes: '', logoPreview: '' });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-background border-primary/30 gap-0 max-h-[92vh] overflow-y-auto">
        <DialogTitle className="sr-only">Order Corporate Brand Cards</DialogTitle>
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-background/80 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="bg-primary/10 border-b border-primary/20 px-5 pt-6 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">Corporate Brand Cards</span>
          </div>
          <h2 className="text-xl font-bold text-foreground leading-tight">
            2-in-1 Smart Card for Your Brand
          </h2>
          <div className="flex gap-2 mt-3">
            <div className="flex items-center gap-1.5 bg-background/60 border border-border rounded-full px-3 py-1.5 text-xs">
              <Smartphone className="w-3 h-3 text-primary" />
              <span>Digital Business Card</span>
            </div>
            <div className="flex items-center gap-1.5 bg-background/60 border border-border rounded-full px-3 py-1.5 text-xs">
              <CreditCard className="w-3 h-3 text-primary" />
              <span>Corporate ID Card</span>
            </div>
          </div>

          {/* Step progress */}
          <div className="flex items-center gap-1 mt-4">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-1 flex-1">
                <div className={`flex-1 h-1 rounded-full transition-all ${i <= stepIndex ? 'bg-primary' : 'bg-border'}`} />
                {i === STEPS.length - 1 && null}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-1">
            {STEP_LABELS.map((label, i) => (
              <span key={label} className={`text-[10px] transition-colors ${i <= stepIndex ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="px-5 py-5 space-y-5">

          {/* Step 1: Select package */}
          {step === 'select' && (
            <>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Choose Your Package</p>
                <div className="space-y-3">
                  {TIERS.map((tier) => {
                    const isThisCustom = tier.label === 'Custom Order';
                    const isSelected = selectedTier.label === tier.label;
                    return (
                      <div key={tier.label}>
                        <button
                          onClick={() => setSelectedTier(tier)}
                          className={`w-full text-left rounded-xl border p-4 transition-all ${
                            isSelected ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-semibold text-foreground">{tier.label}</span>
                                <span className="text-[10px] font-bold text-primary bg-primary/15 px-2 py-0.5 rounded-full">
                                  {tier.badge}
                                </span>
                              </div>
                              {isThisCustom ? (
                                <p className="text-sm text-muted-foreground">Any quantity · Volume pricing</p>
                              ) : (
                                <p className="text-sm text-muted-foreground">{tier.units} cards · ₦{tier.pricePerUnit.toLocaleString()} per card</p>
                              )}
                            </div>
                            <div className="text-right">
                              {isThisCustom ? (
                                <p className="text-sm font-semibold text-primary">Get a quote</p>
                              ) : (
                                <>
                                  <p className="text-lg font-bold text-primary">₦{(tier.units * tier.pricePerUnit).toLocaleString()}</p>
                                  <p className="text-xs text-muted-foreground">total</p>
                                </>
                              )}
                            </div>
                          </div>
                        </button>

                        {/* Custom quantity input - shown when custom tier is selected */}
                        {isThisCustom && isSelected && (
                          <div className="mt-2 rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                            <div>
                              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                                How many cards do you need?
                              </label>
                              <input
                                type="number"
                                min="5"
                                placeholder="Minimum 5 cards..."
                                value={customQty}
                                onChange={(e) => setCustomQty(e.target.value)}
                                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:border-primary"
                              />
                              {customQtyNum > 0 && customQtyNum < 5 && (
                                <p className="text-xs text-destructive mt-1">Minimum order is 5 cards</p>
                              )}
                            </div>

                            {/* Live pricing preview */}
                            {customQtyNum >= 1 && (
                              <div className="flex items-center justify-between border-t border-primary/20 pt-3">
                                <div>
                                  <p className="text-xs text-muted-foreground">{customQtyNum} cards · ₦{customPricePerUnit.toLocaleString()}/card</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-primary">₦{total.toLocaleString()}</p>
                                  <p className="text-xs text-muted-foreground">total</p>
                                </div>
                              </div>
                            )}

                            {/* Volume pricing guide */}
                            <div className="bg-background/60 rounded-lg p-3 space-y-1.5">
                              <p className="text-xs font-semibold text-muted-foreground mb-2">Volume Pricing</p>
                              {[
                                { range: '5 - 19 cards', price: '₦30,000/card', minQty: 5, maxQty: 19 },
                                { range: '20+ cards', price: '₦20,000/card', minQty: 20, maxQty: Infinity },
                              ].map(({ range, price, minQty, maxQty }) => {
                                const isActive = customQtyNum >= minQty && customQtyNum <= maxQty;
                                return (
                                  <div key={range} className={`flex justify-between text-xs rounded-lg px-2 py-1.5 transition-colors ${isActive ? 'bg-primary/15' : ''}`}>
                                    <span className={isActive ? 'text-foreground font-medium' : 'text-muted-foreground'}>{range}</span>
                                    <span className={`font-bold ${isActive ? 'text-primary' : 'text-foreground'}`}>{price}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">What's Included</p>
                {[
                  'Premium branded NFC smart card',
                  'Your logo and brand colours on the card',
                  'Digital profile with QR code (shareable link)',
                  'Corporate ID mode: name, role, photo',
                  'Lead capture - collect contacts on every scan',
                  'Lifetime digital profile updates',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm text-foreground">
                    <Check className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <Button
                variant="gold"
                className="w-full"
                disabled={!canProceedFromSelect}
                onClick={() => setStep('details')}
              >
                Continue: {effectiveUnits} Card{effectiveUnits !== 1 ? 's' : ''}{total > 0 ? ` · ₦${total.toLocaleString()}` : ''}
              </Button>
            </>
          )}

          {/* Step 2: Contact details */}
          {step === 'details' && (
            <>
              <div>
                <button onClick={() => setStep('select')} className="text-xs text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
                  ← Back
                </button>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Your Details</p>
                <div className="space-y-3">
                  <Input placeholder="Your full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <Input placeholder="Company / Brand name *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                  <Input placeholder="Phone number *" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  <Input placeholder="Email address (optional)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>

              <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-sm">
                <p className="font-semibold text-foreground mb-0.5">{selectedTier.label} · {effectiveUnits} cards</p>
                <p className="text-primary font-bold text-lg">₦{total.toLocaleString()}</p>
                {isCustom && <p className="text-xs text-muted-foreground mt-0.5">₦{effectivePricePerUnit.toLocaleString()} per card</p>}
              </div>

              <Button variant="gold" className="w-full" disabled={!canProceedToPayment} onClick={() => setStep('brand')}>
                Next: Upload Brand Assets
              </Button>
            </>
          )}

          {/* Step 3: Brand Assets */}
          {step === 'brand' && (
            <>
              <div>
                <button onClick={() => setStep('details')} className="text-xs text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
                  ← Back
                </button>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Brand Assets</p>
                <p className="text-xs text-muted-foreground mb-4">
                  Help us design your card exactly right. Upload your logo and share your brand colours below.
                </p>

                {/* Logo upload */}
                <div className="space-y-3 mb-4">
                  <p className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Image className="w-4 h-4 text-primary" />
                    Company Logo
                  </p>

                  {/* Preview */}
                  {brand.logoPreview && (
                    <div className="flex items-center gap-3 bg-card border border-border rounded-xl p-3">
                      <img src={brand.logoPreview} alt="Logo preview" className="w-12 h-12 object-contain rounded-lg bg-white p-1" />
                      <div>
                        <p className="text-xs font-medium text-foreground">Logo uploaded</p>
                        <p className="text-xs text-muted-foreground">Send the file via WhatsApp after ordering</p>
                      </div>
                      <button
                        onClick={() => setBrand(b => ({ ...b, logoPreview: '' }))}
                        className="ml-auto text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Upload button */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.svg,.pdf,.ai,.eps"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-4 flex flex-col items-center gap-2 transition-colors"
                  >
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Upload logo file</p>
                    <p className="text-xs text-muted-foreground">PNG, SVG, PDF, AI, EPS (max 5MB)</p>
                  </button>

                  {/* Or share a link */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground">or</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <Input
                    placeholder="Paste Google Drive / Dropbox link to your logo"
                    value={brand.logoUrl}
                    onChange={(e) => setBrand(b => ({ ...b, logoUrl: e.target.value }))}
                  />
                </div>

                {/* Brand colours */}
                <div className="space-y-3 mb-4">
                  <p className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Palette className="w-4 h-4 text-primary" />
                    Brand Colours
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block">Primary Colour</label>
                      <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
                        <input
                          type="color"
                          value={brand.primaryColor}
                          onChange={(e) => setBrand(b => ({ ...b, primaryColor: e.target.value }))}
                          className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="text-sm font-mono text-foreground">{brand.primaryColor}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block">Secondary Colour</label>
                      <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
                        <input
                          type="color"
                          value={brand.secondaryColor}
                          onChange={(e) => setBrand(b => ({ ...b, secondaryColor: e.target.value }))}
                          className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="text-sm font-mono text-foreground">{brand.secondaryColor}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Design notes */}
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-foreground">Design Notes (optional)</p>
                  <Textarea
                    placeholder="Any specific design preferences, style references, or things to include on the card... e.g. 'Dark background, gold text, our tagline is X'"
                    value={brand.designNotes}
                    onChange={(e) => setBrand(b => ({ ...b, designNotes: e.target.value }))}
                    className="resize-none"
                    rows={3}
                  />
                </div>
              </div>

              <Button variant="gold" className="w-full" onClick={() => setStep('payment')}>
                Continue to Payment
              </Button>
              <button
                onClick={() => setStep('payment')}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Skip for now, I'll share assets via WhatsApp
              </button>
            </>
          )}

          {/* Step 4: Payment */}
          {step === 'payment' && (
            <>
              <div>
                <button onClick={() => setStep('brand')} className="text-xs text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
                  ← Back
                </button>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Make Payment</p>

                <div className="bg-card border border-border rounded-xl p-4 space-y-3 mb-4">
                  <p className="text-xs text-muted-foreground font-medium">Transfer to this account:</p>
                  {[
                    { label: 'Account Name', value: BANK.name },
                    { label: 'Account Number', value: BANK.number },
                    { label: 'Bank', value: BANK.bank },
                    { label: 'Amount', value: `₦${total.toLocaleString()}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="font-semibold text-foreground text-sm">{value}</p>
                      </div>
                      <button
                        onClick={() => copyText(value, label)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                      >
                        {copied === label ? (
                          <Check className="w-3.5 h-3.5 text-primary" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">
                    After payment, tap the WhatsApp button below to confirm your order and send your brand assets.
                  </p>
                  <Input
                    placeholder="Paste screenshot link (optional)"
                    value={form.proofLink}
                    onChange={(e) => setForm({ ...form, proofLink: e.target.value })}
                  />
                </div>

                <Button variant="gold" className="w-full" onClick={handleWhatsApp}>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Confirm Order on WhatsApp
                </Button>
                <p className="text-xs text-center text-muted-foreground mt-2">
                  Opens WhatsApp with your order + brand brief pre-filled
                </p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
