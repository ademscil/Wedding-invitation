'use client';
import { Check, Crown } from 'lucide-react';
import type { Template } from '@prisma/client';
import { getTemplateTheme } from '@/templates/registry';

export function ThemeChooser({
  templates,
  selected,
  choose,
}: {
  templates: Template[];
  selected: string | null;
  choose: (template: Template) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {templates.map((t) => {
        const { colors, fonts } = getTemplateTheme(t.componentName);
        const active = selected === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={active}
            className={
              'relative flex min-w-0 items-center gap-3 rounded-xl border p-2.5 text-left text-sm transition-colors ' +
              (active
                ? 'border-primary bg-primary-50 ring-1 ring-primary'
                : 'bg-white hover:border-primary-300')
            }
            onClick={() => choose(t)}
          >
            <span
              className="grid h-16 w-14 shrink-0 place-items-center rounded-lg border"
              style={{
                background: colors.background,
                color: colors.text,
                fontFamily: fonts.heading,
                fontSize: 23,
              }}
            >
              Aa
            </span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="font-semibold">{t.name}</span>
              <span className="flex items-center gap-1">
                {[
                  colors.primary,
                  colors.secondary,
                  colors.accent,
                  colors.background,
                ].map((color, i) => (
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/10"
                    key={i}
                    style={{ background: color }}
                  />
                ))}
                {t.isPremium && (
                  <Crown
                    aria-label="Premium"
                    size={15}
                    className="ml-1 text-secondary-600"
                  />
                )}
              </span>
            </span>
            {active && (
              <Check size={15} className="ml-auto shrink-0 text-primary" />
            )}
          </button>
        );
      })}
    </div>
  );
}
