import { Mail, MessageCircle, Video } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useRouterState } from '@tanstack/react-router';
import { useUI } from './ui-context';

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

export function SupportButton() {
  const { supportOpen, setSupportOpen, openDialog } = useUI();
  // Sits higher on the community page so it never covers the message composer.
  const raised = useRouterState({ select: (s) => s.location.pathname === '/community' });
  return (
    <Popover open={supportOpen} onOpenChange={setSupportOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`fixed right-5 z-50 ${raised ? 'bottom-24' : 'bottom-5'} flex items-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-sm font-bold text-whatsapp-foreground shadow-lg transition-transform hover:scale-105`}
        >
          <WhatsAppIcon className="size-5" /> Talk to Us
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80 rounded-xl p-0">
        <div className="border-b border-border p-4">
          <p className="font-bold">Need a hand?</p>
          <p className="text-xs text-muted-foreground">Quick help from the Svarakshiya team</p>
        </div>
        <div className="space-y-1 p-2">
          <button
            type="button"
            onClick={() => {
              setSupportOpen(false);
              openDialog('zoom');
            }}
            className="flex w-full gap-3 rounded-lg p-3 text-left text-sm hover:bg-surface-2"
          >
            <Video className="size-4 shrink-0 text-brand" />
            <span>
              <span className="block font-semibold">Zoom link queries</span>
              <span className="text-xs text-muted-foreground">
                Where's my 10 Dec masterclass invite?
              </span>
            </span>
          </button>
          <a
            href="mailto:info@svarakshiya.com"
            className="flex gap-3 rounded-lg p-3 text-sm hover:bg-surface-2"
          >
            <Mail className="size-4 shrink-0 text-brand" />
            <span>
              <span className="block font-semibold">Email us</span>
              <span className="text-xs text-muted-foreground">info@svarakshiya.com</span>
            </span>
          </a>
          <div className="flex gap-3 rounded-lg p-3 text-sm">
            <MessageCircle className="size-4 shrink-0 text-whatsapp" />
            <span>
              <span className="block font-semibold">WhatsApp support</span>
              <span className="text-xs text-muted-foreground">
                Chat number coming soon [Placeholder]
              </span>
            </span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
