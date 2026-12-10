import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { SpecialConfig, SpecialKind } from '../types/theatre';

interface SpecialsHubViewProps {
  specials: SpecialConfig[];
  onOpenSpecial: (specialId: string) => void;
  onOpenAddModal: () => void;
  onDeleteCustomSpecial: (specialId: string) => void;
}

export function SpecialsHubView({
  specials,
  onOpenSpecial,
  onOpenAddModal,
  onDeleteCustomSpecial,
}: SpecialsHubViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | SpecialKind>('all');
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const visibleSpecials = useMemo(() => {
    if (kindFilter === 'all') return specials;
    return specials.filter((s) => s.kind === kindFilter);
  }, [specials, kindFilter]);

  const tourCount = specials.filter((s) => s.kind === 'show-tour').length;
  const courseCount = specials.filter((s) => s.kind === 'course').length;

  const getHeadingFontClass = (style: SpecialConfig['theme']['fontStyle']) => {
    if (style === 'hamilton') return 'font-hamilton';
    if (style === 'showman') return 'font-showman';
    return 'font-editorial';
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Editorial Curatorial Header */}
      <section className="flex flex-col justify-between gap-6 border-b border-[#E6E0D6] pb-8 lg:flex-row lg:items-end">
        <div>
          <div className="text-xs font-medium tracking-wider text-[#881337]">
            CURATED THEATRICAL SPECIALS · 专题馆
          </div>
          <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#1C1917] sm:text-4xl">
            剧目巡演与课程专题
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            将单部音乐剧的巡演版图与课程看戏排期独立策展，每座专题均拥有专属视觉配色、字体气质与交互地图。点击任意海报卡片即可进入对应二级专题页，或通过下方 JSON 配置随时扩展新剧目。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Category Filter */}
          <div
            role="tablist"
            aria-label="筛选专题类别"
            className="flex items-center rounded-lg border border-[#E6E0D6] bg-white p-1"
          >
            {(
              [
                { id: 'all', label: `全部 (${specials.length})` },
                { id: 'show-tour', label: `剧目巡演 (${tourCount})` },
                { id: 'course', label: `课程排期 (${courseCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={kindFilter === opt.id}
                onClick={() => setKindFilter(opt.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  kindFilter === opt.id
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#1C1917] bg-[#1C1917] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#332E2A]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            新增 / 导入专题
          </button>
        </div>
      </section>

      {/* Playbill Gallery Grid */}
      <section
        aria-label="专题列表"
        className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
      >
        {visibleSpecials.map((special) => {
          const { theme } = special;
          const fontClass = getHeadingFontClass(theme.fontStyle);
          const hasValidImage =
            Boolean(special.coverImage) && !failedImages.has(special.id);

          return (
            <article
              key={special.id}
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.borderColor,
              }}
              className="group flex flex-col overflow-hidden rounded-xl border transition-transform duration-200 hover:-translate-y-0.5"
            >
              {/* 16:9 Art-Directed Playbill Cover */}
              <button
                type="button"
                onClick={() => onOpenSpecial(special.id)}
                className="relative aspect-[16/10] w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                style={{ backgroundColor: theme.heroDarkBg }}
              >
                {hasValidImage ? (
                  <img
                    src={special.coverImage}
                    alt={special.coverAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => new Set(prev).add(special.id))
                    }
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col justify-between p-6"
                    style={{
                      background: `radial-gradient(circle at 80% 20%, ${theme.accent}66 0%, ${theme.heroDarkBg} 72%)`,
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] tracking-widest text-white/70">
                      <span>THEATRE ATLAS SPECIAL</span>
                      <span>{special.stops?.length ?? 0} STOPS</span>
                    </div>
                    <div
                      className={`${fontClass} text-3xl font-semibold text-white/95`}
                    >
                      {special.titleEn}
                    </div>
                  </div>
                )}

                {/* Measured contrast scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/28 to-transparent"
                />

                {/* Poster Overlay Typography */}
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="text-[11px] font-medium tracking-wider text-white/80">
                    {special.kicker}
                  </div>
                  <div
                    className={`${fontClass} mt-1 text-2xl font-semibold leading-tight text-white`}
                  >
                    {special.titleEn}
                  </div>
                </div>
              </button>

              {/* Card Body with Show-Specific Color Accents */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2
                      style={{ color: theme.inkPrimary }}
                      className="font-editorial text-lg font-semibold leading-snug"
                    >
                      {special.titleZh}
                    </h2>
                    {special.isCustom && (
                      <button
                        type="button"
                        aria-label={`删除自定义专题 ${special.titleZh}`}
                        onClick={() => onDeleteCustomSpecial(special.id)}
                        className="rounded p-1 text-[#78716C] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <p
                    style={{ color: theme.inkSecondary }}
                    className="mt-2 text-xs leading-relaxed"
                  >
                    {special.subtitle}
                  </p>

                  {/* Clean unboxed metadata */}
                  <div
                    style={{ borderColor: theme.borderColor }}
                    className="mt-4 space-y-1 border-t pt-3 text-xs"
                  >
                    <div className="flex items-center gap-1.5" style={{ color: theme.accent }}>
                      {special.kind === 'course' ? (
                        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-medium">{special.eraLabel}</span>
                    </div>
                    <div
                      style={{ color: theme.inkSecondary }}
                      className="truncate text-[11px]"
                    >
                      {special.locationSummary}
                    </div>
                  </div>
                </div>

                {/* Primary Entry Action */}
                <button
                  type="button"
                  onClick={() => onOpenSpecial(special.id)}
                  style={{
                    backgroundColor: theme.accent,
                  }}
                  className="mt-5 flex w-full items-center justify-between rounded-md px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                >
                  <span>
                    {special.kind === 'course'
                      ? '进入课程与看戏排期'
                      : `进入《${special.titleZh.split('·')[0].trim()}》专题`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Modular Update Workflow Note */}
      <section className="mt-10 rounded-xl border border-[#E6E0D6] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
              <Sparkles className="h-3.5 w-3.5 text-[#881337]" aria-hidden="true" />
              如何持续更新与新增专题？
            </div>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#57534E]">
              所有专题均由统一的数据注册表驱动：你可以直接点击右上角“新增 / 导入专题”在浏览器内新建并导出 JSON（自动保存至本地），也可以将导出的 JSON 追加到源码{' '}
              <code className="font-tabular rounded bg-[#F2EFE9] px-1.5 py-0.5 text-[#1C1917]">
                src/data/specialsRegistry.ts
              </code>{' '}
              中推送至 GitHub Pages，无需重写任何页面布局。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="shrink-0 whitespace-nowrap rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#EFECE6]"
          >
            打开专题新增器
          </button>
        </div>
      </section>
    </div>
  );
}
