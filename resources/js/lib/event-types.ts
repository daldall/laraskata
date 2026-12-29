import type { EventTypeKey, InvitationData } from '@/types/invitation';

export interface EventTypeConfig {
    key: EventTypeKey;
    label: string;
    invitationHeading: string;
    tabTitle: string;
    sectionTitle: string;
    primaryLabel: string;
    primaryNicknameLabel: string;
    primaryParentsLabel: string;
    primaryPhotoLabel: string;
    secondaryLabel: string;
    secondaryNicknameLabel: string;
    secondaryParentsLabel: string;
    secondaryPhotoLabel: string;
    isCouple: boolean;
    shortDescription: string;
}

export const EVENT_TYPE_LIST: EventTypeConfig[] = [
    {
        key: 'wedding',
        label: 'Pernikahan',
        invitationHeading: 'The Wedding Of',
        tabTitle: 'Mempelai & Salam',
        sectionTitle: 'Kedua Mempelai',
        primaryLabel: 'Nama Lengkap Mempelai Pria',
        primaryNicknameLabel: 'Nama Panggilan Pria',
        primaryParentsLabel: 'Keterangan Orang Tua Mempelai Pria',
        primaryPhotoLabel: 'Foto Mempelai Pria',
        secondaryLabel: 'Nama Lengkap Mempelai Wanita',
        secondaryNicknameLabel: 'Nama Panggilan Wanita',
        secondaryParentsLabel: 'Keterangan Orang Tua Mempelai Wanita',
        secondaryPhotoLabel: 'Foto Mempelai Wanita',
        isCouple: true,
        shortDescription: 'Akad nikah, pemberkatan, resepsi & ngunduh mantu.',
    },
    {
        key: 'engagement',
        label: 'Lamaran',
        invitationHeading: 'The Engagement Of',
        tabTitle: 'Calon & Salam',
        sectionTitle: 'Calon Mempelai',
        primaryLabel: 'Nama Lengkap Calon Mempelai Pria',
        primaryNicknameLabel: 'Panggilan Calon Pria',
        primaryParentsLabel: 'Keterangan Orang Tua Calon Pria',
        primaryPhotoLabel: 'Foto Calon Mempelai Pria',
        secondaryLabel: 'Nama Lengkap Calon Mempelai Wanita',
        secondaryNicknameLabel: 'Panggilan Calon Wanita',
        secondaryParentsLabel: 'Keterangan Orang Tua Calon Wanita',
        secondaryPhotoLabel: 'Foto Calon Mempelai Wanita',
        isCouple: true,
        shortDescription: 'Prosesi lamaran, pertunangan & ramah tamah keluarga.',
    },
    {
        key: 'aqiqah',
        label: 'Aqiqah',
        invitationHeading: 'Tasyakuran Aqiqah',
        tabTitle: 'Buah Hati & Salam',
        sectionTitle: 'Putra / Putri Kami',
        primaryLabel: 'Nama Lengkap Buah Hati',
        primaryNicknameLabel: 'Nama Panggilan Anak',
        primaryParentsLabel: 'Putra/Putri dari Orang Tua',
        primaryPhotoLabel: 'Foto Buah Hati',
        secondaryLabel: 'Nama Keluarga / Tuan Rumah',
        secondaryNicknameLabel: 'Label Acara Singkat',
        secondaryParentsLabel: 'Doa & Harapan Orang Tua',
        secondaryPhotoLabel: 'Foto Keluarga (Opsional)',
        isCouple: false,
        shortDescription: 'Walimatul aqiqah, doa bersama & syukuran kelahiran.',
    },
    {
        key: 'khitanan',
        label: 'Khitanan',
        invitationHeading: 'Walimatul Khitan',
        tabTitle: 'Ananda & Salam',
        sectionTitle: 'Ananda Tercinta',
        primaryLabel: 'Nama Lengkap Ananda',
        primaryNicknameLabel: 'Nama Panggilan Ananda',
        primaryParentsLabel: 'Putra dari Orang Tua',
        primaryPhotoLabel: 'Foto Ananda',
        secondaryLabel: 'Nama Keluarga / Tuan Rumah',
        secondaryNicknameLabel: 'Label Acara Singkat',
        secondaryParentsLabel: 'Doa & Harapan Orang Tua',
        secondaryPhotoLabel: 'Foto Keluarga (Opsional)',
        isCouple: false,
        shortDescription: 'Walimatul khitan & syukuran bersama kerabat.',
    },
    {
        key: 'birthday',
        label: 'Ulang Tahun',
        invitationHeading: 'Birthday Celebration',
        tabTitle: 'Profil & Salam',
        sectionTitle: 'Yang Berulang Tahun',
        primaryLabel: 'Nama Lengkap',
        primaryNicknameLabel: 'Nama Panggilan',
        primaryParentsLabel: 'Usia / Keterangan Perayaan',
        primaryPhotoLabel: 'Foto Utama',
        secondaryLabel: 'Tuan Rumah / Keluarga',
        secondaryNicknameLabel: 'Label Singkat (mis. 17th)',
        secondaryParentsLabel: 'Dress Code / Catatan Tambahan',
        secondaryPhotoLabel: 'Foto Pendukung (Opsional)',
        isCouple: false,
        shortDescription: 'Ulang tahun anak, sweet seventeen & makan malam.',
    },
];

