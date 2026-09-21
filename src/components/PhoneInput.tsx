import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Trash2, Eye, EyeOff } from 'lucide-react';

interface PhoneNumber {
  country_code: string;
  number: string;
  label: string;
  is_public: boolean;
}

const countryCodes = [
  { code: '+234', flag: '🇳🇬', name: 'Nigeria' },
  { code: '+233', flag: '🇬🇭', name: 'Ghana' },
  { code: '+254', flag: '🇰🇪', name: 'Kenya' },
  { code: '+27', flag: '🇿🇦', name: 'South Africa' },
  { code: '+1', flag: '🇺🇸', name: 'USA' },
  { code: '+44', flag: '🇬🇧', name: 'UK' },
  { code: '+33', flag: '🇫🇷', name: 'France' },
];

const phoneLabels = [
  { value: 'Mobile', icon: '📱' },
  { value: 'WhatsApp', icon: '💬' },
  { value: 'Office', icon: '🏢' },
  { value: 'Home', icon: '🏠' },
];

interface PhoneInputProps {
  phone: PhoneNumber;
onChange: (
  field: keyof PhoneNumber,
  value: PhoneNumber[keyof PhoneNumber]
) => void;
  onRemove: () => void;
}

export function PhoneInput({ phone, onChange, onRemove }: PhoneInputProps) {
  return (
    <div className="bg-card rounded-lg p-4 border border-border space-y-3">
      <div className="flex items-center gap-2">
        {/* Country Code */}
        <select
          value={phone.country_code}
          onChange={(e) => onChange('country_code', e.target.value)}
          className="h-11 px-3 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary focus:border-primary"
        >
          {countryCodes.map((country) => (
            <option key={country.code} value={country.code}>
              {country.flag} {country.code}
            </option>
          ))}
        </select>

        {/* Number */}
        <Input
          type="tel"
          value={phone.number}
          onChange={(e) => onChange('number', e.target.value)}
          placeholder="Phone number"
          className="flex-1"
        />

        {/* Remove Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        {/* Label */}
        <select
          value={phone.label}
          onChange={(e) => onChange('label', e.target.value)}
          className="h-9 px-3 rounded-lg bg-input border border-border text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-primary"
        >
          {phoneLabels.map((label) => (
            <option key={label.value} value={label.value}>
              {label.icon} {label.value}
            </option>
          ))}
        </select>

        {/* Privacy Toggle */}
        <button
          type="button"
          onClick={() => onChange('is_public', !phone.is_public)}
          className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded transition-colors ml-auto ${
            phone.is_public
              ? 'bg-success/20 text-success'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          {phone.is_public ? (
            <>
              <Eye className="w-3 h-3" />
              Public
            </>
          ) : (
            <>
              <EyeOff className="w-3 h-3" />
              Private
            </>
          )}
        </button>
      </div>
    </div>
  );
}
