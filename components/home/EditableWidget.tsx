import React from 'react';
import type { Settings, WidgetInstance } from '../../types';

interface Props {
    id: string;
    isEditing?: boolean;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    children: (size: string, styleTheme?: string, config?: WidgetInstance) => React.ReactNode;
    onCustomizerToggle?: (isOpen: boolean) => void;
}

export const EditableWidget: React.FC<Props> = ({ id, settings, children }) => {
    const layout = settings.widgetLayout || [];
    const itemConfig = (layout.find(item => item.id === id) || { id, size: '4x2', hidden: false, order: 99, style: 'glass', type: id as any }) as WidgetInstance;
    
    // Map legacy sizes
    let sizeClass = itemConfig.size as string;
    if (sizeClass === 'small') sizeClass = '2x1';
    else if (sizeClass === 'medium') sizeClass = '2x2';
    else if (sizeClass === 'large') sizeClass = '4x2';

    if (itemConfig.hidden) return null;

    let wrapperClasses = 'w-full';
    if (sizeClass === '1x1') wrapperClasses = 'col-span-1 row-span-1 w-full aspect-square';
    if (sizeClass === '2x1') wrapperClasses = 'col-span-2 row-span-1 w-full';
    if (sizeClass === '2x2') wrapperClasses = 'col-span-2 row-span-2 w-full aspect-square';
    if (sizeClass === '4x1') wrapperClasses = 'col-span-4 row-span-1 w-full';
    if (sizeClass === '4x2') wrapperClasses = 'col-span-4 row-span-2 w-full';
    if (sizeClass === '2x4') wrapperClasses = 'col-span-2 row-span-4 w-full h-full';
    if (sizeClass === '4x4') wrapperClasses = 'col-span-4 row-span-4 w-full aspect-square';

    return (
        <div className={`relative w-full h-full select-none ${wrapperClasses}`}>
            {children(sizeClass, itemConfig.style, itemConfig)}
        </div>
    );
};
