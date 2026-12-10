import { useState, type FormEvent } from 'react';
import { Code, Plus, X } from 'lucide-react';
import { THEME_PRESETS } from '../data/specialsRegistry';
import type { SpecialConfig } from '../types/theatre';
import {
  SAMPLE_SPECIAL_JSON,
  createCustomTourSpecial,
  parseImportedSpecialJson,
} from '../utils/specialsEngine';

interface AddSpecialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSpecial: (special: SpecialConfig) => void;
}

export function AddSpecialModal({
  isOpen,
  onClose,
  onAddSpecial,
}: AddSpecialModalProps) {
  const [mode, setMode] = useState<'form' | 'json'>('form');
  const [titleZh, setTitleZh] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [themePresetId, setThemePresetId] = useState('emeraldOz');
  const [cityZh, setCityZh] = useState('伦敦西区');
  const [countryZh, setCountryZh] = useState('英国');
  const [venue, setVenue] = useState('');
  const [venueZh, setVenueZh] = useState('');
  const [latStr, setLatStr] = useState('51.5112');
  const [lngStr, setLngStr] = useState('-0.1286');
  const [dateRange, setDateRange] = useState('2027年驻演中');
  const [ticketRange, setTicketRange] = useState('£30–120');
  const [formError, setFormError] = useState<string | null>(null);

  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const lat = Number(latStr);
    const lng = Number(lngStr);

    if (!titleZh.trim() || !titleEn.trim() || !venue.trim() || !cityZh.trim()) {
      setFormError('请完整填写剧目中文名、英文名、城市及首站剧院名称。');
      return;
    }
    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setFormError('请输入合法的经纬度坐标（例如伦敦 51.5112, -0.1286）。');
      return;
    }

    const created = createCustomTourSpecial({
      titleZh,
      titleEn,
      subtitle,
      themePresetId,
      cityZh,
      countryZh,
      venue,
      venueZh,
      lat,
      lng,
      dateRange,
      ticketRange,
    });
    setFormError(null);
    onAddSpecial(created);
    setTitleZh('');
    setTitleEn('');
    setSubtitle('');
    setVenue('');
    setVenueZh('');
    onClose();
  };

  const handleJsonImport = () => {
    if (!jsonText.trim()) {
      setJsonError('请先粘贴专题 JSON 配置，或点击“载入《魔法坏女巫》示例”。');
      return;
    }
    const { special, error } = parseImportedSpecialJson(jsonText);
    if (error || !special) {
      setJsonError(error ?? '导入失败');
      return;
    }
    setJsonError(null);
    onAddSpecial(special);
    setJsonText('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="新增或导入专题"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E6E0D6] bg-[#FBF9F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E6E0D6] px-6 py-4">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
              新增 / 导入剧目专题
            </h2>
            <p className="text-xs text-[#78716C]">
              新建的专题会即时保存在本地浏览器，并可随时复制 JSON 追加至 GitHub 源码。
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭新增专题窗口"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#78716C] hover:bg-[#EAE4D9] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="border-b border-[#E6E0D6] bg-[#F6F3EC] px-6 py-2.5">
          <div className="inline-flex rounded-lg border border-[#E6E0D6] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode('form')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'form'
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              表单快速新建
            </button>
            <button
              type="button"
              onClick={() => setMode('json')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'json'
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Code className="h-3.5 w-3.5" aria-hidden="true" />
              粘贴 JSON 配置
            </button>
          </div>
        </div>

        {mode === 'form' ? (
          <form onSubmit={handleFormSubmit} className="space-y-4 p-6">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="special-title-zh"
                  className="block text-xs font-medium text-[#44403C]"
                >
                  专题中文标题 *
                </label>
                <input
                  id="special-title-zh"
                  type="text"
                  value={titleZh}
                  onChange={(e) => setTitleZh(e.target.value)}
                  placeholder="例如：剧院魅影 · 伦敦与巴黎"
                  className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#881337] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="special-title-en"
                  className="block text-xs font-medium text-[#44403C]"
                >
                  英文原名 *
                </label>
                <input
                  id="special-title-en"
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="例如：The Phantom of the Opera"
                  className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#881337] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="special-subtitle"
                className="block text-xs font-medium text-[#44403C]"
              >
                策展简介
              </label>
              <input
                id="special-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="简述这部剧的巡演看点、氛围或看戏攻略"
                className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#881337] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="special-theme"
                className="block text-xs font-medium text-[#44403C]"
              >
                剧目艺术配色与字体主题
              </label>
              <select
                id="special-theme"
                value={themePresetId}
                onChange={(e) => setThemePresetId(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#881337] focus:outline-none"
              >
                {Object.values(THEME_PRESETS).map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-[#E6E0D6] pt-4">
              <div className="text-xs font-semibold text-[#1C1917]">
                首站剧场坐标信息
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="special-city"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    城市 *
                  </label>
                  <input
                    id="special-city"
                    type="text"
                    value={cityZh}
                    onChange={(e) => setCityZh(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-country"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    国家 / 地区
                  </label>
                  <input
                    id="special-country"
                    type="text"
                    value={countryZh}
                    onChange={(e) => setCountryZh(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-venue"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    剧院英文名 *
                  </label>
                  <input
                    id="special-venue"
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="例如：His Majesty's Theatre"
                    className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-venue-zh"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    剧院中文名
                  </label>
                  <input
                    id="special-venue-zh"
                    type="text"
                    value={venueZh}
                    onChange={(e) => setVenueZh(e.target.value)}
                    placeholder="例如：国王陛下剧院"
                    className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-lat"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    纬度 (lat) *
                  </label>
                  <input
                    id="special-lat"
                    type="text"
                    value={latStr}
                    onChange={(e) => setLatStr(e.target.value)}
                    className="font-tabular mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-lng"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    经度 (lng) *
                  </label>
                  <input
                    id="special-lng"
                    type="text"
                    value={lngStr}
                    onChange={(e) => setLngStr(e.target.value)}
                    className="font-tabular mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-dates"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    演出档期
                  </label>
                  <input
                    id="special-dates"
                    type="text"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="special-price"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    参考票价
                  </label>
                  <input
                    id="special-price"
                    type="text"
                    value={ticketRange}
                    onChange={(e) => setTicketRange(e.target.value)}
                    className="font-tabular mt-1 w-full rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#881337] px-5 py-2 text-xs font-medium text-white hover:bg-[#6F0F2D]"
              >
                保存并加入专题馆
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#57534E]">
                粘贴符合格式的 JSON（可一次导入多站巡演路线），导入后立即可预览。
              </span>
              <button
                type="button"
                onClick={() => {
                  setJsonText(SAMPLE_SPECIAL_JSON);
                  setJsonError(null);
                }}
                className="text-xs font-medium text-[#881337] hover:underline"
              >
                载入《魔法坏女巫》双城 JSON 示例
              </button>
            </div>

            {jsonError && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
              >
                {jsonError}
              </div>
            )}

            <textarea
              aria-label="专题 JSON 配置内容"
              rows={12}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='{"id": "wicked-tour", "kind": "show-tour", "titleZh": "...", "titleEn": "...", "theme": "emeraldOz", "stops": [...]}'
              className="font-tabular w-full rounded-lg border border-[#E6E0D6] bg-white p-3.5 text-xs leading-relaxed text-[#1C1917] focus:border-[#881337] focus:outline-none"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleJsonImport}
                className="rounded-md bg-[#881337] px-5 py-2 text-xs font-medium text-white hover:bg-[#6F0F2D]"
              >
                校验并导入专题
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
