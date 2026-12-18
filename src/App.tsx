import { useCallback, useEffect, useRef, useState } from 'react';
import { kurdishAudio } from './audio/kurdishAudio';
import { GameHud } from './components/GameHud';
import { TomViewport } from './components/TomViewport';
import {
  CameraPreset,
  FoodId,
  GameScreen,
  HitZone,
  KURDISH_FOODS,
  KurdishOutfitId,
  MenuPanel,
  TOUCH_REACTIONS_KU,
  TomAction,
  TomStats,
} from './types/game';

const SAVED_PREFS_KEY = 'arez_talking_tom_prefs_v1';

interface SavedPrefs {
  outfitId: KurdishOutfitId;
  hasJamana: boolean;
  isNight: boolean;
}

function loadPrefs(): SavedPrefs {
  try {
    const raw = localStorage.getItem(SAVED_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
      return {
        outfitId: parsed.outfitId || 'emerald_kurdi',
        hasJamana: parsed.hasJamana ?? true,
        isNight: parsed.isNight ?? false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { outfitId: 'emerald_kurdi', hasJamana: true, isNight: false };
}

export default function App() {
  const initialPrefs = useRef(loadPrefs()).current;

  const [screen, setScreen] = useState<GameScreen>('title');
  const [action, setAction] = useState<TomAction>('idle');
  const [actionStamp, setActionStamp] = useState(0);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [outfitId, setOutfitId] = useState<KurdishOutfitId>(initialPrefs.outfitId);
  const [hasJamana, setHasJamana] = useState<boolean>(initialPrefs.hasJamana);
  const [isNight, setIsNight] = useState<boolean>(initialPrefs.isNight);
  const [muted, setMuted] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('room');
  const [cameraPresetStamp, setCameraPresetStamp] = useState(0);
  const [activeFood, setActiveFood] = useState<FoodId>('kebab');
  const [activePanel, setActivePanel] = useState<MenuPanel>('none');
  const [isRecording, setIsRecording] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [stats, setStats] = useState<TomStats>({
    hunger: 78,
    hygiene: 84,
    happiness: 86,
    energy: 82,
  });

  const activeRoom =
    screen === 'title'
      ? 'diwan'
      : action === 'shower'
        ? 'bathroom'
        : action === 'sleep'
          ? 'bedroom'
          : 'diwan';

  const actionTimeoutRef = useRef<number | null>(null);
  const speechTimeoutRef = useRef<number | null>(null);

  const clearActionTimer = () => {
    if (actionTimeoutRef.current !== null) {
      clearTimeout(actionTimeoutRef.current);
      actionTimeoutRef.current = null;
    }
  };

  const showSpeech = useCallback((text: string, durationMs = 3400) => {
    setSpeechText(text);
    if (speechTimeoutRef.current !== null) {
      clearTimeout(speechTimeoutRef.current);
    }
    speechTimeoutRef.current = window.setTimeout(() => {
      setSpeechText(null);
    }, durationMs);
  }, []);

  const startTimedAction = useCallback(
    (nextAction: TomAction, durationMs?: number) => {
      clearActionTimer();
      kurdishAudio.stopDanceMusic();
      setAction(nextAction);
      setActionStamp((n) => n + 1);

      if (durationMs && durationMs > 0) {
        actionTimeoutRef.current = window.setTimeout(() => {
          setAction('idle');
        }, durationMs);
      }
    },
    [],
  );

  // Persist user preferences in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        SAVED_PREFS_KEY,
        JSON.stringify({ outfitId, hasJamana, isNight }),
      );
    } catch {
      // ignore storage quota
    }
  }, [outfitId, hasJamana, isNight]);

  // Gentle real-time need meter progression while playing
  useEffect(() => {
    if (screen !== 'playing') return;
    const timer = window.setInterval(() => {
      setStats((prev) => ({
        hunger: Math.max(10, prev.hunger - 0.35),
        hygiene: Math.max(12, prev.hygiene - 0.22),
        happiness: Math.max(15, prev.happiness - 0.25),
        energy:
          action === 'sleep'
            ? Math.min(100, prev.energy + 3.2)
            : Math.max(10, prev.energy - 0.25),
      }));
    }, 2500);
    return () => clearInterval(timer);
  }, [screen, action]);

  // Keyboard shortcuts for desktop accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setScreen('playing');
        kurdishAudio.playMeow(1.05);
        const line = 'سڵاو! من تۆمم، بەخێربێیت بۆ ماڵە کوردیەکەم!';
        kurdishAudio.speakKurdishPhrase(line);
        showSpeech(line, 3600);
      } else if (e.key === 'Escape') {
        if (screen === 'playing') setScreen('paused');
        else if (screen === 'paused') setScreen('playing');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, showSpeech]);

  const handleStartGame = () => {
    setScreen('playing');
    kurdishAudio.playMeow(1.05);
    const welcome = 'سڵاو هاوڕێ! من تۆمم، زۆر خۆشحاڵم کە هاتیت!';
    const dur = kurdishAudio.speakKurdishPhrase(welcome);
    startTimedAction('talk', dur * 1000);
    showSpeech(welcome, 3800);
  };

  const handleToggleNight = () => {
    setIsNight((prev) => {
      const next = !prev;
      const msg = next
        ? 'شەو هات، ئاسمانی کوردستان پڕە لە ئەستێرە!'
        : 'بەیانیت باش! خۆر هەڵهات و ماڵەکەمان ڕووناک بووەوە!';
      showSpeech(msg, 2800);
      return next;
    });
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      kurdishAudio.setMuted(next);
      return next;
    });
  };

  const handleCycleCamera = () => {
    setCameraPreset((prev) => {
      const next: CameraPreset =
        prev === 'room' ? 'face' : prev === 'face' ? 'outfit' : 'room';
      return next;
    });
    setCameraPresetStamp((n) => n + 1);
  };

  const handleTriggerAction = (nextAction: TomAction) => {
    setActivePanel('none');

    if (nextAction === 'idle') {
      startTimedAction('idle');
      return;
    }

    if (nextAction === 'laugh') {
      kurdishAudio.playLaugh();
      startTimedAction('laugh', 2200);
      showSpeech('هاهاها! زۆر پێکەنیناوییە!', 2200);
      setStats((s) => ({ ...s, happiness: Math.min(100, s.happiness + 10) }));
      return;
    }

    if (nextAction === 'dance') {
      clearActionTimer();
      setAction('dance');
      setActionStamp((n) => n + 1);
      kurdishAudio.startDanceMusic();
      showSpeech('هەڵپەڕکێی کوردی لەگەڵ هاوڕێکانم! دەست بگرن با هەڵپەڕین!', 4200);
      setStats((s) => ({
        ...s,
        happiness: Math.min(100, s.happiness + 18),
        energy: Math.max(8, s.energy - 8),
      }));
      actionTimeoutRef.current = window.setTimeout(() => {
        kurdishAudio.stopDanceMusic();
        setAction('idle');
      }, 9500);
      return;
    }

    if (nextAction === 'tea') {
      kurdishAudio.playTeaSip();
      startTimedAction('tea', 3400);
      showSpeech('ئۆۆۆف! هیچ شتێک وەک چای گەرمی ئێستیکان خۆش نییە!', 3400);
      setStats((s) => ({
        ...s,
        energy: Math.min(100, s.energy + 18),
        happiness: Math.min(100, s.happiness + 12),
      }));
      return;
    }

    if (nextAction === 'shower') {
      kurdishAudio.playShowerBubbles();
      startTimedAction('shower', 5200);
      showSpeech('لە حەمامم! ئای کە فێنک و پاک و خاوێن بوومەوە!', 4200);
      setStats((s) => ({
        ...s,
        hygiene: Math.min(100, s.hygiene + 38),
        happiness: Math.min(100, s.happiness + 10),
      }));
      return;
    }

    if (nextAction === 'play') {
      kurdishAudio.playDafBeat();
      startTimedAction('play', 4200);
      showSpeech('یاریکردن زۆر خۆشە! بیکێشە بە تۆپەکەدا!', 3400);
      setStats((s) => ({
        ...s,
        happiness: Math.min(100, s.happiness + 18),
        energy: Math.max(10, s.energy - 6),
      }));
      return;
    }

    if (nextAction === 'sleep') {
      kurdishAudio.playYawnSleep();
      startTimedAction('sleep');
      setIsNight(true);
      showSpeech('شەوتان شاد... لە ژووری خەوتن لەسەر جێگاکەم دەخەوم ززز...', 3600);
    }
  };

  const handleFeed = (foodId: FoodId) => {
    const food = KURDISH_FOODS.find((f) => f.id === foodId) ?? KURDISH_FOODS[0];
    setActiveFood(foodId);
    setActivePanel('none');
    kurdishAudio.playEatCrunch();
    startTimedAction('eat', 2600);
    showSpeech(food.reactionKu, 3000);
    setStats((s) => ({
      ...s,
      hunger: Math.min(100, s.hunger + food.hungerBoost),
      happiness: Math.min(100, s.happiness + food.happinessBoost),
    }));
  };

  const handleHitZone = useCallback(
    (zone: HitZone) => {
      const lines = TOUCH_REACTIONS_KU[zone];
      const line = lines[Math.floor(Math.random() * lines.length)];
      showSpeech(line, 2600);

      if (zone === 'head' || zone === 'ears') {
        kurdishAudio.playPurr();
        startTimedAction('headReact', 1600);
        setStats((s) => ({ ...s, happiness: Math.min(100, s.happiness + 6) }));
      } else if (zone === 'belly') {
        kurdishAudio.playBellyGiggle();
        startTimedAction('bellyReact', 1800);
        setStats((s) => ({ ...s, happiness: Math.min(100, s.happiness + 8) }));
      } else if (zone === 'leftFoot' || zone === 'rightFoot') {
        kurdishAudio.playFootYelp();
        startTimedAction('footReact', 1500);
      } else if (zone === 'tail') {
        kurdishAudio.playMeow(1.32);
        startTimedAction('tailReact', 1400);
      }
    },
    [showSpeech, startTimedAction],
  );

  const handleToggleMic = async () => {
    if (!isRecording) {
      setActivePanel('none');
      const ok = await kurdishAudio.startListening();
      if (ok) {
        setIsRecording(true);
        startTimedAction('listen');
        showSpeech('گوێم لێتە! شتێک بڵێ با بە دەنگی خۆش لاسایت بکەمەوە!', 4000);
      } else {
        // Fallback if mic unavailable or denied: open Sorani Kurdish chat + funny demo repeat
        showSpeech('مایکرۆفۆن بەردەست نییە — لێرە بنووسە با تۆم قسەت لەگەڵ بکات!', 3200);
        setActivePanel('chat');
      }
    } else {
      setIsRecording(false);
      const { durationSec, hadAudio } = await kurdishAudio.stopAndRepeatFunnyVoice();
      if (hadAudio && durationSec > 0) {
        startTimedAction('repeat', durationSec * 1000 + 300);
        showSpeech('هاها! گوێ لە دەنگە خۆشەکەم بگرە!', durationSec * 1000 + 500);
        setStats((s) => ({ ...s, happiness: Math.min(100, s.happiness + 10) }));
      } else {
        const fallback = 'دەنگێکم نەبیست! دووبارە مایک بگرە و قسە بکە!';
        const d = kurdishAudio.speakKurdishPhrase(fallback);
        startTimedAction('talk', d * 1000);
        showSpeech(fallback, 2800);
      }
    }
  };

  const handleSendChat = async (text: string) => {
    setChatBusy(true);
    setChatError(null);
    startTimedAction('listen');
    try {
      const res = await fetch('/api/tom/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          isNight,
          stats,
        }),
      });
      const data = (await res.json()) as { reply?: string; mood?: string; error?: string };
      if (!res.ok || !data.reply) {
        setChatError(data.error || 'هەڵەیەک ڕوویدا لە وەڵامدانەوەی تۆم.');
        setAction('idle');
        return;
      }

      const durSec = kurdishAudio.speakKurdishPhrase(data.reply);
      const moodMap: Record<string, TomAction> = {
        talk: 'talk',
        laugh: 'laugh',
        dance: 'dance',
        tea: 'tea',
        eat: 'eat',
        happy: 'talk',
      };
      const nextAct = moodMap[data.mood || 'talk'] || 'talk';
      if (nextAct === 'laugh') kurdishAudio.playLaugh();
      startTimedAction(nextAct, Math.max(2400, durSec * 1000));
      showSpeech(data.reply, Math.max(3800, durSec * 1000 + 600));
      setStats((s) => ({ ...s, happiness: Math.min(100, s.happiness + 8) }));
    } catch {
      setChatError('پەیوەندی بە سێرڤەرەوە نەکرا.');
      setAction('idle');
    } finally {
      setChatBusy(false);
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-stone-950">
      <TomViewport
        screen={screen}
        room={activeRoom}
        action={action}
        actionStamp={actionStamp}
        outfitId={outfitId}
        hasJamana={hasJamana}
        isNight={isNight}
        cameraPreset={cameraPreset}
        cameraPresetStamp={cameraPresetStamp}
        activeFood={activeFood}
        onHitZone={handleHitZone}
      />

      <GameHud
        screen={screen}
        room={activeRoom}
        onStartGame={handleStartGame}
        onResumeGame={() => setScreen('playing')}
        onPauseGame={() => {
          kurdishAudio.stopDanceMusic();
          setScreen('paused');
        }}
        onExitToTitle={() => {
          kurdishAudio.stopDanceMusic();
          setAction('idle');
          setActivePanel('none');
          setScreen('title');
        }}
        stats={stats}
        action={action}
        speechText={speechText}
        isNight={isNight}
        onToggleNight={handleToggleNight}
        muted={muted}
        onToggleMute={handleToggleMute}
        cameraPreset={cameraPreset}
        onCycleCamera={handleCycleCamera}
        isRecording={isRecording}
        onToggleMic={() => void handleToggleMic()}
        activePanel={activePanel}
        onTogglePanel={setActivePanel}
        onTriggerAction={handleTriggerAction}
        onFeed={handleFeed}
        outfitId={outfitId}
        hasJamana={hasJamana}
        onSelectOutfit={(id) => {
          setOutfitId(id);
          kurdishAudio.playMeow(1.1);
          showSpeech('واو! ئەم جلی کوردیە زۆر جوانە!', 2600);
        }}
        onToggleJamana={() => {
          setHasJamana((v) => !v);
          kurdishAudio.playMeow(1.15);
        }}
        onSendChat={handleSendChat}
        chatBusy={chatBusy}
        chatError={chatError}
      />
    </main>
  );
}
