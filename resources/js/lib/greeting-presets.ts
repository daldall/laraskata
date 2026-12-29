export interface GreetingPreset {
    key: string;
    label: string;
    opening_greeting: string;
    quote: string;
}

export const GREETING_PRESETS: GreetingPreset[] = [
    {
        key: 'islam',
        label: 'Islam',
        opening_greeting:
            "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
        quote: '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.” — QS. Ar-Rum: 21',
    },
    {
        key: 'kristen',
        label: 'Kristen / Katolik',
        opening_greeting:
            'Salam sejahtera dalam kasih Tuhan.\nDengan penuh sukacita dan ucapan syukur atas penyertaan-Nya, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara pemberkatan dan resepsi pernikahan kami.',
        quote: '“Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.” — Matius 19:6',
    },
    {
        key: 'hindu',
        label: 'Hindu',
        opening_greeting:
            'Om Swastyastu.\nAtas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa / Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara Pawiwahan (pernikahan) kami.',
        quote: '“Ihaiva stam ma vi yaustam, visvam ayur vyasnutam — Wahai pasangan pengantin, tetaplah bersatu, jangan terpisahkan, dan capailah kebahagiaan sepanjang hayat.” — Rg Veda X.85.42',
    },
    {
        key: 'buddha',
        label: 'Buddha',
        opening_greeting:
            'Namo Buddhaya.\nDengan memanjatkan puji syukur kepada Tuhan Yang Maha Esa serta Triratna, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari pernikahan kami.',
        quote: '“Kebahagiaan sejati tumbuh ketika dua hati berjalan bersama dengan kebajikan, kesetiaan, dan saling pengertian.”',
    },
    {
        key: 'nasional',
        label: 'Nasional / Umum',
        opening_greeting:
            'Dengan penuh rasa syukur dan kebahagiaan, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri momen spesial pernikahan kami serta memberikan doa restu bagi langkah baru kami berdua.',
        quote: '“Cinta sejati bukan tentang kesempurnaan, melainkan tentang kesediaan berjalan beriringan melewati setiap musim kehidupan.”',
    },
];

export function getCsrfToken(): string {
    if (typeof document === 'undefined') return '';
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta?.getAttribute('content') ?? '';
}

/**
 * Returns always-fresh CSRF request headers compatible with Laravel + Inertia SPA navigation.
 * Prefers the live `XSRF-TOKEN` cookie (`X-XSRF-TOKEN`) because `<meta name="csrf-token">`
 * becomes stale after login/logout via Inertia without a full page reload.
 */
export function getCsrfHeaders(): Record<string, string> {
    if (typeof document === 'undefined') return {};
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    if (match) {
        return { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) };
    }
    const token = getCsrfToken();
    return token ? { 'X-CSRF-TOKEN': token } : {};
}
