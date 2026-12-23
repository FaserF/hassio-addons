import { Ban, Copy, Reply } from "lucide-react";
import { ModalSheet, type AddonChatMessage } from "@faserf/addon-ui";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

interface MessageActionSheetProps {
  message: AddonChatMessage | null;
  onClose: () => void;
  onReact: (msg: AddonChatMessage, emoji: string) => void;
  onReply: (msg: AddonChatMessage) => void;
  onCopy: (text: string) => void;
}

export function MessageActionSheet({
  message,
  onClose,
  onReact,
  onReply,
  onCopy,
}: MessageActionSheetProps) {
  return (
    <ModalSheet
      open={Boolean(message)}
      onClose={onClose}
      title={message?.author ? `Message from ${message.author}` : "Message Actions"}
      maxWidthClass="max-w-sm"
    >
      {message && (
        <div className="space-y-3">
          {message.text && (
            <p className="line-clamp-3 rounded-xl bg-white/[0.04] px-3 py-2 text-xs text-[var(--secondary-text-color)]">
              {message.text}
            </p>
          )}

          <div className="flex items-center justify-between gap-1 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.03] px-2 py-2">
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onReact(message, emoji);
                  onClose();
                }}
                className="grid h-9 w-9 place-items-center rounded-lg text-lg transition-transform hover:scale-125 hover:bg-white/[0.08]"
                aria-label={`React ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onReact(message, "");
                onClose();
              }}
              className="flex items-center gap-2 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.04] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.08]"
            >
              <Ban className="h-3.5 w-3.5 text-[var(--secondary-text-color)]" />
              Remove Reaction
            </button>
            <button
              type="button"
              onClick={() => {
                onReply(message);
                onClose();
              }}
              className="flex items-center gap-2 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.04] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.08]"
            >
              <Reply className="h-3.5 w-3.5 text-[var(--faserf-accent)]" />
              Reply
            </button>
            <button
              type="button"
              onClick={() => {
                onCopy(message.text || "");
                onClose();
              }}
              className="flex items-center gap-2 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.04] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.08]"
            >
              <Copy className="h-3.5 w-3.5 text-[var(--secondary-text-color)]" />
              Copy Text
            </button>
          </div>
        </div>
      )}
    </ModalSheet>
  );
}
