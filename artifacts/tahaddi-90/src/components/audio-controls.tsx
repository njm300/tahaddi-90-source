import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLanguage } from "@/lib/i18n";
import { setMuted, sfx, useMuted } from "@/lib/sound";
import { cn } from "@/lib/utils";

const MUSIC_KEY = "t90-music-enabled";

function getMusicPreference() {
  try {
    return localStorage.getItem(MUSIC_KEY) === "1";
  } catch {
    return false;
  }
}

function saveMusicPreference(enabled: boolean) {
  try {
    localStorage.setItem(MUSIC_KEY, enabled ? "1" : "0");
  } catch {
    // Audio still works for the current session when storage is unavailable.
  }
}

export function AudioControls() {
  const { language, t } = useLanguage();
  const muted = useMuted();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playError, setPlayError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (getMusicPreference()) {
      audio.volume = 0.16;
      audio.play().then(() => setIsPlaying(true)).catch(() => {
        // Browsers can block playback until the user interacts with the page.
      });
    }

    return () => audio.pause();
  }, []);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      setPlayError(false);
      saveMusicPreference(false);
      return;
    }

    audio.volume = 0.16;
    try {
      await audio.play();
      setIsPlaying(true);
      setPlayError(false);
      saveMusicPreference(true);
    } catch {
      setPlayError(true);
      saveMusicPreference(false);
    }
  };

  const toggleEffects = () => {
    setMuted(!muted);
    if (muted) setTimeout(() => sfx.click(), 30);
  };

  return (
    <>
      <audio ref={audioRef} src="/tahaddi-background.mp3" preload="none" loop aria-hidden="true" />
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="btn-ghost-stage grid h-9 w-9 place-items-center rounded-xl"
            aria-label={t("إعدادات الصوت")}
            title={t("إعدادات الصوت")}
            data-testid="button-audio-controls"
          >
            <Music2 className={cn("h-4 w-4", isPlaying && "text-primary")} />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align={language === "ar" ? "start" : "end"}
          sideOffset={8}
          dir={language === "ar" ? "rtl" : "ltr"}
          className="w-[min(20rem,calc(100vw-1.5rem))] border-primary/25 bg-card p-4 text-foreground shadow-2xl"
        >
          <div className="mb-3">
            <h2 className="font-display text-base font-black">{t("إعدادات الصوت")}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t("لن تبدأ الموسيقى تلقائياً حتى تضغط تشغيل.")}</p>
          </div>

          <button
            type="button"
            onClick={() => void toggleMusic()}
            className="flex w-full items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.07] p-3 text-start transition-colors hover:bg-primary/[0.12]"
            aria-pressed={isPlaying}
            data-testid="button-toggle-music"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{t(isPlaying ? "إيقاف الموسيقى" : "تشغيل الموسيقى")}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {isPlaying ? t("تعمل الآن") : t("الموسيقى الخلفية")}
              </span>
            </span>
          </button>

          {playError && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {t("تعذر تشغيل الموسيقى. تحقق من الصوت ثم أعد المحاولة.")}
            </p>
          )}

          <div className="mt-3 flex items-center gap-3 rounded-xl border border-border p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-primary" />}
            </span>
            <span className="min-w-0 flex-1 font-bold">{t("المؤثرات الصوتية")}</span>
            <button
              type="button"
              onClick={toggleEffects}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold hover:border-primary/40"
              aria-pressed={!muted}
              aria-label={muted ? t("تشغيل الصوت") : t("كتم الصوت")}
              data-testid="button-toggle-sound"
            >
              {t(muted ? "موقوفة" : "مفعّلة")}
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
