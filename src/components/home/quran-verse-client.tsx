interface QuranVerse {
  arabic: string;
  translation: string;
  surah: string;
  ayah: number;
}

export function QuranVerseClient({ verse }: { verse: QuranVerse | null }) {
  if (!verse) {
    return (
      <div className="border-border bg-surface mx-auto max-w-2xl rounded-2xl border p-8 text-center shadow-sm">
        <div className="mb-6 flex items-center justify-center">
          <div className="bg-border h-px flex-1" />
          <span className="text-accent px-4 text-lg">✦</span>
          <div className="bg-border h-px flex-1" />
        </div>
        <p className="text-foreground-muted">
          Unable to load today&apos;s verse. Please check back later.
        </p>
        <div className="mt-6 flex items-center justify-center">
          <div className="bg-border h-px flex-1" />
          <span className="text-accent px-4 text-lg">✦</span>
          <div className="bg-border h-px flex-1" />
        </div>
      </div>
    );
  }

  return (
    <div className="border-border bg-surface mx-auto max-w-2xl rounded-2xl border p-8 text-center shadow-sm sm:p-12">
      {/* Decorative bismillah accent */}
      <div className="mb-6 flex items-center justify-center">
        <div className="bg-border h-px flex-1" />
        <span className="text-accent px-4 text-lg">✦</span>
        <div className="bg-border h-px flex-1" />
      </div>

      {/* Arabic text */}
      <p
        dir="rtl"
        lang="ar"
        className="font-arabic text-foreground text-2xl leading-[2] sm:text-3xl"
      >
        {verse.arabic}
      </p>

      {/* Translation */}
      <p className="text-foreground-muted mt-6 text-base leading-relaxed">
        &ldquo;{verse.translation}&rdquo;
      </p>

      {/* Reference */}
      <p className="text-accent mt-4 text-sm tracking-wide">
        {verse.surah} : Ayah {verse.ayah}
      </p>

      {/* Decorative bottom accent */}
      <div className="mt-6 flex items-center justify-center">
        <div className="bg-border h-px flex-1" />
        <span className="text-accent px-4 text-lg">✦</span>
        <div className="bg-border h-px flex-1" />
      </div>
    </div>
  );
}
