"use client";

import { useEffect, useState } from "react";

interface QuranVerse {
  arabic: string;
  translation: string;
  surah: string;
  ayah: number;
}

export function QuranVerseClient() {
  const [verse, setVerse] = useState<QuranVerse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchVerse() {
      try {
        // Use day of year as seed for "daily" verse
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now.getTime() - start.getTime();
        const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

        // Pick ayah from a curated range (1-286 from Al-Baqarah for variety)
        const ayahNumber = (dayOfYear % 286) + 1;

        const [arabicRes, translationRes] = await Promise.all([
          fetch(
            `https://api.alquran.cloud/v1/ayah/2:${ayahNumber}/ar.alafasy`
          ),
          fetch(`https://api.alquran.cloud/v1/ayah/2:${ayahNumber}/en.sahih`),
        ]);

        if (!arabicRes.ok || !translationRes.ok) throw new Error("API error");

        const arabicData = await arabicRes.json();
        const translationData = await translationRes.json();

        setVerse({
          arabic: arabicData.data.text,
          translation: translationData.data.text,
          surah: translationData.data.surah.englishName,
          ayah: translationData.data.numberInSurah,
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchVerse();
  }, []);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-8 text-center shadow-sm sm:p-12">
      {/* Decorative bismillah accent */}
      <div className="mb-6 flex items-center justify-center">
        <div className="h-px flex-1 bg-border" />
        <span className="px-4 text-accent text-lg">✦</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="mx-auto h-8 w-3/4 rounded bg-surface-muted" />
          <div className="mx-auto h-8 w-2/3 rounded bg-surface-muted" />
          <div className="mx-auto mt-6 h-4 w-5/6 rounded bg-surface-muted" />
          <div className="mx-auto h-4 w-4/6 rounded bg-surface-muted" />
          <div className="mx-auto mt-4 h-3 w-1/3 rounded bg-surface-muted" />
        </div>
      ) : error ? (
        <div className="space-y-2">
          <p className="text-foreground-muted">
            Unable to load today's verse.
          </p>
          <button
            onClick={() => {
              setError(false);
              setLoading(true);
              window.location.reload();
            }}
            className="text-sm text-primary underline hover:text-primary-hover"
          >
            Try again
          </button>
        </div>
      ) : verse ? (
        <div className="space-y-6">
          {/* Arabic text */}
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-2xl leading-[2] text-foreground sm:text-3xl"
          >
            {verse.arabic}
          </p>

          {/* Translation */}
          <p className="text-base leading-relaxed text-foreground-muted">
            &ldquo;{verse.translation}&rdquo;
          </p>

          {/* Reference */}
          <p className="text-sm tracking-wide text-accent">
            {verse.surah} : Ayah {verse.ayah}
          </p>
        </div>
      ) : null}

      {/* Decorative bottom accent */}
      <div className="mt-6 flex items-center justify-center">
        <div className="h-px flex-1 bg-border" />
        <span className="px-4 text-accent text-lg">✦</span>
        <div className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}