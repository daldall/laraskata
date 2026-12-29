import type { MusicTrackItem } from '@/types/invitation';

export type MusicCategoryKey = 'all' | 'romantis' | 'islami' | 'ulang-tahun';

export const MUSIC_CATEGORIES: Array<{ key: MusicCategoryKey; label: string }> = [
    { key: 'all', label: 'Semua' },
    { key: 'romantis', label: 'Romantis' },
    { key: 'islami', label: 'Islami' },
    { key: 'ulang-tahun', label: 'Ulang Tahun' },
];

export function getTrackCategory(track: MusicTrackItem): Exclude<MusicCategoryKey, 'all'> | 'lainnya' {
    const path = track.path.toLowerCase();
    const note = (track.license_note ?? '').toLowerCase();

    if (path.includes('/islami/') || note.includes('islami')) return 'islami';
    if (path.includes('/ulang-tahun/') || note.includes('ulang tahun')) return 'ulang-tahun';
    if (path.includes('/romantis/') || note.includes('romantis')) return 'romantis';

    return 'lainnya';
}

export function getTrackCategoryLabel(track: MusicTrackItem): string {
    const key = getTrackCategory(track);
    if (key === 'islami') return 'Islami';
    if (key === 'ulang-tahun') return 'Ulang Tahun';
    if (key === 'romantis') return 'Romantis';
    return 'Umum';
}

export function filterTracksByCategory(tracks: MusicTrackItem[], category: MusicCategoryKey): MusicTrackItem[] {
    if (category === 'all') return tracks;
    return tracks.filter((track) => getTrackCategory(track) === category);
}
