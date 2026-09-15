import { Input } from '@/components/ui/input';
import { Eye, EyeOff } from 'lucide-react';
import { normalizeLinkedinHandle } from '@/lib/validations';
import {
  SiInstagram,
  SiX,
  SiFacebook,
  SiSnapchat,
  SiTiktok,
  SiYoutube,
  SiTelegram,
  SiThreads,
} from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa6';

const socialPlatforms = {
  instagram: {
    name: 'Instagram',
    Icon: SiInstagram,
    color: '#E1306C',
    prefix: '@',
  },
  twitter: {
    name: 'X (Twitter)',
    Icon: SiX,
    color: '#000000',
    prefix: '@',
  },
  linkedin: {
    name: 'LinkedIn',
    Icon: FaLinkedinIn,
    color: '#0A66C2',
    prefix: '',
  },
  facebook: {
    name: 'Facebook',
    Icon: SiFacebook,
    color: '#1877F2',
    prefix: '@',
  },
  snapchat: {
    name: 'Snapchat',
    Icon: SiSnapchat,
    color: '#FFFC00',
    prefix: '@',
  },
  tiktok: {
    name: 'TikTok',
    Icon: SiTiktok,
    color: '#010101',
    prefix: '@',
  },
  youtube: {
    name: 'YouTube',
    Icon: SiYoutube,
    color: '#FF0000',
    prefix: '@',
  },
  telegram: {
    name: 'Telegram',
    Icon: SiTelegram,
    color: '#26A5E4',
    prefix: '@',
  },
  threads: {
    name: 'Threads',
    Icon: SiThreads,
    color: '#000000',
    prefix: '@',
  },
};

interface SocialInputProps {
  platform: keyof typeof socialPlatforms;
  value: string;
  onChange: (val: string) => void;
  isPublic: boolean;
  onPublicChange: (val: boolean) => void;
}

export function SocialInput({
  platform,
  value,
  onChange,
  isPublic,
  onPublicChange,
}: SocialInputProps) {
  const social = socialPlatforms[platform];
  const { Icon, color } = social;

  const handleChange = (raw: string) => {
    if (platform === 'linkedin') {
      onChange(normalizeLinkedinHandle(raw));
      return;
    }
    onChange(raw.trim().replace(/^@+/, '').replace('@', ''));
  };

  return (
    <div className="flex items-center gap-3">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon style={{ color }} className="w-5 h-5" />
      </div>

      <div className="flex-1 relative">
        {social.prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            {social.prefix}
          </span>
        )}
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={social.name}
          className={social.prefix ? 'pl-7' : ''}
        />
      </div>

      <button
        type="button"
        onClick={() => onPublicChange(!isPublic)}
        className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded transition-colors shrink-0 ${
          isPublic ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'
        }`}
      >
        {isPublic ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
      </button>
    </div>
  );
}
