import React, { useState } from 'react';
import {
  BedDouble,
  Camera,
  ChevronDown,
  ChevronUp,
  Coffee,
  Droplets,
  Gamepad2,
  Home,
  Laugh,
  MessageCircle,
  Mic,
  MicOff,
  Moon,
  Music,
  Pause,
  Play,
  Send,
  Shirt,
  Sparkles,
  Sun,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CameraPreset,
  FoodId,
  GameScreen,
  KURDISH_FOODS,
  KURDISH_OUTFITS,
  KurdishOutfitId,
  MenuPanel,
  RoomType,
  SORANI_QUICK_PROMPTS,
  TomAction,
  TomStats,
} from '../types/game';

interface GameHudProps {
  screen: GameScreen;
  room: RoomType;
  onStartGame: () => void;
  onResumeGame: () => void;
  onPauseGame: () => void;
  onExitToTitle: () => void;
  stats: TomStats;
  action: TomAction;
  speechText: string | null;
  isNight: boolean;
  onToggleNight: () => void;
  muted: boolean;
  onToggleMute: () => void;
  cameraPreset: CameraPreset;
  onCycleCamera: () => void;
  isRecording: boolean;
  onToggleMic: () => void;
  activePanel: MenuPanel;
  onTogglePanel: (panel: MenuPanel) => void;
  onTriggerAction: (action: TomAction) => void;
  onFeed: (foodId: FoodId) => void;
  outfitId: KurdishOutfitId;
  hasJamana: boolean;
  onSelectOutfit: (id: KurdishOutfitId) => void;
  onToggleJamana: () => void;
  onSendChat: (text: string) => Promise<void>;
  chatBusy: boolean;
  chatError: string | null;
}

