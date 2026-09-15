import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, CreditCard, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

const reservationSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email').max(255),
  phone: z.string().trim().max(20).optional(),
  quantity: z.number().int().min(1).max(50),
  notes: z.string().trim().max(500).optional(),
});

export default function ReserveCardForm({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    quantity: 1,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = reservationSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    const { error } = await supabase.from('nfc_reservations').insert({
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone || null,
      quantity: result.data.quantity,
      notes: result.data.notes || null,
    });

    setLoading(false);

    if (error) {
      toast({ title: 'Something went wrong', description: 'Please try again later.', variant: 'destructive' });
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Reservation Confirmed!</h3>
        <p className="text-muted-foreground mb-6">
          We'll reach out to you shortly with next steps. Welcome to the Founders' circle.
        </p>
        <Button variant="gold" onClick={onClose}>Done</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 px-6 pb-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-primary/20">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Founders' NFC Card
          </h3>
          <p className="text-sm text-muted-foreground">₦20,000 per card</p>
        </div>
      </div>

      {/* Fields */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="res-name" className="text-foreground">Full Name *</Label>
          <Input
            id="res-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
            className="mt-1 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground"
          />
          {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
        </div>

        <div>
          <Label htmlFor="res-email" className="text-foreground">Email Address *</Label>
          <Input
            id="res-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="mt-1 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground"
          />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
        </div>

        <div>
          <Label htmlFor="res-phone" className="text-foreground">Phone Number</Label>
          <Input
            id="res-phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+234 800 000 0000"
            className="mt-1 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div>
          <Label htmlFor="res-qty" className="text-foreground">Quantity</Label>
          <Input
            id="res-qty"
            type="number"
            min={1}
            max={50}
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
            className="mt-1 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground w-24"
          />
        </div>

        <div>
          <Label htmlFor="res-notes" className="text-foreground">Additional Notes</Label>
          <Textarea
            id="res-notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Any special requests..."
            className="mt-1 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground resize-none"
            rows={3}
          />
        </div>
      </div>

      <Button variant="gold" className="w-full" type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Reserve Now - ₦20,000'}
      </Button>
    </form>
  );
}
