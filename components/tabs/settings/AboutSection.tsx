import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Share2, Info, Heart, Gamepad2, Rocket, Award, ExternalLink } from 'lucide-react';
import { M3Card } from '../../ui/m3/M3Card';
import { M3PreferenceItem } from '../../ui/m3/M3PreferenceItem';
import { AndroidEasterEggGame } from '../../easter-egg/AndroidEasterEggGame';
import { triggerHaptic } from '../../../utils/haptics';

interface AboutSectionProps {
  onOpenAbout?: () => void;
  isEnglish: boolean;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  onOpenAbout,
  isEnglish
}) => {
  const [isEasterEggOpen, setIsEasterEggOpen] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  const handleShare = async () => {
    triggerHaptic('selection');
    if (navigator.share) {
      try {
        await navigator.share({
          title: isEnglish ? 'Ajar - Islamic App' : 'تطبيق آجر الإسلامي',
          text: isEnglish 
            ? 'Experience Ajar - A beautifully crafted Islamic app with prayer times, Quran, and daily adhkar.' 
            : 'جرّب تطبيق آجر الإسلامي الشامل - صلاة، قرآن، وأذكار بتجربة وتصميم استثنائي صدقة جارية.',
          url: window.location.href,
        });
      } catch {}
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleLogoTap = () => {
    triggerHaptic('light');
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 3) {
      triggerHaptic('success');
      setIsEasterEggOpen(true);
      setTapCount(0);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4 text-center"
    >
      {/* Hero Interactive Branding Card */}
      <div className="p-6 rounded-[28px] bg-[#edf2fa] dark:bg-[#23252b] border border-slate-200/50 dark:border-white/[0.04] text-center space-y-3.5 shadow-2xs relative overflow-hidden">
        <motion.div 
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="w-18 h-18 mx-auto rounded-[22px] bg-gradient-to-tr from-amber-400 via-emerald-500 to-blue-600 p-1 shadow-md cursor-pointer"
          onClick={handleLogoTap}
        >
          <div className="w-full h-full rounded-[18px] bg-[#1f2026] flex items-center justify-center overflow-hidden p-1.5">
            <img src="/logo.png" alt="Ajar Logo" className="w-12 h-12 object-contain" referrerPolicy="no-referrer" />
          </div>
        </motion.div>

        <div>
          <h3 className="text-xl font-black text-[#1f1f1f] dark:text-[#e3e3e3] font-amiri tracking-tight">
            {isEnglish ? 'Ajar • AJAR' : 'تطبيق آجــر الإسلامي'}
          </h3>
          <p className="text-xs text-blue-600 dark:text-blue-400 font-black mt-0.5 flex items-center justify-center gap-1.5">
            <span>{isEnglish ? 'Version 2.5 • Android Edition' : 'الإصدار 2.5 • نسخة الأندرويد 15'}</span>
          </p>
        </div>

        <p className="text-xs text-[#444746] dark:text-[#8e918f] leading-relaxed max-w-sm mx-auto font-normal">
          {isEnglish
            ? 'A continuous charity (Sadaqah Jariyah) dedicated to the Muslim Ummah. Engineered with love, precision, and privacy.'
            : 'تطبيق إسلامي شامل صدقة جارية، صُمم بعناية فائقة ليكون رفيقك الروحي اليومي في الصلاة والقرآن والذكر.'
          }
        </p>

        {/* Quick Android Easter Egg Game Launcher */}
        <div className="pt-1">
          <button
            onClick={() => {
              triggerHaptic('impact');
              setIsEasterEggOpen(true);
            }}
            className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-purple-500/15 via-blue-500/15 to-cyan-500/15 hover:from-purple-500/25 hover:to-cyan-500/25 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-bold transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <Gamepad2 className="w-4 h-4 text-purple-500" />
            <span>{isEnglish ? '🎮 Launch Android Easter Egg Game' : '🎮 تشغيل لعبة أندرويد السرية (فلك البركة)'}</span>
          </button>
        </div>
      </div>

      <M3Card title={isEnglish ? 'Information & Dedication' : 'المشاركة والإهداء'}>
        <M3PreferenceItem
          icon={<Share2 className="w-4.5 h-4.5" />}
          iconBgColor="bg-[#d3e3fd]/70 dark:bg-[#004a77]/50"
          iconColor="text-[#041e49] dark:text-[#c2e7ff]"
          title={isEnglish ? 'Share App with Family & Friends' : 'مشاركة التطبيق ولك الأجر'}
          subtitle={isEnglish ? 'Spread the reward - continuous charity' : 'الدال على الخير كفاعله'}
          isChevron
          isEnglish={isEnglish}
          onClick={handleShare}
        />

        {onOpenAbout && (
          <M3PreferenceItem
            icon={<Info className="w-4.5 h-4.5" />}
            iconBgColor="bg-amber-500/15 dark:bg-amber-400/20"
            iconColor="text-amber-700 dark:text-amber-300"
            title={isEnglish ? 'Full App Story, Licenses & Credits' : 'قصة التطبيق والتراخيص والقائمون عليه'}
            subtitle={isEnglish ? 'View detailed credits, metrics, and dedications' : 'تفاصيل المشروع، الأوقاف، والإحصائيات'}
            isChevron
            isEnglish={isEnglish}
            onClick={onOpenAbout}
          />
        )}
      </M3Card>

      {/* Android Easter Egg Game */}
      <AndroidEasterEggGame
        isOpen={isEasterEggOpen}
        onClose={() => setIsEasterEggOpen(false)}
        isEnglish={isEnglish}
      />
    </motion.div>
  );
};

export default AboutSection;
