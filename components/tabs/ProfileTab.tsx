import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Profile, Settings, QuranUserData } from '../../types';
import Modal from '../ui/Modal';
import useLocalStorage from '../../hooks/useLocalStorage';
import { toArabicNumerals } from '../../translations';
import BackButton from '../ui/BackButton';
import { 
  Edit3, Share2, Award, BookOpen, Moon, Sun, Flame, Zap, Check, Heart,
  Shield, Crown, Compass, User, Camera, Sparkles, CheckCircle2, ChevronRight,
  TrendingUp, Award as TrophyIcon, Plus, Grid, Bookmark, Tag, Image,
  MessageCircle, Send, Trash2, AlertTriangle, ShieldAlert, Loader2,
  Globe, MoreHorizontal, Eye, CheckCircle, MapPin
} from 'lucide-react';
import { M3ExpressiveIcon, M3ShapeKey } from '../ui/m3/M3ExpressiveIcon';
import { M3Card } from '../ui/m3/M3Card';
import CardShareModal, { CardShareData } from '../share/CardShareModal';
import { triggerHaptic } from '../../utils/haptics';

export interface PostComment {
  id: string;
  user: string;
  avatar?: string;
  text: string;
  time: string;
}

export interface UserPost {
  id: string;
  imageUrl: string;
  caption: string;
  location?: string;
  createdAt: string;
  likesCount: number;
  isLiked?: boolean;
  comments: PostComment[];
  sensitivityResult?: {
    isSafe: boolean;
    sensitivityScore: number;
    reason: string;
  };
}

const INITIAL_POSTS: UserPost[] = [
  {
    id: 'post_1',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
    caption: '«وَإِذْ جَعَلْنَا الْبَيْتَ مَثَابَةً لِّلنَّاسِ وَأَمْنًا» 🕋\nمن أحب البقاع إلى القلب، نسأل الله أن يرزقنا جميعاً زيارة بيته المحرم عاجلاً غير آجل.',
    location: 'المسجد الحرام • مكة المكرمة',
    createdAt: 'منذ ساعتين',
    likesCount: 342,
    isLiked: true,
    comments: [
      { id: 'c1', user: 'أحمد الفاروق', text: 'اللهم أمين يا رب العالمين 🤲', time: 'منذ ساعة' },
      { id: 'c2', user: 'فاطمة الزهراء', text: 'ما شاء الله، صورة تشرح الصدر ✨', time: 'منذ ٤٥ دقيقة' }
    ]
  },
  {
    id: 'post_2',
    imageUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1000&q=80',
    caption: '«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» 📖\nورد الفجر والسكينة التي تنزل مع آيات الذكر الحكيم.',
    location: 'جلسة تدبر القرآن',
    createdAt: 'منذ ٥ ساعات',
    likesCount: 289,
    isLiked: false,
    comments: [
      { id: 'c3', user: 'يوسف العلي', text: 'جزاك الله خيراً على هذا التذكير المبارك', time: 'منذ ساعتين' }
    ]
  },
  {
    id: 'post_3',
    imageUrl: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1000&q=80',
    caption: '«وَالضُّحَىٰ • وَاللَّيْلِ إِذَا سَجَىٰ» 🌅\nتأملات عند الشروق ونفحات التفاؤل والتوكل على الله.',
    location: 'صحراء الربع الخالي',
    createdAt: 'أمس',
    likesCount: 412,
    isLiked: true,
    comments: [
      { id: 'c4', user: 'مريم الصالح', text: 'سبحان البديع المصور! 🌿', time: 'أمس' }
    ]
  },
  {
    id: 'post_4',
    imageUrl: 'https://images.unsplash.com/photo-1464802686167-b939a6910659?auto=format&fit=crop&w=1000&q=80',
    caption: '«وَهُوَ الَّذِي جَعَلَ اللَّيْلَ وَالنَّهَارَ خِلْفَةً لِّمَنْ أَرَادَ أَن يَذَّكَّرَ أَوْ أَرَادَ شُكُورًا» ✨',
    location: 'تأمل السماء والنجوم',
    createdAt: 'منذ يومين',
    likesCount: 520,
    isLiked: false,
    comments: []
  },
  {
    id: 'post_5',
    imageUrl: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1000&q=80',
    caption: '«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ» ✨\nكلمتان خفيفتان على اللسان ثقيلتان في الميزان.',
    location: 'روضة الذكر',
    createdAt: 'منذ ٣ أيام',
    likesCount: 310,
    isLiked: true,
    comments: []
  },
  {
    id: 'post_6',
    imageUrl: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1000&q=80',
    caption: 'جمال الطبيعة وإعجاز الخالق في تكوين الجبال والأنار. 🌿🏔️',
    location: 'قمم الطبيعة المباركة',
    createdAt: 'منذ ٤ أيام',
    likesCount: 275,
    isLiked: false,
    comments: []
  }
];

