import { useState, useRef } from 'react';
import { Camera, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface ProfilePhotoUploadProps {
  photoUrl: string | null;
  onPhotoChange: (url: string) => void;
  isPublic: boolean;
  onPublicChange: (val: boolean) => void;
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
  const dataUrl = await compressImage(file, 1024, 0.85);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], 'profile.jpg', { type: 'image/jpeg' });
}

async function ensureBucket(): Promise<boolean> {
  try {
    const { error } = await supabase.storage.createBucket('avatars', {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
    });
    if (!error || error.message.includes('already exists')) return true;
    return false;
  } catch {
    return false;
  }
}

export function ProfilePhotoUpload({
  photoUrl,
  onPhotoChange,
  isPublic,
  onPublicChange,
  profileId,
}: ProfilePhotoUploadProps) {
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
      // --- Try Supabase storage first ---
      await ensureBucket();

      const processed = await compressForStorage(file);
      const fileKey = profileId || 'default';
      const fileName = `${user.id}/${fileKey}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, processed, { upsert: true, cacheControl: '0', contentType: 'image/jpeg' });

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
        onPhotoChange(publicUrl);
        toast({ title: 'Photo uploaded', description: 'Your profile photo has been updated' });
        return;
      }

      // --- Storage bucket not available - fall back to base64 ---
      const isBucketError =
        uploadError.message?.toLowerCase().includes('bucket') ||
        uploadError.message?.toLowerCase().includes('not found') ||
        uploadError.message?.toLowerCase().includes('object');

      if (!isBucketError) throw uploadError;

      // Compress to 256x256 for inline storage
      const dataUrl = await compressImage(file, 256, 0.82);
      if (!dataUrl) throw new Error('Failed to process image');

      onPhotoChange(dataUrl);
      toast({ title: 'Photo uploaded', description: 'Your profile photo has been updated' });

    } catch (error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  console.error('Upload error:', error);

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
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-muted border-4 border-primary/30">
          {photoUrl ? (
            <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Camera className="w-10 h-10" />
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Upload profile photo"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="absolute inset-0 rounded-full bg-background/70 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center"
        >
          <Camera className="w-8 h-8 text-foreground" />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          data-testid="button-change-photo"
        >
          {isUploading ? 'Uploading...' : 'Change Photo'}
        </Button>

        <button
          type="button"
          onClick={() => onPublicChange(!isPublic)}
          className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded transition-colors ${
            isPublic ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'
          }`}
        >
          {isPublic ? (
            <><Eye className="w-3 h-3" />Public</>
          ) : (
            <><EyeOff className="w-3 h-3" />Private</>
          )}
        </button>
      </div>
    </div>
  );
}