export const GameHud: React.FC<GameHudProps> = ({
  screen,
  room,
  onStartGame,
  onResumeGame,
  onPauseGame,
  onExitToTitle,
  stats,
  action,
  speechText,
  isNight,
  onToggleNight,
  muted,
  onToggleMute,
  cameraPreset,
  onCycleCamera,
  isRecording,
  onToggleMic,
  activePanel,
  onTogglePanel,
  onTriggerAction,
  onFeed,
  outfitId,
  hasJamana,
  onSelectOutfit,
  onToggleJamana,
  onSendChat,
  chatBusy,
  chatError,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatBusy) return;
    setChatInput('');
    await onSendChat(trimmed);
  };

  if (screen === 'title') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8">
        <div className="pointer-events-auto mx-auto mt-2 flex max-w-xl flex-col items-center text-center">
          <div className="mb-3 flex items-center justify-center">
            <svg viewBox="0 0 120 72" className="h-14 w-24 drop-shadow-md" aria-hidden="true">
              <path
                d="M28 56 L18 16 L46 34 L74 34 L102 16 L92 56 Z"
                fill="#1c1917"
                stroke="#facc15"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="60" cy="44" r="11" fill="#facc15" />
              <path
                d="M60 27 L62.5 34 L60 32 L57.5 34 Z M60 61 L62.5 54 L60 56 L57.5 54 Z M43 44 L50 41.5 L48 44 L50 46.5 Z M77 44 L70 41.5 L72 44 L70 46.5 Z"
                fill="#fef08a"
              />
            </svg>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-5xl">
            AREZ TALKING TOM
          </h1>
          <p className="mt-1.5 text-lg font-bold text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] sm:text-xl">
            ئارێز تۆکینگ تۆم · ماڵی کوردی ٣D
          </p>
        </div>

        <div className="pointer-events-auto mx-auto mb-4 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onStartGame}
            className="btn-game animate-cta-float flex min-h-[54px] items-center gap-3 rounded-2xl bg-amber-500 px-9 py-3.5 text-lg font-extrabold text-stone-950 shadow-xl hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <Play className="h-5 w-5 fill-stone-950" />
            <span>دەستپێکردن</span>
          </button>
          <p className="rounded-xl bg-stone-950/88 px-4 py-1.5 text-center text-xs font-medium text-stone-200 sm:text-sm">
            دەست بدە سەر تۆم · کامێرا بسووڕێنە · بە مایک قسە بکە تا لاسایی بکاتەوە
          </p>
        </div>
      </div>
    );
  }

  const cameraLabel =
    cameraPreset === 'room' ? 'ژوور' : cameraPreset === 'face' ? 'دەم و چاو' : 'جلوبەرگ';
  const roomLabel =
    room === 'bathroom' ? 'حەمام' : room === 'bedroom' ? 'ژووری خەوتن' : 'ژووری دانیشتن';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top Minimal Status & Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-stone-700/70 bg-stone-950/92 px-3 py-2 text-xs text-stone-100 shadow-lg sm:gap-4 sm:px-4">
          <span className="hidden border-l border-stone-700 pl-3 text-xs font-bold text-amber-300 md:inline whitespace-nowrap">
            {roomLabel}
          </span>
          <NeedItem icon={<Utensils className="h-3.5 w-3.5 text-amber-400" />} label="خواردن" value={stats.hunger} color="bg-amber-400" />
          <NeedItem icon={<Droplets className="h-3.5 w-3.5 text-sky-400" />} label="پاکی" value={stats.hygiene} color="bg-sky-400" />
          <NeedItem icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" />} label="دڵخۆشی" value={stats.happiness} color="bg-emerald-400" />
          <NeedItem icon={<BedDouble className="h-3.5 w-3.5 text-rose-400" />} label="وزە" value={stats.energy} color="bg-rose-400" />
        </div>

        {/* Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-stone-700/70 bg-stone-950/92 p-1.5 shadow-lg">
          {room !== 'diwan' && (
            <button
              type="button"
              onClick={() => onTriggerAction('idle')}
              className="btn-game flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-bold text-stone-950 hover:bg-amber-400"
            >
              <Home className="h-4 w-4" />
              <span className="whitespace-nowrap">دیوەخان</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleNight}
            title={isNight ? 'گۆڕین بۆ ڕۆژ' : 'گۆڕین بۆ شەو'}
            className="btn-game flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-stone-100 hover:bg-stone-800"
          >
            {isNight ? <Moon className="h-4 w-4 text-sky-300" /> : <Sun className="h-4 w-4 text-amber-400" />}
            <span className="hidden sm:inline whitespace-nowrap">{isNight ? 'شەو' : 'ڕۆژ'}</span>
          </button>

          <button
            type="button"
            onClick={onCycleCamera}
            title="گۆڕینی گۆشەی کامێرا"
            className="btn-game flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-stone-100 hover:bg-stone-800"
          >
            <Camera className="h-4 w-4 text-amber-300" />
            <span className="hidden sm:inline whitespace-nowrap">{cameraLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'کردنەوەی دەنگ' : 'بێدەنگکردن'}
            className="btn-game flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-stone-100 hover:bg-stone-800"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={onPauseGame}
            title="پشوو"
            className="btn-game flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-stone-100 hover:bg-stone-800"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Speech Bubble */}
      {speechText && (
        <div className="pointer-events-none mx-auto mt-2 max-w-md px-3 sm:mr-6 sm:ml-auto">
          <div className="animate-speech-pop rounded-2xl border border-amber-400/60 bg-stone-950/94 px-4 py-2.5 text-center text-sm font-semibold text-amber-50 shadow-xl sm:text-base">
            {speechText}
          </div>
        </div>
      )}

      <div className="flex-1" />

      {/* Collapsible Bottom Thumb Dock */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-3xl flex-col items-center">
        {!dockCollapsed && activePanel === 'feed' && (
          <div className="animate-panel-pop mb-2 w-full rounded-2xl border border-stone-700/80 bg-stone-950/95 p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-amber-300">خواردنی کوردی هەڵبژێرە بۆ تۆم</span>
              <button
                type="button"
                onClick={() => onTogglePanel('none')}
                className="btn-game text-xs font-semibold text-stone-400 hover:text-white"
              >
                داخستن
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {KURDISH_FOODS.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => onFeed(food.id)}
                  className="btn-game flex min-h-[48px] flex-col items-center justify-center rounded-xl border border-stone-700/70 bg-stone-900 px-2 py-2 text-xs font-bold text-stone-100 hover:border-amber-400 hover:bg-stone-800"
                >
                  <span
                    className="mb-1 h-2.5 w-6 rounded-sm"
                    style={{ backgroundColor: food.accentHex }}
                  />
                  <span className="whitespace-nowrap">{food.nameKu}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!dockCollapsed && activePanel === 'wardrobe' && (
          <div className="animate-panel-pop mb-2 w-full rounded-2xl border border-stone-700/80 bg-stone-950/95 p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-amber-300">دۆڵابی جلی کوردی</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleJamana}
                  className={`btn-game min-h-[36px] rounded-lg px-3 text-xs font-bold ${
                    hasJamana ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-200'
                  }`}
                >
                  {hasJamana ? 'جامانە: لەسەرە' : 'جامانە: لابراوە'}
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePanel('none')}
                  className="btn-game text-xs font-semibold text-stone-400 hover:text-white"
                >
                  داخستن
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {KURDISH_OUTFITS.map((outfit) => {
                const selected = outfit.id === outfitId;
                return (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => onSelectOutfit(outfit.id)}
                    className={`btn-game flex min-h-[48px] items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold ${
                      selected
                        ? 'border-amber-400 bg-stone-800 text-amber-200'
                        : 'border-stone-700/70 bg-stone-900 text-stone-200 hover:bg-stone-800'
                    }`}
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-md border border-white/20"
                      style={{ background: outfit.previewCss }}
                    />
                    <span className="truncate">{outfit.nameKu}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!dockCollapsed && activePanel === 'chat' && (
          <div className="animate-panel-pop mb-2 w-full rounded-2xl border border-stone-700/80 bg-stone-950/95 p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-amber-300">گفتوگۆ بە کوردی سۆرانی لەگەڵ تۆم</span>
              <button
                type="button"
                onClick={() => onTogglePanel('none')}
                className="btn-game text-xs font-semibold text-stone-400 hover:text-white"
              >
                داخستن
              </button>
            </div>
            <div className="no-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto pb-1">
              {SORANI_QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={chatBusy}
                  onClick={() => void onSendChat(q)}
                  className="btn-game min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-stone-700 bg-stone-900 px-3 text-xs font-semibold text-stone-100 hover:border-amber-400 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={(e) => void handleChatSubmit(e)} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="بە کوردی سۆرانی بنووسە بۆ تۆم..."
                className="min-h-[44px] flex-1 rounded-xl border border-stone-700 bg-stone-900 px-3 text-sm text-white placeholder:text-stone-400 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatBusy || !chatInput.trim()}
                className="btn-game flex min-h-[44px] min-w-[48px] items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-bold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            {chatError && <p className="mt-1.5 text-xs font-medium text-rose-400">{chatError}</p>}
          </div>
        )}

        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="btn-game mb-1 flex min-h-[28px] items-center gap-1 rounded-t-xl border border-b-0 border-stone-700/80 bg-stone-950/92 px-3 py-1 text-[11px] font-semibold text-stone-300 hover:text-white"
        >
          {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{dockCollapsed ? 'پیشاندانی دوگمەکان' : 'شاردنەوە'}</span>
        </button>

        {!dockCollapsed && (
          <div className="no-scrollbar flex w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-stone-700/80 bg-stone-950/94 p-2 shadow-2xl sm:justify-center">
            <DockButton
              icon={isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              label={isRecording ? 'وەستان' : 'لاسایی دەنگ'}
              active={isRecording || action === 'listen' || action === 'repeat'}
              highlight={isRecording ? 'danger' : 'amber'}
              onClick={onToggleMic}
            />
            <DockButton
              icon={<MessageCircle className="h-5 w-5" />}
              label="قسەکردن"
              active={activePanel === 'chat'}
              onClick={() => onTogglePanel(activePanel === 'chat' ? 'none' : 'chat')}
            />
            <DockButton
              icon={<Utensils className="h-5 w-5" />}
              label="خواردن"
              active={activePanel === 'feed' || action === 'eat'}
              onClick={() => onTogglePanel(activePanel === 'feed' ? 'none' : 'feed')}
            />
            <DockButton
              icon={<Coffee className="h-5 w-5" />}
              label="چای کوردی"
              active={action === 'tea'}
              onClick={() => onTriggerAction('tea')}
            />
            <DockButton
              icon={<Music className="h-5 w-5" />}
              label="هەڵپەڕکێ"
              active={action === 'dance'}
              onClick={() => onTriggerAction(action === 'dance' ? 'idle' : 'dance')}
            />
            <DockButton
              icon={<Laugh className="h-5 w-5" />}
              label="پێکەنین"
              active={action === 'laugh'}
              onClick={() => onTriggerAction('laugh')}
            />
            <DockButton
              icon={<Droplets className="h-5 w-5" />}
              label="شۆردن"
              active={action === 'shower'}
              onClick={() => onTriggerAction(action === 'shower' ? 'idle' : 'shower')}
            />
            <DockButton
              icon={<Shirt className="h-5 w-5" />}
              label="جلوبەرگ"
              active={activePanel === 'wardrobe'}
              onClick={() => onTogglePanel(activePanel === 'wardrobe' ? 'none' : 'wardrobe')}
            />
            <DockButton
              icon={<Gamepad2 className="h-5 w-5" />}
              label="یاریکردن"
              active={action === 'play'}
              onClick={() => onTriggerAction('play')}
            />
            <DockButton
              icon={<BedDouble className="h-5 w-5" />}
              label={action === 'sleep' ? 'هەستان' : 'خەوتن'}
              active={action === 'sleep'}
              onClick={() => onTriggerAction(action === 'sleep' ? 'idle' : 'sleep')}
            />
          </div>
        )}
      </div>

      {screen === 'paused' && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-stone-950/85 p-4">
          <div className="animate-panel-pop w-full max-w-sm rounded-3xl border border-stone-700 bg-stone-900 p-6 text-center shadow-2xl">
            <h2 className="text-2xl font-extrabold text-white">یاریەکە وەستێنرا</h2>
            <p className="mt-2 text-sm text-stone-300">
              تۆم چاوەڕێی تۆ دەکات لە ماڵە کوردیەکەدا!
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={onResumeGame}
                className="btn-game min-h-[48px] rounded-xl bg-amber-500 px-5 py-3 text-base font-bold text-stone-950 hover:bg-amber-400"
              >
                بەردەوامبوون
              </button>
              <button
                type="button"
                onClick={onExitToTitle}
                className="btn-game min-h-[48px] rounded-xl border border-stone-700 bg-stone-800 px-5 py-3 text-sm font-semibold text-stone-200 hover:bg-stone-700"
              >
                گەڕانەوە بۆ شاشەی سەرەکی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface NeedItemProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}

const NeedItem: React.FC<NeedItemProps> = ({ icon, label, value, color }) => (
  <div className="flex items-center gap-1.5">
    {icon}
    <div className="flex flex-col">
      <div className="flex items-center gap-1 text-[10px] font-semibold text-stone-300">
        <span className="hidden sm:inline">{label}</span>
        <span className="tabular-nums text-white">{Math.round(value)}%</span>
      </div>
      <div className="h-1.5 w-10 overflow-hidden rounded-full bg-stone-800 sm:w-12">
        <div
          className={`h-full transition-all duration-300 ${color}`}
          style={{ width: `${Math.max(4, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  </div>
);

interface DockButtonProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  highlight?: 'amber' | 'danger';
  onClick: () => void;
}

const DockButton: React.FC<DockButtonProps> = ({
  icon,
  label,
  active = false,
  highlight,
  onClick,
}) => {
  let cls = 'border-stone-700/80 bg-stone-900 text-stone-100 hover:bg-stone-800 hover:border-stone-500';
  if (highlight === 'danger' && active) {
    cls = 'border-rose-400 bg-rose-600 text-white shadow-lg shadow-rose-600/30';
  } else if (active) {
    cls = 'border-amber-300 bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/25';
  } else if (highlight === 'amber') {
    cls = 'border-amber-500/60 bg-stone-900 text-amber-300 hover:bg-stone-800';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-game flex min-h-[54px] min-w-[62px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-1.5 ${cls}`}
    >
      <span className={active ? 'animate-icon-active' : ''}>{icon}</span>
      <span className="whitespace-nowrap text-[11px] font-bold">{label}</span>
    </button>
  );
};
