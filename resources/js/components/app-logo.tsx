import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5">
            <AppLogoIcon className="size-7 text-[#1C1917]" />
            <span className="font-serif text-2xl font-semibold tracking-tight text-[#1C1917]">
                Laras<span className="italic text-[#7F2B2B]">Kata</span>
            </span>
        </div>
    );
}
