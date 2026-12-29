import { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1.5" y="1.5" width="33" height="33" rx="2" stroke="currentColor" strokeWidth="1.25" />
            <path d="M11 9.5V26.5H19.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            <path d="M19.5 9.5V26.5M19.5 18L26.5 9.5M21.8 15.2L26.5 26.5" stroke="#7F2B2B" strokeWidth="1.5" strokeLinecap="square" />
        </svg>
    );
}
