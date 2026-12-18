import { useRef, useState } from 'react';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
  Quote,
} from 'lucide-react';
import { RichTextRenderer } from '../RichTextRenderer';
import { MediaPickerModal } from './MediaPickerModal';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  rows?: number;
}

export function RichTextEditor({
  value,
  onChange,
  label = 'Article Body',
  rows = 14,
}: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [mediaOpen, setMediaOpen] = useState(false);

  const insertSnippet = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const insertLinePrefix = (prefix: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}\n${prefix}${placeholder}`);
      return;
    }
    const start = el.selectionStart;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const before = value.slice(0, lineStart);
    const rest = value.slice(lineStart);
    const next = `${before}${prefix}${rest || placeholder}`;
    onChange(next);
    requestAnimationFrame(() => el.focus());
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#D1D5E2]">{label}</span>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090A0F] border border-white/10">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              mode === 'write' ? 'bg-[#181B25] text-white' : 'text-[#949AB0] hover:text-white'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              mode === 'preview' ? 'bg-[#181B25] text-white' : 'text-[#949AB0] hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-white/10 bg-[#090A0F]">
        {mode === 'write' && (
          <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-white/10 bg-[#11131B]">
            <button
              type="button"
              title="Heading 2"
              onClick={() => insertLinePrefix('## ', 'Section Heading')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Heading 3"
              onClick={() => insertLinePrefix('### ', 'Subsection')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Heading3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Bold"
              onClick={() => insertSnippet('**', '**', 'bold text')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Italic"
              onClick={() => insertSnippet('*', '*', 'italic text')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Quote"
              onClick={() => insertLinePrefix('> ', 'Quote text')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Bullet List"
              onClick={() => insertLinePrefix('- ', 'List item')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Numbered List"
              onClick={() => insertLinePrefix('1. ', 'First item')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Code Block"
              onClick={() => insertSnippet('\n```\n', '\n```\n', 'code snippet')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Insert Link"
              onClick={() => insertSnippet('[', '](https://example.com)', 'link label')}
              className="p-2 rounded hover:bg-[#181B25] text-[#D1D5E2] hover:text-white"
            >
              <Link2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Insert Image from Media Library"
              onClick={() => setMediaOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 ml-1 rounded bg-[#181B25] border border-white/10 text-xs font-medium text-[#D1D5E2] hover:text-white hover:border-[#FF6B2C]"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#FF6B2C]" />
              <span>Insert Image</span>
            </button>
          </div>
        )}

        {mode === 'write' ? (
          <textarea
            ref={textareaRef}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Write your article or devlog using Markdown formatting..."
            className="w-full p-4 bg-[#090A0F] text-sm text-white font-mono leading-relaxed focus:outline-none resize-y"
          />
        ) : (
          <div className="p-6 min-h-[280px] bg-[#090A0F]">
            {value.trim() ? (
              <RichTextRenderer content={value} />
            ) : (
              <p className="text-sm text-[#949AB0]">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(asset) => {
          insertSnippet(`\n![${asset.altText || asset.originalName}](${asset.url})\n`, '');
          setMediaOpen(false);
        }}
      />
    </div>
  );
}
