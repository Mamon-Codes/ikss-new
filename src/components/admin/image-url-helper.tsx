'use client';

import { useState } from 'react';
import { HelpCircle, X, Copy, Check } from 'lucide-react';

export function ImageURLHelper() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  function handleCopy(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-foreground-muted hover:text-primary inline-flex items-center gap-1 text-xs"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        How to get image URL?
      </button>

      {open && (
        <div className="border-border bg-surface absolute top-full left-0 z-10 mt-2 w-80 rounded-xl border p-4 shadow-lg">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-foreground text-xs font-semibold">
              Free Image Hosting
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-foreground-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {/* Imgur - Recommended */}
            <div className="bg-primary-muted/30 rounded-lg p-3">
              <div className="mb-1 flex items-center gap-2">
                <p className="text-foreground font-semibold">
                  Imgur (Recommended)
                </p>
                <span className="bg-primary text-foreground-on-full rounded px-1.5 py-0.5 text-[10px]">
                  Best
                </span>
              </div>
              <ol className="text-foreground-muted mt-1 list-inside list-decimal space-y-0.5">
                <li>
                  Go to{' '}
                  <a
                    href="https://imgur.com/upload"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    imgur.com/upload
                  </a>
                </li>
                <li>Upload your image</li>
                <li>Click on the image to open it</li>
                <li>Right-click the image → Copy image address</li>
              </ol>
              <p className="text-foreground-muted mt-2 text-[10px]">
                URL should look like:{' '}
                <code className="bg-surface rounded px-1 py-0.5 text-[9px]">
                  https://i.imgur.com/XXXXX.jpg
                </code>
              </p>
            </div>

            {/* Postimages */}
            <div>
              <p className="text-foreground font-medium">Postimages</p>
              <ol className="text-foreground-muted mt-1 list-inside list-decimal space-y-0.5">
                <li>
                  Go to{' '}
                  <a
                    href="https://postimages.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    postimages.org
                  </a>
                </li>
                <li>Upload your image</li>
                <li>Copy the &quot;Direct link&quot;</li>
                <li>Paste in the form</li>
              </ol>
            </div>

            {/* Google Drive - with warning */}
            <div>
              <p className="text-foreground font-medium">Google Drive</p>
              <p className="text-foreground-muted mt-1">
                Upload → Share (Anyone with link) → Copy file ID
              </p>
              <div className="mt-2 flex items-center gap-2">
                <code className="bg-surface-muted text-foreground-muted flex-1 truncate rounded px-2 py-1 text-[10px]">
                  https://drive.google.com/uc?export=view&id=FILE_ID
                </code>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'https://drive.google.com/uc?export=view&id=FILE_ID',
                      'drive'
                    )
                  }
                  className="text-primary hover:text-primary-hover shrink-0"
                >
                  {copied === 'drive' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-amber-600">
                Note: Google Drive links may not display in some browsers due to
                hotlinking protection.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
