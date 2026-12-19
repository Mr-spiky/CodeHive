import { Dialog, DialogTitle, DialogContent, DialogClose } from '@/components/shared/Dialog';
import { Linkedin, Github, Twitter, Globe } from 'lucide-react';

interface MemberModalProps {
  open: boolean;
  onClose: () => void;
  member: {
    name: string;
    role: string;
    photoUrl: string | null;
    linkedin?: string | null;
    github?: string | null;
    twitter?: string | null;
    website?: string | null;
    bio?: string | null;
  } | null;
}

export function MemberModal({ open, onClose, member }: MemberModalProps) {
  if (!member) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-[#0A0A0A] text-white rounded-2xl max-w-md w-full">
        <DialogClose />
        <DialogTitle className="flex items-center space-x-4">
          {member.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.photoUrl} alt={member.name} width={48} height={48} decoding="async" className="w-12 h-12 rounded-full object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[var(--ch-gold-700)]/20 flex items-center justify-center text-[var(--ch-gold-5000)]">
              {member.name.charAt(0)}
            </div>
          )}
          <div>
            <h3 className="font-sora font-semibold text-white">{member.name}</h3>
            <p className="text-[var(--ch-gold-500)] text-sm">{member.role}</p>
          </div>
        </DialogTitle>
        <div className="mt-4">
          {member.bio && <p className="text-gray-300 mb-4">{member.bio}</p>}
          <div className="flex gap-4 justify-center">
            {member.linkedin && (
              <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--ch-gold-500)]">
                <Linkedin size={20} />
              </a>
            )}
            {member.github && (
              <a href={member.github} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--ch-gold-500)]">
                <Github size={20} />
              </a>
            )}
            {member.twitter && (
              <a href={member.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--ch-gold-500)]">
                <Twitter size={20} />
              </a>
            )}
            {member.website && (
              <a href={member.website} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--ch-gold-500)]">
                <Globe size={20} />
              </a>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
