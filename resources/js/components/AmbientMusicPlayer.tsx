import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface AmbientMusicPlayerProps {
    src: string;
    volume?: number;
    storageKey?: string;
}

export function AmbientMusicPlayer({
    src,
    volume = 0.45,
    storageKey = 'laraskata_ambient_muted',
}: AmbientMusicPlayerProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isMuted, setIsMuted] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        try {
            return window.localStorage.getItem(storageKey) === '1';
        } catch {
            return false;
        }
    });
    const [isPlaying, setIsPlaying] = useState(false);
    const userMutedRef = useRef(isMuted);

    useEffect(() => {
        userMutedRef.current = isMuted;
    }, [isMuted]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.volume = volume;
        audio.loop = true;

        const tryPlay = () => {
            if (userMutedRef.current || document.hidden) return;
            audio
                .play()
                .then(() => {
                    setIsPlaying(true);
                    cleanupGestureListeners();
                })
                .catch(() => {
                    setIsPlaying(false);
                });
        };

        const handleFirstGesture = () => {
            if (!userMutedRef.current && audio.paused) {
                tryPlay();
            }
        };

        const cleanupGestureListeners = () => {
            window.removeEventListener('pointerdown', handleFirstGesture);
            window.removeEventListener('keydown', handleFirstGesture);
            window.removeEventListener('touchstart', handleFirstGesture);
        };

        // Attempt autoplay immediately on load
        if (!userMutedRef.current) {
            tryPlay();
            window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
            window.addEventListener('keydown', handleFirstGesture, { passive: true });
            window.addEventListener('touchstart', handleFirstGesture, { passive: true });
        }

        const handleVisibilityChange = () => {
            if (document.hidden) {
                if (!audio.paused) {
                    audio.pause();
                    setIsPlaying(false);
                }
            } else if (!userMutedRef.current) {
                tryPlay();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            cleanupGestureListeners();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            audio.pause();
        };
    }, [src, volume]);

    const handleToggle = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isMuted || audio.paused) {
            setIsMuted(false);
            userMutedRef.current = false;
            try {
                window.localStorage.setItem(storageKey, '0');
            } catch {
                // ignore storage error
            }
            audio
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        } else {
            setIsMuted(true);
            userMutedRef.current = true;
            try {
                window.localStorage.setItem(storageKey, '1');
            } catch {
                // ignore storage error
            }
            audio.pause();
            setIsPlaying(false);
        }
    };

    const soundOn = !isMuted && isPlaying;

    return (
        <>
            <audio ref={audioRef} src={src} preload="auto" loop />

            <button
                type="button"
                onClick={handleToggle}
                aria-label={soundOn ? 'Matikan suara latar' : 'Nyalakan suara latar'}
                title={soundOn ? 'Matikan suara latar' : 'Nyalakan suara latar'}
                className="fixed right-5 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#1C1917]/20 bg-white/95 px-3 py-2 text-[#1C1917] backdrop-blur-xs transition-colors hover:border-[#7F2B2B] hover:bg-[#FAF8F5]"
            >
                {soundOn ? (
                    <span className="relative inline-flex items-center">
                        <Volume2 className="size-4 text-[#7F2B2B]" strokeWidth={1.5} />
                    </span>
                ) : (
                    <VolumeX className="size-4 text-[#57534E]" strokeWidth={1.5} />
                )}
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] sm:inline">
                    {soundOn ? 'Suara Aktif' : 'Suara Mati'}
                </span>
            </button>
        </>
    );
}
