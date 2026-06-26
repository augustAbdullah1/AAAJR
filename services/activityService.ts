import { ActivityItem, Profile } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const logActivity = (
    profile: Profile,
    setProfile: React.Dispatch<React.SetStateAction<Profile>>,
    activity: Omit<ActivityItem, 'id' | 'timestamp'>
) => {
    const newActivity: ActivityItem = {
        ...activity,
        id: uuidv4(),
        timestamp: new Date().toISOString()
    };

    setProfile(prev => ({
        ...prev,
        history: [newActivity, ...(prev.history || [])].slice(0, 50) // Keep last 50 activities
    }));
};
