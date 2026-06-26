import React from 'react';
import { 
    LayoutDashboard, 
    BookOpenText, 
    HandHeart, 
    CircleDashed,
    LayoutGrid,
    User,
    Activity,
    Headphones,
    Settings
} from 'lucide-react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
    active?: boolean;
    className?: string;
    styleType?: 'duotone' | 'outline' | 'filled' | 'minimalist';
}

const IconWrapper: React.FC<{
    active: boolean;
    className: string;
    styleType: 'duotone' | 'outline' | 'filled' | 'minimalist';
    children: (props: any) => React.ReactNode;
}> = ({ active, className, styleType, children }) => {
    const getProps = () => {
        switch (styleType) {
            case 'duotone':
                return {
                    strokeWidth: active ? 2.5 : 1.5,
                    fill: active ? 'currentColor' : 'none',
                    className: `${className} ${active ? 'opacity-100' : 'opacity-60'} transition-all duration-500`,
                    style: { fillOpacity: active ? 0.2 : 0 }
                };
            case 'outline':
                return {
                    strokeWidth: active ? 2.5 : 1.5,
                    fill: 'none',
                    className: `${className} ${active ? 'opacity-100 scale-110' : 'opacity-40'} transition-all duration-500`
                };
            case 'filled':
                return {
                    strokeWidth: 1,
                    fill: active ? 'currentColor' : 'none',
                    className: `${className} ${active ? 'opacity-100 scale-105' : 'opacity-50'} transition-all duration-500`
                };
            case 'minimalist':
                return {
                    strokeWidth: active ? 1.5 : 1,
                    fill: 'none',
                    className: `${className} ${active ? 'opacity-100' : 'opacity-30'} transition-all duration-300`
                };
            default:
                return { strokeWidth: 1.5, className };
        }
    };

    return (
        <div className="relative group/icon" style={{ transformStyle: 'preserve-3d' }}>
            {styleType === 'duotone' && active && (
                <div className="absolute inset-0 blur-[4px] opacity-20 text-current translate-y-1">
                    {children({ strokeWidth: 4, className: `${className} fill-current` })}
                </div>
            )}
            {children(getProps())}
        </div>
    );
};

export const HomeIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <LayoutDashboard {...props} />}
    </IconWrapper>
);

export const QuranIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <BookOpenText {...props} />}
    </IconWrapper>
);

export const DuasIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <HandHeart {...props} />}
    </IconWrapper>
);

export const TasbihIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => (
            <CircleDashed 
                {...props} 
                className={`${props.className} ${active ? 'rotate-[135deg]' : ''} transition-all duration-700`} 
            />
        )}
    </IconWrapper>
);

export const MoreIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <LayoutGrid {...props} />}
    </IconWrapper>
);

export const ProfileIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <User {...props} />}
    </IconWrapper>
);

export const LogIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <Activity {...props} />}
    </IconWrapper>
);

export const SettingsIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <Settings {...props} className={`${props.className} ${active ? 'rotate-[45deg]' : ''} transition-transform duration-700`} />}
    </IconWrapper>
);

export const AudioIcon: React.FC<IconProps> = ({ active = false, className = '', styleType = 'duotone' }) => (
    <IconWrapper active={active} className={className} styleType={styleType}>
        {(props) => <Headphones {...props} />}
    </IconWrapper>
);

