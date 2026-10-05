import React from 'react';
import type { Settings, Profile, Tab } from '../../types';
import { PrayerTimesView } from './PrayerTimesView';

interface HomeTabProps {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    onNavigate: (tab: Tab, params?: any) => void;
    setIsTabBarVisible: (visible: boolean) => void;
    onOpenPrayerTimes?: () => void;
    onOpenProfile?: () => void;
    onOpenSearch?: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
    settings,
    setSettings,
    profile,
    setProfile,
    onNavigate,
    setIsTabBarVisible,
    onOpenProfile,
    onOpenSearch
}) => {
    return (
        <PrayerTimesView 
            settings={settings}
            setSettings={setSettings}
            profile={profile}
            onNavigate={onNavigate}
            setIsTabBarVisible={setIsTabBarVisible}
            onOpenProfile={onOpenProfile}
            onOpenSearch={onOpenSearch}
        />
    );
};

export default HomeTab;
