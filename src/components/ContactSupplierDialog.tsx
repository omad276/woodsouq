'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { MessageSquare, Send, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/components/auth';

interface ContactSupplierDialogProps {
  supplierName: string;
  supplierId: string;
  sellerUserId: string;
}

export function ContactSupplierDialog({
  supplierName,
  supplierId,
  sellerUserId,
}: ContactSupplierDialogProps) {
  const { t, isRTL } = useLanguage();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seller_id: sellerUserId,
          sender_name: formData.name || user?.user_metadata?.name || 'Guest',
          sender_email: formData.email || user?.email,
          message: formData.message,
        }),
      });

      if (response.ok) {
        setSent(true);
        setTimeout(() => {
          setOpen(false);
          setSent(false);
          setFormData({ name: '', email: '', message: '' });
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to send inquiry:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-wood hover:bg-wood-dark">
          <MessageSquare className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
          {t('contactSupplier')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('contactSupplier')}</DialogTitle>
          <DialogDescription>
            {t('sendMessageTo')} {supplierName}
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div className="flex flex-col items-center justify-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
            <p className="text-lg font-medium">{t('messageSent')}</p>
            <p className="text-sm text-muted-foreground">{t('supplierWillRespond')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!user && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">{t('yourName')}</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('enterYourName')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t('email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t('enterYourEmail')}
                    required
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="message">{t('message')}</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder={t('writeYourMessage')}
                rows={4}
                required
              />
            </div>
            <Button type="submit" className="w-full bg-wood hover:bg-wood-dark" disabled={loading}>
              {loading ? (
                <span className="animate-pulse">{t('sending')}</span>
              ) : (
                <>
                  <Send className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {t('sendMessage')}
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
