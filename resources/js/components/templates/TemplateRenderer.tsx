import { resolveTemplateCssVars } from '@/lib/invitation-themes';
import type { TemplateItem, TemplateProps } from '@/types/invitation';
import { NurIslamiTemplate } from './NurIslamiTemplate';
import { CinematicPortraitTemplate } from './CinematicPortraitTemplate';
import { PolaroidAlbumTemplate } from './PolaroidAlbumTemplate';
import { BoardingPassTemplate } from './BoardingPassTemplate';
import { ArtDecoTemplate } from './ArtDecoTemplate';
import { SakuraBloomTemplate } from './SakuraBloomTemplate';
import { StarryNightTemplate } from './StarryNightTemplate';
import { LanternDuskTemplate } from './LanternDuskTemplate';
import { BotanicalSageTemplate } from './BotanicalSageTemplate';
import { EditorialSerifTemplate } from './EditorialSerifTemplate';
import { ModernMonochromeTemplate } from './ModernMonochromeTemplate';
import { WarmHeritageTemplate } from './WarmHeritageTemplate';
import { LoveChatTemplate } from './LoveChatTemplate';
import { MixtapeTemplate } from './MixtapeTemplate';

interface TemplateRendererProps extends TemplateProps {
    template?: TemplateItem;
}

export function TemplateRenderer({ template, ...props }: TemplateRendererProps) {
    const resolvedTemplate = template ?? props.invitationData.template;
    const cssVars = resolveTemplateCssVars(props.invitationData, resolvedTemplate);
    const key = resolvedTemplate?.component_key ?? 'editorial-serif';

    const renderTemplate = () => {
        switch (key) {
            case 'botanical-sage':
                return <BotanicalSageTemplate {...props} />;
            case 'modern-monochrome':
                return <ModernMonochromeTemplate {...props} />;
            case 'warm-heritage':
                return <WarmHeritageTemplate {...props} />;
            case 'nur-islami':
                return <NurIslamiTemplate {...props} />;
            case 'cinematic-portrait':
                return <CinematicPortraitTemplate {...props} />;
            case 'polaroid-album':
                return <PolaroidAlbumTemplate {...props} />;
            case 'boarding-pass':
                return <BoardingPassTemplate {...props} />;
            case 'art-deco':
                return <ArtDecoTemplate {...props} />;
            case 'sakura-bloom':
                return <SakuraBloomTemplate {...props} />;
            case 'starry-night':
                return <StarryNightTemplate {...props} />;
            case 'lantern-dusk':
                return <LanternDuskTemplate {...props} />;
            case 'love-chat':
                return <LoveChatTemplate {...props} />;
            case 'mixtape':
                return <MixtapeTemplate {...props} />;
            case 'editorial-serif':
            default:
                return <EditorialSerifTemplate {...props} />;
        }
    };

    return (
        <div className="@container w-full" style={cssVars}>
            {renderTemplate()}
        </div>
    );
}