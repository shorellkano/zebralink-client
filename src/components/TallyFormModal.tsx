import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { X } from 'lucide-react';

interface TallyFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function TallyFormModal({ open, onClose }: TallyFormModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden bg-background border-primary/30 gap-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <DialogTitle className="text-sm font-semibold text-foreground">
            Reserve Your Founders NFC Card
          </DialogTitle>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            data-testid="button-close-modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <iframe
          src="https://tally.so/embed/Zj5MZe?alignLeft=1&hideTitle=0&transparentBackground=0&dynamicHeight=1"
          width="100%"
          height="500"
          frameBorder="0"
          title="Reserve Your Founders NFC Card"
          className="w-full"
        />
      </DialogContent>
    </Dialog>
  );
}
