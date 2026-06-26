import React, { useState } from 'react';
import { Reorder } from 'framer-motion';
import { EditableWidget } from '../home/EditableWidget';
import type { Settings, WidgetInstance } from '../../types';

interface WidgetGridProps {
    tabId: string;
    isEditing: boolean;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    registry: Record<string, (size: string, styleTheme?: string, config?: WidgetInstance) => React.ReactNode>;
    defaultLayout: WidgetInstance[];
}

export const WidgetGrid: React.FC<WidgetGridProps> = ({ tabId, isEditing, settings, setSettings, registry, defaultLayout }) => {
    // Merge or initialize the layouts for this tab
    const layoutMap = settings.widgetLayouts || {};
    const currentLayout = layoutMap[tabId] && layoutMap[tabId].length > 0 ? layoutMap[tabId] : defaultLayout;

    // We sort the layout array by order internally for representation
    const sortedLayout = [...currentLayout].sort((a, b) => (a.order || 0) - (b.order || 0));

    const handleReorder = (newOrder: string[]) => {
        setSettings(prev => {
            const currentLayouts = prev.widgetLayouts || {};
            const tabLayouts = currentLayouts[tabId] || defaultLayout;
            
            // map newOrder ids to an updated order prop
            const nextLayout = tabLayouts.map(item => {
                const newIndex = newOrder.indexOf(item.id);
                return { ...item, order: newIndex >= 0 ? newIndex : item.order };
            });

            return {
                ...prev,
                widgetLayouts: {
                    ...currentLayouts,
                    [tabId]: nextLayout
                }
            };
        });
    };

    // To use Reorder.Group we need an array of IDs matching the currently visible items
    const widgetOrder = sortedLayout.filter(w => !w.hidden).map(w => w.id);

    return (
        <Reorder.Group 
            axis="y" 
            values={widgetOrder} 
            onReorder={handleReorder} 
            className="grid grid-cols-4 gap-4 w-full auto-rows-[minmax(80px,_auto)] grid-flow-row-dense"
        >
            {widgetOrder.map(widgetId => {
                const widgetFn = registry[widgetId];
                if (!widgetFn) return null;
                
                return (
                    <EditableWidget 
                        key={widgetId} 
                        id={widgetId} 
                        isEditing={isEditing} 
                        settings={{
                            ...settings,
                            widgetLayout: currentLayout // Hack to reuse EditableWidget using the old single array approach internally, OR we rewrite EditableWidget to use widgetLayouts[tabId]
                        }} 
                        setSettings={(val) => {
                            // Map the single array update from EditableWidget back to the layoutMap
                            setSettings(prev => {
                                let newLayout: any = [];
                                if (typeof val === 'function') {
                                    const nextSettings = val({ ...prev, widgetLayout: currentLayout });
                                    newLayout = nextSettings.widgetLayout;
                                } else {
                                    newLayout = val.widgetLayout;
                                }
                                
                                return {
                                    ...prev,
                                    widgetLayouts: {
                                        ...prev.widgetLayouts,
                                        [tabId]: newLayout
                                    }
                                };
                            });
                        }}
                    >
                        {(size, styleTheme, config) => widgetFn(size, styleTheme, config)}
                    </EditableWidget>
                );
            })}
        </Reorder.Group>
    );
};
