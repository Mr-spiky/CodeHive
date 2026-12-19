import Link from 'next/link';
import { MessageSquare } from 'lucide-react';

export function WhatsAppWidget() {
  return (
    <a
      href="https://whatsapp.com/channel/0029VbCw8iJFCCocKLIIcD2W"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 flex items-center space-x-2 bg-[#25D366] text-white rounded-full px-4 py-2 shadow-lg hover:shadow-xl transition-shadow"
    >
      <MessageSquare size={20} />
      <span className="font-medium">Join our WhatsApp Community</span>
    </a>
  );
}
