import { useState, useRef } from 'react';
import { Building2, Camera } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface CompanyLogoUploadProps {
  logoUrl: string | null;
  onLogoChange: (url: string) => void;
  profileId?: string;
}

async function compressImage(file: File, maxDim: number, quality: number): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) { bitmap.close?.(); return ''; }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', quality);
}

async function compressForStorage(file: File): Promise<File> {
  if (file.size <= 600 * 1024) return file;
  const dataUrl = await compressImage(file, 512, 0.85);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], 'logo.jpg', { type: 'image/jpeg' });
}

export function CompanyLogoUpload({ logoUrl, onLogoChange, profileId }: CompanyLogoUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    e.target.value = '';

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file type', description: 'Please upload an image file', variant: 'destructive' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Please upload an image under 10MB', variant: 'destructive' });
      return;
    }

    setIsUploading(true);
    try {
      const processed = await compressForStorage(file);
      const fileKey = profileId || 'default';
      const fileName = `${user.id}/logo-${fileKey}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, processed, { upsert: true, cacheControl: '0', contentType: 'image/jpeg' });

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
        onLogoChange(publicUrl);
        toast({ title: 'Logo uploaded', description: 'Your company logo has been updated' });
        return;
      }

      const dataUrl = await compressImage(file, 256, 0.82);
      if (!dataUrl) throw new Error('Failed to process image');
      onLogoChange(dataUrl);
      toast({ title: 'Logo uploaded', description: 'Your company logo has been updated' });
    } catch (error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  toast({
    title: 'Upload failed',
    description: message,
    variant: 'destructive',
  });
} finally {
  setIsUploading(false);
}
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative group shrink-0">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-muted border-2 border-primary/30 flex items-center justify-center">
          {logoUrl ? (
            <img src={logoUrl} alt="Company Logo" className="w-full h-full object-cover" />
          ) : (
            <Building2 className="w-6 h-6 text-muted-foreground" />
          )}
        </div>
        <button
          type="button"
          aria-label="Upload company logo"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="absolute inset-0 rounded-full bg-background/70 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center"
        >
          <Camera className="w-5 h-5 text-foreground" />
        </button>
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      <div>
        <p className="text-sm font-medium text-foreground">Company Logo</p>
        <p className="text-xs text-muted-foreground mb-1.5">Shown as a badge on your profile photo</p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="text-xs text-primary hover:text-primary/80 transition-colors font-medium"
          data-testid="button-upload-logo"
        >
          {isUploading ? 'Uploading...' : logoUrl ? 'Change Logo' : 'Upload Logo'}
        </button>
        {logoUrl && (
          <button
            type="button"
            onClick={() => onLogoChange('')}
            className="ml-3 text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