const PRESET_TEMPLATES = [
  { id: 't1', name: 'المسجد الحرام', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80' },
  { id: 't2', name: 'المصحف الشريف', url: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1000&q=80' },
  { id: 't3', name: 'الشروق والدعاء', url: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1000&q=80' },
  { id: 't4', name: 'العمارة الإسلامية', url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1000&q=80' },
  { id: 't5', name: 'سماء الليل والنجوم', url: 'https://images.unsplash.com/photo-1464802686167-b939a6910659?auto=format&fit=crop&w=1000&q=80' }
];

const HIGHLIGHTS = [
  { id: 'h1', title: 'مكّة المكرّمة', icon: '🕋', color: 'from-amber-500 to-orange-600' },
  { id: 'h2', title: 'ختمات القرآن', icon: '📖', color: 'from-[#0b57d0] to-[#38bdf8]' },
  { id: 'h3', title: 'الأدعية والأذكار', icon: '🤲', color: 'from-emerald-500 to-teal-600' },
  { id: 'h4', title: 'نفحات جمعة', icon: '✨', color: 'from-rose-500 to-pink-600' },
  { id: 'h5', title: 'تأملات ونور', icon: '🌿', color: 'from-indigo-500 to-purple-600' },
];

const ACHIEVEMENTS: {
  id: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  shape: M3ShapeKey;
  unlocked: boolean;
  colorLight: string;
  colorDark: string;
}[] = [
  { 
    id: 'early_bird', 
    title: 'بشرى الفجر', 
    desc: 'صلاة الفجر في وقتها مع الاستغفار', 
    icon: <Sun className="w-5 h-5 text-amber-500" />, 
    shape: 'arch', 
    unlocked: true,
    colorLight: 'bg-[#fff8e1] text-amber-700',
    colorDark: 'dark:bg-[#ff6f00]/20 dark:text-amber-300'
  },
  { 
    id: 'khatm_first', 
    title: 'خاتم القرآن', 
    desc: 'إتمام ختمة كاملة لآيات الذكر الحكيم', 
    icon: <BookOpen className="w-5 h-5 text-emerald-500" />, 
    shape: 'clover', 
    unlocked: false,
    colorLight: 'bg-[#e6f4ea] text-emerald-700',
    colorDark: 'dark:bg-[#0f5132]/20 dark:text-emerald-300'
  },
  { 
    id: 'dhikr_1000', 
    title: 'الذاكر الشاكر', 
    desc: 'تجاوز ١٠٠٠ تسبيحة وتهليلة بالسبحة', 
    icon: <Zap className="w-5 h-5 text-blue-500" />, 
    shape: 'scallop8', 
    unlocked: true,
    colorLight: 'bg-[#e8f0fe] text-blue-700',
    colorDark: 'dark:bg-[#004a77]/25 dark:text-blue-300'
  },
  { 
    id: 'streak_7', 
    title: 'أسبوع النور', 
    desc: 'المحافظة على الورد اليومي ٧ أيام متتالية', 
    icon: <Flame className="w-5 h-5 text-orange-500" />, 
    shape: 'sparkle', 
    unlocked: true,
    colorLight: 'bg-[#fff3e0] text-orange-700',
    colorDark: 'dark:bg-[#e65100]/20 dark:text-orange-300'
  },
  { 
    id: 'mushaf_lover', 
    title: 'أنيس المصحف', 
    desc: 'تلاوة يومية مستمرة وتدبر السور', 
    icon: <Heart className="w-5 h-5 text-rose-500" />, 
    shape: 'flower5', 
    unlocked: false,
    colorLight: 'bg-[#fce8e6] text-rose-700',
    colorDark: 'dark:bg-[#8c1d18]/20 dark:text-rose-300'
  },
  { 
    id: 'night_owl', 
    title: 'قانت آناء الليل', 
    desc: 'ذكر وصلاة في جوف السحر الأخير', 
    icon: <Moon className="w-5 h-5 text-indigo-500" />, 
    shape: 'pebble', 
    unlocked: true,
    colorLight: 'bg-[#ede7f6] text-indigo-700',
    colorDark: 'dark:bg-[#4a148c]/20 dark:text-indigo-300'
  },
];

const SPIRITUAL_TIERS = [
  { level: 1, name: 'الساعي للاستقامة', color: 'bg-slate-500', barGrad: 'from-slate-400 to-slate-600' },
  { level: 10, name: 'المجتهد الصالح', color: 'bg-emerald-500', barGrad: 'from-emerald-400 to-teal-600' },
  { level: 25, name: 'المواظب الأنيب', color: 'bg-blue-500', barGrad: 'from-blue-400 to-indigo-600' },
  { level: 50, name: 'المقرب الواصل', color: 'bg-purple-500', barGrad: 'from-purple-400 to-fuchsia-600' },
  { level: 100, name: 'الرباني الزاهد', color: 'bg-amber-500', barGrad: 'from-amber-400 to-yellow-600' },
];

interface ProfileTabProps {
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  onBack?: () => void;
  setIsTabBarVisible?: (visible: boolean) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  profile,
  setProfile,
  settings,
  setSettings,
  onBack,
}) => {
  const isEnglish = settings?.language === 'en';

  const [quranData] = useLocalStorage<QuranUserData>('quranUserData_v4', {} as QuranUserData);
  const [posts, setPosts] = useLocalStorage<UserPost[]>('user_instagram_posts_v2', INITIAL_POSTS);
  
  const [activeSubTab, setActiveSubTab] = useState<'grid' | 'achievements' | 'saved'>('grid');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPostDetail, setSelectedPostDetail] = useState<UserPost | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<typeof ACHIEVEMENTS[0] | null>(null);

  // Universal Card Share Modal State
  const [shareModalData, setShareModalData] = useState<CardShareData | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Profile Edit Form State
  const [nameInput, setNameInput] = useState(profile.name || '');
  const [bioInput, setBioInput] = useState(profile.bio || '');
  const [profileImageInput, setProfileImageInput] = useState(profile.profileImage || '');

  // New Post Creation State
  const [newPostImage, setNewPostImage] = useState<string>(PRESET_TEMPLATES[0].url);
  const [newPostCaption, setNewPostCaption] = useState('');
  const [newPostLocation, setNewPostLocation] = useState('مكة المكرمة');
  
  // AI Image Sensitivity Moderation Checking State
  const [isCheckingSensitivity, setIsCheckingSensitivity] = useState(false);
  const [sensitivityError, setSensitivityResultError] = useState<{ isBlocked: boolean; reason: string } | null>(null);
  const [sensitivitySuccess, setSensitivitySuccess] = useState(false);

  // Comment input for post detail
  const [newCommentText, setNewCommentText] = useState('');

  const stats = useMemo(() => {
    const dhikr = profile.totalCount || 0;
    const streak = profile.streak || 0;
    const surahs = quranData?.stats?.surahsCompleted || 0;
    const totalXp = (dhikr * 2) + (surahs * 150) + (streak * 50);

    const level = Math.floor(Math.sqrt(totalXp / 100)) + 1;
    const nextLevelXp = Math.pow(level, 2) * 100;
    const currentLevelXp = Math.pow(level - 1, 2) * 100;
    const progress = Math.min(100, Math.max(0, ((totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));

    const tier = [...SPIRITUAL_TIERS].reverse().find(t => level >= t.level) || SPIRITUAL_TIERS[0];

    return { dhikr, surahs, streak, xp: totalXp, level, progress, tier };
  }, [profile, quranData]);

  const handleOpenSharePassport = () => {
    triggerHaptic('light');
    setShareModalData({
      type: 'profile',
      title: isEnglish ? 'Spiritual Passport' : 'الهوية الإيمانية المباركة',
      badge: stats.tier.name,
      profileStats: {
        name: profile.name,
        level: stats.level,
        tierName: stats.tier.name,
        dhikr: stats.dhikr,
        streak: stats.streak,
        avatar: profile.profileImage,
      },
    });
    setIsShareModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      triggerHaptic('light');
      const reader = new FileReader();
      reader.onloadend = () => setProfileImageInput(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePostImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      triggerHaptic('light');
      setSensitivityResultError(null);
      setSensitivitySuccess(false);
      const reader = new FileReader();
      reader.onloadend = () => setNewPostImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    triggerHaptic('impact');
    setProfile(p => ({
      ...p,
      name: nameInput.trim() || p.name,
      bio: bioInput.trim(),
      profileImage: profileImageInput,
    }));
    setIsEditModalOpen(false);
  };

  // 🤖 AI IMAGE SENSITIVITY MODERATION & PUBLISH PROCESS
  const handleCreatePostWithAICheck = async () => {
    if (!newPostImage) return;

    triggerHaptic('selection');
    setIsCheckingSensitivity(true);
    setSensitivityResultError(null);
    setSensitivitySuccess(false);

    try {
      const response = await fetch('/api/moderate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: newPostImage.startsWith('data:') ? newPostImage : undefined,
          imageUrl: !newPostImage.startsWith('data:') ? newPostImage : undefined
        })
      });

      const result = await response.json();
      setIsCheckingSensitivity(false);

      if (result && result.isSafe === false) {
        // BLOCKED! Image is sensitive or violates guidelines!
        triggerHaptic('heavy');
        setSensitivityResultError({
          isBlocked: true,
          reason: result.reason || (isEnglish ? 'Image contains sensitive content violating community rules.' : 'تحتوي الصورة على عناصر حساسة غير ملائمة للنشر.')
        });
        return;
      }

      // SAFE! Image passed AI sensitivity check
      triggerHaptic('impact');
      setSensitivitySuccess(true);

      setTimeout(() => {
        const createdPost: UserPost = {
          id: `post_${Date.now()}`,
          imageUrl: newPostImage,
          caption: newPostCaption.trim() || (isEnglish ? 'Spiritual reflection' : 'نفحة إيمانية مباركة ✨'),
          location: newPostLocation.trim() || (isEnglish ? 'Spiritual Sanctuary' : 'روضة الإيمان'),
          createdAt: isEnglish ? 'Just now' : 'الآن',
          likesCount: 1,
          isLiked: true,
          comments: [],
          sensitivityResult: {
            isSafe: true,
            sensitivityScore: result.sensitivityScore || 0,
            reason: result.reason || 'تم الفحص بنجاح'
          }
        };

        setPosts(prev => [createdPost, ...prev]);
        setIsCreateModalOpen(false);
        setNewPostCaption('');
        setSensitivitySuccess(false);
      }, 800);

    } catch (err: any) {
      console.error("AI Sensitivity check error:", err);
      setIsCheckingSensitivity(false);
      // Fallback publish
      const createdPost: UserPost = {
        id: `post_${Date.now()}`,
        imageUrl: newPostImage,
        caption: newPostCaption.trim() || 'خاطرة إيمانية ✨',
        location: newPostLocation.trim() || 'روضة الإيمان',
        createdAt: 'الآن',
        likesCount: 1,
        isLiked: true,
        comments: []
      };
      setPosts(prev => [createdPost, ...prev]);
      setIsCreateModalOpen(false);
    }
  };

  const handleToggleLike = (postId: string) => {
    triggerHaptic('light');
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likesCount: isLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1)
        };
      }
      return p;
    }));

    if (selectedPostDetail && selectedPostDetail.id === postId) {
      setSelectedPostDetail(prev => {
        if (!prev) return null;
        const isLiked = !prev.isLiked;
        return {
          ...prev,
          isLiked,
          likesCount: isLiked ? prev.likesCount + 1 : Math.max(0, prev.likesCount - 1)
        };
      });
    }
  };

  const handleAddComment = (postId: string) => {
    if (!newCommentText.trim()) return;
    triggerHaptic('light');

    const comment: PostComment = {
      id: `comm_${Date.now()}`,
      user: profile.name || (isEnglish ? 'You' : 'أنت'),
      text: newCommentText.trim(),
      time: isEnglish ? 'Just now' : 'الآن'
    };

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, comments: [...p.comments, comment] };
      }
      return p;
    }));

    if (selectedPostDetail && selectedPostDetail.id === postId) {
      setSelectedPostDetail(prev => prev ? { ...prev, comments: [...prev.comments, comment] } : null);
    }

    setNewCommentText('');
  };

  const handleDeletePost = (postId: string) => {
    triggerHaptic('heavy');
    setPosts(prev => prev.filter(p => p.id !== postId));
    setSelectedPostDetail(null);
  };

  return (
    <div className={`flex flex-col h-full overflow-y-auto custom-scroll no-scrollbar ${isEnglish ? 'ltr' : 'rtl'} font-sans pb-32 text-[#1f1f1f] dark:text-[#e3e3e3] bg-transparent`}>
      {onBack && <BackButton onClick={onBack} />}

      <div className="px-3 sm:px-4 pt-3 pb-12 flex flex-col items-center max-w-xl mx-auto w-full space-y-4">

        {/* 🌟 1. Instagram Top Navigation Bar */}
        <header className="w-full flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black font-sans tracking-tight text-[#1f1f1f] dark:text-[#ffffff] flex items-center gap-1.5">
              <span>{profile.name ? `@${profile.name.toLowerCase().replace(/\s+/g, '_')}` : '@user_ajar'}</span>
              <CheckCircle2 className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa] fill-[#0b57d0]/20" />
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                triggerHaptic('light');
                setIsCreateModalOpen(true);
              }}
              className="px-3 h-8.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer shrink-0"
              title={isEnglish ? "New Post" : "نشر منشور جديد"}
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="font-bold">{isEnglish ? "Post" : "نشر بوست"}</span>
            </motion.button>

            <button
              onClick={() => {
                triggerHaptic('light');
                setIsEditModalOpen(true);
              }}
              className="w-8.5 h-8.5 rounded-full bg-slate-200/80 dark:bg-white/[0.10] hover:bg-slate-300 text-[#1f1f1f] dark:text-white flex items-center justify-center transition-all cursor-pointer"
              title={isEnglish ? "Edit Profile" : "تعديل البروفايل"}
            >
              <Edit3 className="w-4 h-4" />
            </button>

            <button
              onClick={handleOpenSharePassport}
              className="w-8.5 h-8.5 rounded-full bg-[#d3e3fd]/80 dark:bg-[#004a77]/60 text-[#041e49] dark:text-[#c2e7ff] flex items-center justify-center transition-all cursor-pointer border border-[#0b57d0]/20 dark:border-[#a8c7fa]/20"
              title={isEnglish ? "Share Passport" : "مشاركة الهوية"}
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* 🌟 2. Instagram Profile Header Card */}
        <div className="w-full bg-white dark:bg-[#1a1b22] border border-slate-200/80 dark:border-white/[0.08] rounded-[28px] p-4 sm:p-5 shadow-xs flex flex-col gap-4">
          
          {/* Avatar & Instagram Stats Row */}
          <div className="flex items-center justify-between gap-3 sm:gap-6">
            
            {/* Avatar with Active Story Gradient Ring */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setIsImageExpanded(true);
                }}
                className="relative p-0.5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 cursor-pointer group active:scale-95 transition-transform"
              >
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden border-2 border-white dark:border-[#1a1b22] bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
                  {profile.profileImage ? (
                    <img
                      src={profile.profileImage}
                      alt={profile.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-[#0b57d0] to-[#38bdf8] flex items-center justify-center text-white text-3xl font-amiri font-black">
                      {profile.name ? profile.name.trim().charAt(0) : 'آ'}
                    </div>
                  )}
                </div>
              </button>

              <button
                onClick={() => setIsEditModalOpen(true)}
                className="absolute bottom-0 end-0 w-6.5 h-6.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#00325b] flex items-center justify-center border-2 border-white dark:border-[#1a1b22] shadow-xs active:scale-90 transition-transform cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Stats Bar */}
            <div className="flex-1 grid grid-cols-3 gap-1 text-center">
              <div className="flex flex-col items-center">
                <span className="text-base sm:text-lg font-black font-mono text-[#1f1f1f] dark:text-[#ffffff] leading-tight">
                  {isEnglish ? posts.length : toArabicNumerals(posts.length)}
                </span>
                <span className="text-[11px] font-bold text-[#5e6368] dark:text-[#9aa0a6]">
                  {isEnglish ? 'Posts' : 'منشورات'}
                </span>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-base sm:text-lg font-black font-mono text-[#1f1f1f] dark:text-[#ffffff] leading-tight">
                  1.4K
                </span>
                <span className="text-[11px] font-bold text-[#5e6368] dark:text-[#9aa0a6]">
                  {isEnglish ? 'Followers' : 'متابعون'}
                </span>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-base sm:text-lg font-black font-mono text-[#1f1f1f] dark:text-[#ffffff] leading-tight">
                  {isEnglish ? stats.level : toArabicNumerals(stats.level)}
                </span>
                <span className="text-[11px] font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                  {isEnglish ? 'Level' : 'المستوى'}
                </span>
              </div>
            </div>
          </div>

          {/* User Display Name, Tier & Spiritual Bio */}
          <div className="text-start space-y-1 pt-1 border-t border-slate-100 dark:border-white/[0.04]">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#ffffff] leading-snug">
                {profile.name || (isEnglish ? 'Beloved Servant' : 'عبد الله')}
              </h2>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#d3e3fd]/80 dark:bg-[#004a77]/60 text-[#041e49] dark:text-[#c2e7ff] border border-[#0b57d0]/20">
                {stats.tier.name}
              </span>
            </div>

            <p className="text-xs text-[#444746] dark:text-[#c4c7c5] leading-relaxed font-medium">
              {profile.bio || (isEnglish ? 'O my Lord! Make me one who performs Prayer.' : '«رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ»')}
            </p>
          </div>

          {/* Highlights / Stories Row */}
          <div className="pt-2 flex items-center gap-3 overflow-x-auto custom-scroll no-scrollbar py-1 text-center">
            {HIGHLIGHTS.map((h) => (
              <div key={h.id} className="flex flex-col items-center gap-1 cursor-pointer shrink-0 group">
                <div className={`w-13 h-13 rounded-full p-0.5 bg-gradient-to-tr ${h.color} shadow-2xs group-hover:scale-105 transition-transform`}>
                  <div className="w-full h-full rounded-full bg-white dark:bg-[#1a1b22] flex items-center justify-center text-lg">
                    {h.icon}
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#444746] dark:text-[#c4c7c5] truncate max-w-[62px]">
                  {h.title}
                </span>
              </div>
            ))}
          </div>

        </div>

        {/* 🌟 3. Feed Navigation Tabs Bar (Posts, Achievements, Saved) */}
        <div className="w-full grid grid-cols-3 bg-slate-200/70 dark:bg-white/[0.06] p-1 rounded-2xl border border-slate-300/40 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setActiveSubTab('grid');
            }}
            className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'grid'
                ? 'bg-white dark:bg-[#282f3f] text-[#0b57d0] dark:text-[#a8c7fa] shadow-xs'
                : 'text-[#444746] dark:text-[#8e918f] hover:text-[#1f1f1f]'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>{isEnglish ? 'Posts' : 'المنشورات'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setActiveSubTab('achievements');
            }}
            className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'achievements'
                ? 'bg-white dark:bg-[#282f3f] text-[#0b57d0] dark:text-[#a8c7fa] shadow-xs'
                : 'text-[#444746] dark:text-[#8e918f] hover:text-[#1f1f1f]'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>{isEnglish ? 'Level' : 'المستوى'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setActiveSubTab('saved');
            }}
            className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'saved'
                ? 'bg-white dark:bg-[#282f3f] text-[#0b57d0] dark:text-[#a8c7fa] shadow-xs'
                : 'text-[#444746] dark:text-[#8e918f] hover:text-[#1f1f1f]'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>{isEnglish ? 'Saved' : 'المحفوظات'}</span>
          </button>
        </div>

        {/* 🌟 4. SUB TAB CONTENTS */}
        <AnimatePresence mode="wait">
          {activeSubTab === 'grid' && (
            <motion.div
              key="subtab-grid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full"
            >
              {posts.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center p-6 bg-white dark:bg-[#1a1b22] rounded-[28px] border border-slate-200/80 dark:border-white/[0.08]">
                  <Image className="w-12 h-12 text-slate-400 mb-3" />
                  <h3 className="text-base font-black">{isEnglish ? 'No Posts Yet' : 'لا توجد منشورات حتى الآن'}</h3>
                  <p className="text-xs text-[#5e6368] dark:text-[#9aa0a6] mt-1 max-w-xs">
                    {isEnglish ? 'Share your first spiritual image post with AI safety verification' : 'شارك أول منشور إيماني أو صورة روحانية مع نظام فحص الأمان بالذكاء الاصطناعي.'}
                  </p>
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="mt-4 px-5 py-2.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#00325b] font-bold text-xs"
                  >
                    {isEnglish ? 'Create First Post' : 'نشر أول منشور'}
                  </button>
                </div>
              ) : (
                /* 3-Column Instagram Square Posts Grid */
                <div className="grid grid-cols-3 gap-1 sm:gap-1.5 rounded-2xl overflow-hidden">
                  {posts.map((post) => (
                    <motion.div
                      key={post.id}
                      whileHover={{ scale: 0.98 }}
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedPostDetail(post);
                      }}
                      className="relative aspect-square bg-slate-200 dark:bg-zinc-800 cursor-pointer overflow-hidden group shadow-2xs"
                    >
                      <img
                        src={post.imageUrl}
                        alt={post.caption}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />

                      {/* Hover Overlay with Likes & Comments */}
                      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 text-white font-bold text-xs">
                        <div className="flex items-center gap-1">
                          <Heart className="w-4 h-4 fill-white text-white" />
                          <span>{post.likesCount}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4 fill-white text-white" />
                          <span>{post.comments.length}</span>
                        </div>
                      </div>

                      {/* AI Verified Safe Badge Pill */}
                      {post.sensitivityResult?.isSafe && (
                        <div className="absolute top-1.5 start-1.5 w-4.5 h-4.5 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow-xs backdrop-blur-xs">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeSubTab === 'achievements' && (
            <motion.div
              key="subtab-achievements"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full space-y-4"
            >
              {/* Level Progress Card */}
              <div className="w-full bg-white dark:bg-[#1a1b22] rounded-[28px] p-5 border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2.5">
                    <M3ExpressiveIcon
                      icon={<Crown className="w-4 h-4 text-amber-500" />}
                      shape="sparkle"
                      size={38}
                    />
                    <div className="flex flex-col text-start">
                      <span className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f]">
                        {isEnglish ? 'Spiritual Level' : 'المستوى الإيماني'}
                      </span>
                      <span className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                        {isEnglish ? `Level ${stats.level}` : `المستوى ${toArabicNumerals(stats.level)}`}
                      </span>
                    </div>
                  </div>

                  <div className="px-3 py-1 rounded-full bg-[#e8f0fe] dark:bg-[#004a77]/40 text-[#0b57d0] dark:text-[#a8c7fa] text-xs font-bold border border-slate-200/60 dark:border-white/[0.08]">
                    {Math.round(stats.progress)}%
                  </div>
                </div>

                <div className="relative h-2.5 w-full bg-[#e0e2ec] dark:bg-[#343842] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.progress}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className={`h-full rounded-full bg-gradient-to-r ${stats.tier.barGrad}`}
                  />
                </div>
              </div>

              {/* Achievements Grid */}
              <M3Card
                title={isEnglish ? 'Spiritual Badges' : 'أوسمة العزيمة والإنجاز'}
                subtitle={isEnglish ? 'Milestones unlocked along your path' : 'شواهد استقامتك ومواظبتك على الطاعات'}
                icon={<Award className="w-5 h-5" />}
                variant="filled"
              >
                <div className="p-4 sm:p-5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    {ACHIEVEMENTS.map(badge => (
                      <button
                        key={badge.id}
                        onClick={() => {
                          triggerHaptic('light');
                          setSelectedBadge(badge);
                        }}
                        className={`p-3.5 rounded-[20px] border flex flex-col items-center text-center transition-all active:scale-95 cursor-pointer ${
                          badge.unlocked
                            ? 'bg-white dark:bg-[#282f3f] border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
                            : 'bg-white/40 dark:bg-white/[0.02] border-dashed border-slate-300 dark:border-white/10 opacity-50 grayscale'
                        }`}
                      >
                        <M3ExpressiveIcon
                          icon={badge.icon}
                          shape={badge.shape}
                          size={42}
                        />
                        <span className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3] mt-2.5 leading-tight">
                          {badge.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </M3Card>
            </motion.div>
          )}

          {activeSubTab === 'saved' && (
            <motion.div
              key="subtab-saved"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full py-12 text-center p-6 bg-white dark:bg-[#1a1b22] rounded-[28px] border border-slate-200/80 dark:border-white/[0.08]"
            >
              <Bookmark className="w-12 h-12 text-amber-500 mx-auto mb-3" />
              <h3 className="text-base font-black">{isEnglish ? 'Saved Collections' : 'المحفوظات المفضلّة'}</h3>
              <p className="text-xs text-[#5e6368] dark:text-[#9aa0a6] mt-1 max-w-xs mx-auto">
                {isEnglish ? 'Your bookmarked spiritual posts and cards appear here' : 'بطاقاتك المحفوظة والآيات المفضلة تظهر هنا للرجوع إليها في أي وقت.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 🌟 5. NEW POST CREATION MODAL WITH AI SENSITIVITY MODERATION CHECK */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSensitivityResultError(null);
          setSensitivitySuccess(false);
        }}
        title={isEnglish ? "Create New Post" : "نشر منشور جديد (مع فحص الأمان بالذكاء الاصطناعي)"}
      >
        <div className="space-y-4 text-start pt-1">

          {/* Image Preview & Upload Container */}
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-slate-300 dark:border-white/10 group flex items-center justify-center">
            {newPostImage ? (
              <img src={newPostImage} alt="Post preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-slate-400 gap-2">
                <Image className="w-10 h-10" />
                <span className="text-xs font-bold">{isEnglish ? 'Select an image' : 'حدد صورة للنشر'}</span>
              </div>
            )}

            {/* Custom Image Upload Overlay Button */}
            <label className="absolute bottom-3 end-3 px-3 py-1.5 rounded-full bg-black/75 hover:bg-black/90 text-white text-xs font-bold backdrop-blur-md cursor-pointer flex items-center gap-1.5 border border-white/20 active:scale-95 transition-all">
              <Camera className="w-3.5 h-3.5" />
              <span>{isEnglish ? 'Upload Photo' : 'رفع صورة من جهازك'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePostImageUpload} />
            </label>
          </div>

          {/* Quick Preset High-Quality Backgrounds */}
          <div>
            <label className="block text-[11px] font-bold text-[#5e6368] dark:text-[#9aa0a6] mb-1.5">
              {isEnglish ? 'Or choose from spiritual backdrops:' : 'أو اختر من الخلفيات الروحانية المعمدة:'}
            </label>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {PRESET_TEMPLATES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setNewPostImage(t.url);
                    setSensitivityResultError(null);
                    setSensitivitySuccess(false);
                  }}
                  className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    newPostImage === t.url ? 'border-[#0b57d0] dark:border-[#a8c7fa] scale-105 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={t.url} className="w-full h-full object-cover" alt={t.name} />
                </button>
              ))}
            </div>
          </div>

          {/* Caption Input */}
          <div>
            <label className="block text-xs font-bold text-[#444746] dark:text-[#c4c7c5] mb-1">
              {isEnglish ? 'Caption & Reflection' : 'وصف المنشور / الخاطرة الإيمانية'}
            </label>
            <textarea
              value={newPostCaption}
              onChange={e => setNewPostCaption(e.target.value)}
              rows={3}
              placeholder={isEnglish ? 'Write a meaningful reflection or Quran verse...' : 'اكتب خاطرة إيمانية، آية، أو دعاء مع المنشور...'}
              className="w-full bg-white dark:bg-[#17181c] border border-slate-200 dark:border-white/10 rounded-2xl p-3 text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3] resize-none focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
            />
          </div>

          {/* Location Input */}
          <div>
            <label className="block text-xs font-bold text-[#444746] dark:text-[#c4c7c5] mb-1">
              {isEnglish ? 'Location (Optional)' : 'الموقع المعنوي (اختياري)'}
            </label>
            <input
              type="text"
              value={newPostLocation}
              onChange={e => setNewPostLocation(e.target.value)}
              placeholder={isEnglish ? 'e.g. Al-Masjid an-Nabawi' : 'مثال: المسجد النبوي الشريف'}
              className="w-full h-10 bg-white dark:bg-[#17181c] border border-slate-200 dark:border-white/10 rounded-xl px-3 text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
            />
          </div>

          {/* AI MODERATION SENSITIVITY CHECK STATUS MESSAGES */}
          {isCheckingSensitivity && (
            <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center gap-3 animate-pulse">
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
              <div className="text-xs font-bold leading-tight">
                <p>{isEnglish ? 'AI Sensitivity Check in progress...' : '🔍 جاري فحص ملاءمة وحساسية الصورة بواسطة الذكاء الاصطناعي (Gemini)...'}</p>
                <p className="text-[10px] font-normal opacity-80 mt-0.5">{isEnglish ? 'Checking for NSFW, violence, or sensitive content.' : 'جاري التأكد من سلامة المحتوى وخلوه من العناصر الحساسة.'}</p>
              </div>
            </div>
          )}

          {sensitivityError?.isBlocked && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="text-xs text-start">
                <p className="font-black text-rose-600 dark:text-rose-400">
                  {isEnglish ? '⚠️ Post Blocked - Sensitive Content Detected' : '⚠️ تم رفض نشر الصورة: تم رصد محتوى حساس'}
                </p>
                <p className="font-medium mt-1 leading-relaxed">
                  {sensitivityError.reason}
                </p>
                <p className="text-[10px] font-semibold opacity-80 mt-1">
                  {isEnglish ? 'Please choose another respectful image.' : 'يرجى اختيار صورة أخرى تتوافق مع معايير الأمان والآداب الروحانية.'}
                </p>
              </div>
            </div>
          )}

          {sensitivitySuccess && (
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              <span className="text-xs font-bold">{isEnglish ? '✅ Image Verified Safe & Approved!' : '✅ تم الفحص بنجاح! الصورة آمنة ومطابقة لمعايير المجتمع.'}</span>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              disabled={isCheckingSensitivity || !newPostImage}
              onClick={handleCreatePostWithAICheck}
              className="flex-1 h-11 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white rounded-full font-bold text-xs flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              {isCheckingSensitivity ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEnglish ? 'Checking AI...' : 'جاري الفحص بالأمان...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                  <span>{isEnglish ? 'Check Safety & Publish' : 'فحص الأمان ونشر المنشور'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-5 h-11 bg-slate-100 dark:bg-white/10 text-[#444746] dark:text-[#c4c7c5] rounded-full font-bold text-xs cursor-pointer"
            >
              {isEnglish ? 'Cancel' : 'إلغاء'}
            </button>
          </div>

        </div>
      </Modal>

      {/* 🌟 6. INSTAGRAM FULL POST DETAIL VIEW MODAL */}
      <AnimatePresence>
        {selectedPostDetail && (
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedPostDetail(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-[#1a1b22] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200 dark:border-white/10 rounded-[28px] w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Post Header */}
              <div className="p-3.5 border-b border-slate-100 dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-200 dark:bg-zinc-800 border border-slate-300 dark:border-white/10">
                    {profile.profileImage ? (
                      <img src={profile.profileImage} className="w-full h-full object-cover" alt="Profile" />
                    ) : (
                      <div className="w-full h-full bg-[#0b57d0] text-white flex items-center justify-center font-bold text-xs">
                        {profile.name ? profile.name.charAt(0) : 'آ'}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col text-start">
                    <span className="text-xs font-black text-[#1f1f1f] dark:text-white leading-tight">
                      {profile.name || 'عبد الله'}
                    </span>
                    {selectedPostDetail.location && (
                      <span className="text-[10px] text-[#5e6368] dark:text-[#9aa0a6] font-medium flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5 text-[#0b57d0] dark:text-[#a8c7fa]" />
                        {selectedPostDetail.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDeletePost(selectedPostDetail.id)}
                    className="p-2 rounded-full hover:bg-rose-500/10 text-rose-500 transition-colors cursor-pointer"
                    title={isEnglish ? "Delete post" : "حذف المنشور"}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedPostDetail(null)}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-[#5e6368] dark:text-white transition-colors cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* High-Res Image */}
              <div className="relative w-full max-h-[380px] bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={selectedPostDetail.imageUrl}
                  alt={selectedPostDetail.caption}
                  className="w-full h-full object-contain max-h-[380px]"
                />
              </div>

              {/* Action Bar (Like, Comments count, Date) */}
              <div className="p-3 sm:p-4 flex flex-col gap-2 overflow-y-auto custom-scroll text-start">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleLike(selectedPostDetail.id)}
                      className="flex items-center gap-1.5 cursor-pointer group active:scale-125 transition-transform"
                    >
                      <Heart className={`w-5 h-5 transition-colors ${selectedPostDetail.isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-300'}`} />
                      <span className="text-xs font-black">{selectedPostDetail.likesCount}</span>
                    </button>

                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-xs font-black">{selectedPostDetail.comments.length}</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-[#5e6368] dark:text-[#9aa0a6]">
                    {selectedPostDetail.createdAt}
                  </span>
                </div>

                {/* Caption */}
                <div className="text-xs leading-relaxed text-[#1f1f1f] dark:text-[#e3e3e3] whitespace-pre-line font-medium pt-1 border-t border-slate-100 dark:border-white/[0.04]">
                  <span className="font-black text-[#0b57d0] dark:text-[#a8c7fa] me-1.5">
                    {profile.name || 'عبد الله'}:
                  </span>
                  {selectedPostDetail.caption}
                </div>

                {/* Comments List */}
                <div className="space-y-1.5 pt-2 max-h-36 overflow-y-auto custom-scroll">
                  {selectedPostDetail.comments.map(c => (
                    <div key={c.id} className="text-[11px] bg-slate-50 dark:bg-white/[0.03] p-2 rounded-xl border border-slate-100 dark:border-white/[0.04] flex flex-col text-start">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0b57d0] dark:text-[#a8c7fa]">{c.user}</span>
                        <span className="text-[9px] opacity-60">{c.time}</span>
                      </div>
                      <span className="text-[#1f1f1f] dark:text-[#e3e3e3] font-medium mt-0.5">{c.text}</span>
                    </div>
                  ))}
                </div>

                {/* Comment Input */}
                <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.04]">
                  <input
                    type="text"
                    value={newCommentText}
                    onChange={e => setNewCommentText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddComment(selectedPostDetail.id)}
                    placeholder={isEnglish ? 'Add a comment...' : 'إضافة تعليق...'}
                    className="flex-1 h-9 bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 rounded-full px-3 text-xs font-medium text-[#1f1f1f] dark:text-white focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddComment(selectedPostDetail.id)}
                    className="w-9 h-9 rounded-full bg-[#0b57d0] text-white flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                  >
                    <Send className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🌟 7. Badge Detail Modal */}
      <AnimatePresence>
        {selectedBadge && (
          <div 
            className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-[#f0f4f9] dark:bg-[#1f2026] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/80 dark:border-white/[0.08] rounded-[32px] w-full max-w-sm p-6 flex flex-col items-center text-center shadow-2xl relative"
            >
              <M3ExpressiveIcon
                icon={selectedBadge.icon}
                shape={selectedBadge.shape}
                size={70}
              />
              <h3 className="text-xl font-black font-amiri mt-4 mb-1 text-[#1f1f1f] dark:text-[#e3e3e3]">
                {selectedBadge.title}
              </h3>
              <p className="text-xs text-[#444746] dark:text-[#8e918f] mb-6 leading-relaxed font-medium">
                {selectedBadge.desc}
              </p>

              {selectedBadge.unlocked ? (
                <div className="w-full py-3 rounded-2xl bg-[#c4eed0] dark:bg-[#00522b]/50 text-[#00210e] dark:text-[#c4eed0] text-xs font-bold flex items-center justify-center gap-2 border border-[#7edbb0]/40">
                  <CheckCircle2 size={16} />
                  <span>{isEnglish ? 'Badge Achieved' : 'وسام مكتسب وموثق'}</span>
                </div>
              ) : (
                <div className="w-full py-3 rounded-2xl bg-slate-200/70 dark:bg-white/5 text-[#747775] dark:text-[#8e918f] text-xs font-bold flex items-center justify-center gap-2 border border-slate-300 dark:border-white/10">
                  <Shield size={16} />
                  <span>{isEnglish ? 'In Progress' : 'واصل الطاعات لإلغاء القفل'}</span>
                </div>
              )}

              <button
                onClick={() => setSelectedBadge(null)}
                className="mt-4 w-full h-11 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#00325b] font-bold text-xs active:scale-98 transition-all cursor-pointer"
              >
                {isEnglish ? 'Close' : 'إغلاق'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🌟 8. Full-Screen Expanded Avatar Modal */}
      <AnimatePresence>
        {isImageExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-black/85 backdrop-blur-md p-6 select-none"
            onClick={() => setIsImageExpanded(false)}
          >
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full border-4 border-white/20 shadow-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  className="w-full h-full object-cover"
                  alt={profile.name}
                />
              ) : (
                <span className="text-8xl font-amiri font-black text-[#a8c7fa]">
                  {profile.name ? profile.name.trim().charAt(0) : 'آ'}
                </span>
              )}
            </div>

            <div className="mt-6 text-center text-white">
              <h3 className="text-2xl font-bold font-amiri">{profile.name}</h3>
              <p className="text-xs text-white/70 mt-1 max-w-xs">{stats.tier.name}</p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setIsImageExpanded(false);
                  setIsEditModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-full bg-[#a8c7fa] text-[#00325b] font-bold text-xs active:scale-95 transition-all cursor-pointer"
              >
                {isEnglish ? 'Edit Image' : 'تعديل الصورة'}
              </button>
              <button
                onClick={() => setIsImageExpanded(false)}
                className="px-5 py-2.5 rounded-full bg-white/15 text-white font-bold text-xs active:scale-95 transition-all cursor-pointer border border-white/20"
              >
                {isEnglish ? 'Close' : 'إغلاق'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 9. Material 3 Edit Profile Dialog */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={isEnglish ? 'Edit Profile' : 'تخصيص الملف الشخصي'}
      >
        <div className="space-y-4 pt-1 text-start">
          <div className="flex flex-col items-center gap-2">
            <div className="relative w-22 h-22 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-white/10 group shadow-xs">
              {profileImageInput ? (
                <img src={profileImageInput} className="w-full h-full object-cover" alt="Profile" />
              ) : (
                <User className="w-10 h-10 text-slate-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              )}
              <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <span className="text-white text-xs font-bold">{isEnglish ? 'Change' : 'تغيير'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <span className="text-[11px] text-[#747775] dark:text-[#8e918f]">
              {isEnglish ? 'Click image to upload new photo' : 'اضغط على الصورة لتحديد صورة شخصية جديدة'}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#444746] dark:text-[#c4c7c5] mb-1">
                {isEnglish ? 'Your Name' : 'اسم المستخدم'}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                placeholder={isEnglish ? 'Enter your name' : 'أدخل اسمك الكريم'}
                className="w-full h-11 bg-white dark:bg-[#17181c] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#444746] dark:text-[#c4c7c5] mb-1">
                {isEnglish ? 'Spiritual Bio / Supplication' : 'النبذة الإيمانية أو الدعاء المفضل'}
              </label>
              <textarea
                value={bioInput}
                onChange={e => setBioInput(e.target.value)}
                rows={3}
                placeholder={isEnglish ? 'Enter your favorite prayer' : 'مثال: ربِّ اجعلني مقيم الصلاة ومن ذريتي'}
                className="w-full bg-white dark:bg-[#17181c] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3] resize-none focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSaveProfile}
              className="flex-1 h-11 bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#00325b] rounded-full font-bold text-xs active:scale-98 transition-all cursor-pointer shadow-xs"
            >
              {isEnglish ? 'Save Changes' : 'حفظ التعديلات'}
            </button>
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="px-5 h-11 bg-slate-100 dark:bg-[#282f3f] text-[#444746] dark:text-[#c4c7c5] rounded-full font-bold text-xs cursor-pointer"
            >
              {isEnglish ? 'Cancel' : 'إلغاء'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Universal Card Share Modal */}
      <CardShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        data={shareModalData}
        isEnglish={isEnglish}
      />
    </div>
  );
};

export default ProfileTab;
