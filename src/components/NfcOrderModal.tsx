import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface NfcOrderModalProps {
  open: boolean;
  onClose: () => void;
}

const UNIT_PRICE = 40_000;
const MAX_INDIVIDUAL_QUANTITY = 4;

const BANK_NAME = 'Kuda Bank';
const ACCOUNT_NAME = 'ZebraLink Upbeatz';
const ACCOUNT_NUMBER = '3002959181';
const WHATSAPP_NUMBER = '2348027244825';

const formatNaira = (amount: number) =>
  `₦${new Intl.NumberFormat('en-NG').format(amount)}`;

export function NfcOrderModal({
  open,
  onClose,
}: NfcOrderModalProps) {
  const [quantity, setQuantity] = useState(1);

  const total = useMemo(
    () => UNIT_PRICE * quantity,
    [quantity]
  );

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const copyValue = async (
    label: string,
    value: string
  ) => {
    await navigator.clipboard.writeText(value);

    toast({
      title: `${label} copied`,
      description: value,
    });
  };

  const changeQuantity = (next: number) => {
    const safeValue = Math.max(
      1,
      Math.min(MAX_INDIVIDUAL_QUANTITY, next)
    );

    setQuantity(safeValue);
  };

  const handleWhatsAppConfirmation = () => {
    const cardWord = quantity === 1 ? 'card' : 'cards';

    const message = [
      'Hello ZebraLink, I have made payment for my Founders’ NFC Card order.',
      '',
      `Quantity: ${quantity} physical NFC ${cardWord}`,
      `Unit price: ${formatNaira(UNIT_PRICE)}`,
      `Total paid: ${formatNaira(total)}`,
      '',
      'Please confirm my payment and order.',
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCorporateOrder = () => {
    window.location.assign('/brands');
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-card border border-primary/30 rounded-t-3xl sm:rounded-2xl shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg,#b8860b,#f5c518,#c8a000)',
          }}
        />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5 text-primary" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">
                  Founders' NFC Card
                </p>
                <h2 className="text-xl font-extrabold text-foreground">
                  Order Your NFC Card
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  ₦40,000 per physical card
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
              aria-label="Close order modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  Quantity
                </p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  Physical NFC cards
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => changeQuantity(quantity - 1)}
                  disabled={quantity <= 1}
                  className="w-9 h-9 rounded-lg border border-border flex items-center justify-center disabled:opacity-40 hover:border-primary/50 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="w-8 text-center text-lg font-bold text-foreground">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => changeQuantity(quantity + 1)}
                  disabled={
                    quantity >= MAX_INDIVIDUAL_QUANTITY
                  }
                  className="w-9 h-9 rounded-lg border border-border flex items-center justify-center disabled:opacity-40 hover:border-primary/50 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCorporateOrder}
              className="mt-3 text-xs text-primary font-semibold hover:opacity-80 transition-opacity"
            >
              Ordering 5 or more? Use Corporate Orders →
            </button>
          </div>

          <div className="flex items-end justify-between gap-4 mb-5 px-1">
            <div>
              <p className="text-xs text-muted-foreground">
                Unit price
              </p>
              <p className="text-sm font-semibold text-foreground">
                {formatNaira(UNIT_PRICE)}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                Total
              </p>
              <p className="text-2xl font-extrabold text-primary">
                {formatNaira(total)}
              </p>
            </div>
          </div>

          <div className="bg-background/50 border border-border rounded-2xl p-4 mb-4">
            <p className="text-xs font-semibold text-foreground mb-3">
              Transfer to this account
            </p>

            <PaymentRow
              label="Account Name"
              value={ACCOUNT_NAME}
              onCopy={() =>
                copyValue('Account name', ACCOUNT_NAME)
              }
            />

            <PaymentRow
              label="Account Number"
              value={ACCOUNT_NUMBER}
              onCopy={() =>
                copyValue(
                  'Account number',
                  ACCOUNT_NUMBER
                )
              }
            />

            <PaymentRow
              label="Bank"
              value={BANK_NAME}
              onCopy={() =>
                copyValue('Bank', BANK_NAME)
              }
            />

            <PaymentRow
              label="Amount"
              value={formatNaira(total)}
              onCopy={() =>
                copyValue(
                  'Amount',
                  total.toString()
                )
              }
              last
            />
          </div>

          <div className="bg-primary/8 border border-primary/20 rounded-xl p-3 mb-4">
            <div className="flex gap-2">
              <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your NFC Plan unlocks up to 10 digital cards
                on your account, regardless of how many
                physical NFC cards you order.
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed mb-4">
            After payment, tap the WhatsApp button below to
            send your order quantity and payment total to
            ZebraLink for confirmation. Your NFC Plan is
            activated after payment is verified.
          </p>

          <Button
            variant="gold"
            size="lg"
            className="w-full"
            onClick={handleWhatsAppConfirmation}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            I've Paid - Confirm on WhatsApp
          </Button>

          <p className="text-[11px] text-muted-foreground text-center mt-3">
            WhatsApp: +234 802 724 4825
          </p>
        </div>
      </div>
    </div>
  );
}

function PaymentRow({
  label,
  value,
  onCopy,
  last = false,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 py-3 ${
        last ? '' : 'border-b border-border'
      }`}
    >
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">
          {label}
        </p>
        <p className="text-sm font-bold text-foreground break-words">
          {value}
        </p>
      </div>

      <button
        type="button"
        onClick={onCopy}
        className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-primary transition-colors shrink-0"
        aria-label={`Copy ${label}`}
      >
        <Copy className="w-4 h-4" />
      </button>
    </div>
  );
}