export function getEventTypeConfig(eventType?: string | null): EventTypeConfig {
    return EVENT_TYPE_LIST.find((item) => item.key === eventType) ?? EVENT_TYPE_LIST[0];
}

export function getInvitationDisplayTitle(invitation: Pick<InvitationData, 'event_type' | 'groom_nickname' | 'bride_nickname'>): string {
    const config = getEventTypeConfig(invitation.event_type);
    if (config.isCouple) {
        return `${invitation.groom_nickname} & ${invitation.bride_nickname}`;
    }
    return invitation.groom_nickname || invitation.bride_nickname || config.label;
}

export const DRAFT_STORAGE_KEY = 'laraskata_guest_draft_v1';

export const DEFAULT_LOCAL_DRAFT_EVENTS = (eventType: EventTypeKey) => {
    const futureDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    switch (eventType) {
        case 'engagement':
            return {
                opening_greeting:
                    "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pertunangan / lamaran putra-putri kami.",
                quote: '“Langkah awal menuju ikatan suci dimulai dari niat baik dan restu kedua keluarga.”',
                closing_text: 'Kehadiran dan doa restu Anda menjadi anugerah terindah bagi langkah baru kami.',
                events: [
                    {
                        id: 'lamaran',
                        title: 'Prosesi Lamaran',
                        date: futureDate,
                        start_time: '10:00',
                        end_time: '12:30',
                        timezone: 'Asia/Jakarta' as const,
                        venue_name: 'Kediaman Mempelai Wanita',
                        address: 'Jl. Cempaka Putih No. 15, Jakarta Pusat',
                        maps_url: 'https://maps.google.com/?q=Jakarta+Pusat',
                    },
                ],
            };
        case 'aqiqah':
            return {
                groom_name: 'Rayyan Malik Pratama',
                groom_nickname: 'Rayyan',
                groom_parents: 'Putra tercinta dari Bapak Rizky Pratama & Ibu Nadia Kusuma',
                bride_name: 'Keluarga Besar Pratama',
                bride_nickname: 'Aqiqah',
                bride_parents: 'Mohon doa agar menjadi anak yang saleh, sehat, dan berbakti kepada orang tua.',
                opening_greeting:
                    "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nAlhamdulillah telah lahir buah hati kami. Dengan penuh rasa syukur kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri tasyakuran aqiqah putra kami.",
                quote: '“Setiap anak tergadai dengan aqiqahnya yang disembelih untuknya pada hari ketujuh, dicukur rambutnya, dan diberi nama.”',
                closing_text: 'Terima kasih atas kehadiran dan doa terbaik untuk buah hati kami.',
                events: [
                    {
                        id: 'aqiqah',
                        title: 'Tasyakuran Aqiqah',
                        date: futureDate,
                        start_time: '10:00',
                        end_time: '13:00',
                        timezone: 'Asia/Jakarta' as const,
                        venue_name: 'Kediaman Keluarga Pratama',
                        address: 'Jl. Kemang Timur No. 18, Jakarta Selatan',
                        maps_url: 'https://maps.google.com/?q=Kemang+Jakarta+Selatan',
                    },
                ],
            };
        case 'khitanan':
            return {
                groom_name: 'Arkaan Fathan Wijaya',
                groom_nickname: 'Arkaan',
                groom_parents: 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
                bride_name: 'Keluarga Besar Wijaya',
                bride_nickname: 'Khitanan',
                bride_parents: 'Mohon doa restu agar ananda senantiasa sehat, cerdas, dan saleh.',
                opening_greeting:
                    "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri walimatul khitan putra kami.",
                quote: '“Semoga menjadi langkah awal menuju kedewasaan yang penuh keberkahan dan kebaikan.”',
                closing_text: 'Doa dan kehadiran Bapak/Ibu/Saudara/i merupakan kehormatan bagi keluarga kami.',
                events: [
                    {
                        id: 'khitanan',
                        title: 'Walimatul Khitan',
                        date: futureDate,
                        start_time: '10:00',
                        end_time: '14:00',
                        timezone: 'Asia/Jakarta' as const,
                        venue_name: 'Aula Graha Kencana',
                        address: 'Jl. Pemuda No. 45, Jakarta Timur',
                        maps_url: 'https://maps.google.com/?q=Jakarta+Timur',
                    },
                ],
            };
        case 'birthday':
            return {
                groom_name: 'Alya Maharani',
                groom_nickname: 'Alya',
                groom_parents: 'Merayakan ulang tahun ke-17 dengan penuh syukur & kebahagiaan',
                bride_name: 'Keluarga Maharani',
                bride_nickname: '17th',
                bride_parents: 'Dress code: Earth tone / krem hangat',
                opening_greeting:
                    'Halo teman-teman & keluarga tercinta!\nYuk hadir dan rayakan momen spesial bersama kami di hari ulang tahun ini.',
                quote: '“Setiap tahun adalah bab baru yang layak dirayakan bersama orang-orang tersayang.”',
                closing_text: 'Sampai jumpa di hari perayaan! Kehadiran Anda membuat suasana semakin hangat.',
                events: [
                    {
                        id: 'pesta',
                        title: 'Jamuan Ulang Tahun',
                        date: futureDate,
                        start_time: '18:30',
                        end_time: '21:30',
                        timezone: 'Asia/Jakarta' as const,
                        venue_name: 'Kafe Senja Menteng',
                        address: 'Jl. Sunda No. 12, Menteng, Jakarta Pusat',
                        maps_url: 'https://maps.google.com/?q=Menteng+Jakarta+Pusat',
                    },
                ],
            };
        default:
            return {
                groom_name: 'Rizky Pratama Wijaya, S.T.',
                groom_nickname: 'Rizky',
                groom_parents: 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
                bride_name: 'Nadia Kusuma Wardhani, S.Ars.',
                bride_nickname: 'Nadia',
                bride_parents: 'Putri kedua dari Bapak Bambang Kusuma & Ibu Dewi Lestari',
                opening_greeting:
                    "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
                quote: '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.” — QS. Ar-Rum: 21',
                closing_text:
                    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',
                events: [
                    {
                        id: 'akad',
                        title: 'Akad Nikah',
                        date: futureDate,
                        start_time: '08:00',
                        end_time: '10:00',
                        timezone: 'Asia/Jakarta' as const,
                        venue_name: 'Masjid Agung Al-Azhar',
                        address: 'Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan',
                        maps_url: 'https://maps.google.com/?q=Masjid+Agung+Al+Azhar+Jakarta',
                    },
                    {
                        id: 'resepsi',
                        title: 'Resepsi Pernikahan',
                        date: futureDate,
                        start_time: '11:00',
                        end_time: '14:00',
                        timezone: 'Asia/Jakarta' as const,
                        venue_name: 'Glass House Plataran Menteng',
                        address: 'Jl. HOS. Cokroaminoto No. 42, Menteng, Jakarta Pusat',
                        maps_url: 'https://maps.google.com/?q=Plataran+Menteng+Jakarta',
                    },
                ],
            };
    }
};
