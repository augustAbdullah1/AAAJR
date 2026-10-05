import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  size?: number | string;
}

// 🧕 1. امرأة محجبة (Hijab Woman) - خاصة بقسم فرائض وأحكام المرأة
export const HijabWomanIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Hijab Drape / Head Covering */}
    <path
      d="M12 2C7.5 2 4.5 5.5 4.5 10.5C4.5 14 5.5 17 7 19.5C8 21.2 9.5 22 12 22C14.5 22 16 21.2 17 19.5C18.5 17 19.5 14 19.5 10.5C19.5 5.5 16.5 2 12 2Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Face Oval Opening */}
    <path
      d="M12 5.5C9.8 5.5 8.5 7.2 8.5 9.8C8.5 12.8 10 14.5 12 14.5C14 14.5 15.5 12.8 15.5 9.8C15.5 7.2 14.2 5.5 12 5.5Z"
      fill="currentColor"
      fillOpacity="0.35"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Forehead band / Scarf fold */}
    <path
      d="M9 7C10.5 6.2 13.5 6.2 15 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Scarf folds under chin */}
    <path
      d="M9.5 14.8C10.2 16 11.2 17 12 17C12.8 17 13.8 16 14.5 14.8"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Shoulders drape */}
    <path
      d="M5 21C6.8 19.5 9.2 18.5 12 18.5C14.8 18.5 17.2 19.5 19 21"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

// 🧔 2. رجل مسلم (Muslim Man with Kufi) - خاصة بقسم فرائض وأحكام الرجل
export const MuslimManIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Islamic Prayer Cap (Kufi / Taqiya) */}
    <path
      d="M7 8.5C7 5.5 9 3 12 3C15 3 17 5.5 17 8.5H7Z"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.5 8.5H17.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    {/* Face & Beard outline */}
    <path
      d="M7.5 9V11.5C7.5 14.5 9.5 17 12 17C14.5 17 16.5 14.5 16.5 11.5V9"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Beard texture fill */}
    <path
      d="M8.5 12C9 14.8 10.3 16.5 12 16.5C13.7 16.5 15 14.8 15.5 12"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Shoulders / Thobe Collar */}
    <path
      d="M4 21C4 18 7.5 17.5 10 17.5L12 19.5L14 17.5C16.5 17.5 20 18 20 21"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Thobe center line */}
    <path
      d="M12 19.5V22"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

// 📖 3. المصحف الشريف على الحامل (Noble Quran on Rihal Stand)
export const NobleQuranIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Open Quran Pages */}
    <path
      d="M12 4.5C10 3.2 6.5 3.2 3.5 4.5C3 4.7 2.5 5.2 2.5 5.8V15.5C2.5 16 3 16.5 3.5 16.3C6.5 15 10 15 12 16.5C14 15 17.5 15 20.5 16.3C21 16.5 21.5 16 21.5 15.5V5.8C21.5 5.2 21 4.7 20.5 4.5C17.5 3.2 14 3.2 12 4.5Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Quran Spine */}
    <path
      d="M12 4.5V16.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    {/* Wooden Rihal Stand Base */}
    <path
      d="M5.5 18L18.5 22M18.5 18L5.5 22"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Surah Aya decorative lines */}
    <path
      d="M6 8H9.5M6 11.5H9.5M14.5 8H18M14.5 11.5H18"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

// 📿 4. السبحة والمسبحة الإلكترونية (Authentic Misbaha / Tasbih Beads)
export const MisbahaTasbihIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Circular Tasbih Beads */}
    <circle cx="12" cy="4" r="1.5" fill="currentColor" />
    <circle cx="15.5" cy="4.8" r="1.5" fill="currentColor" />
    <circle cx="18.3" cy="7.2" r="1.5" fill="currentColor" />
    <circle cx="19.5" cy="10.5" r="1.5" fill="currentColor" />
    <circle cx="18.5" cy="14" r="1.5" fill="currentColor" />
    <circle cx="16" cy="16.5" r="1.5" fill="currentColor" />
    <circle cx="12.5" cy="17" r="1.5" fill="currentColor" />
    <circle cx="9" cy="16.5" r="1.5" fill="currentColor" />
    <circle cx="6.5" cy="14" r="1.5" fill="currentColor" />
    <circle cx="5.5" cy="10.5" r="1.5" fill="currentColor" />
    <circle cx="6.7" cy="7.2" r="1.5" fill="currentColor" />
    <circle cx="9.5" cy="4.8" r="1.5" fill="currentColor" />

    {/* Imam / Head Bead (المئذنة) */}
    <path
      d="M11 17L12 19L13 17"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="19.5" r="1" fill="currentColor" />

    {/* Tassel (الشرابة) */}
    <path
      d="M12 20.5V23.5M10.5 23.5L12 21.5L13.5 23.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Center subtle glow */}
    <circle cx="12.5" cy="10.5" r="3" fill="currentColor" fillOpacity="0.15" />
  </svg>
);

// 🕋 5. الكعبة المشرفة واتجاه القبلة (Kaaba & Qibla Direction)
export const KaabaIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Kaaba Cube Top Face */}
    <polygon
      points="12,3 20,7 12,11 4,7"
      fill="currentColor"
      fillOpacity="0.35"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Kaaba Right Face */}
    <polygon
      points="12,11 20,7 20,18 12,22"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Kaaba Left Face */}
    <polygon
      points="12,11 4,7 4,18 12,22"
      fill="currentColor"
      fillOpacity="0.4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Golden Belt (حزام الكعبة المشرفة) */}
    <path
      d="M4 10.5L12 14.5L20 10.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Kaaba Door (باب الكعبة) */}
    <rect
      x="14"
      y="14"
      width="2.5"
      height="4.5"
      rx="0.5"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="currentColor"
      fillOpacity="0.6"
    />
  </svg>
);

// 🛡️ 6. حصن المسلم والأذكار (Hisn Al-Muslim Shield & Crescent)
export const HisnMuslimIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Shield Outer Contour */}
    <path
      d="M12 2L4 5V11.5C4 16.5 7.5 21 12 22C16.5 21 20 16.5 20 11.5V5L12 2Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Sacred Crescent Inside */}
    <path
      d="M13.5 7.5C11 8 9.5 10 9.5 12.5C9.5 15.3 11.7 17.5 14.5 17.5C15.3 17.5 16 17.3 16.6 17C14.8 18.2 12.2 18 10.6 16.4C9 14.8 8.8 12.2 10 10.4C10.8 9 12.2 7.8 13.5 7.5Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.5"
    />
    {/* Star inside crescent */}
    <circle cx="15.5" cy="11.5" r="1.2" fill="currentColor" />
  </svg>
);

// ⚠️ 7. تحذيرات عقائدية وصيانة التوحيد (Creed Alert Shield)
export const CreedShieldAlertIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Alert Shield */}
    <path
      d="M12 2L3.5 5.5V11C3.5 16.5 7.2 21.2 12 22.5C16.8 21.2 20.5 16.5 20.5 11V5.5L12 2Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Exclamation Symbol */}
    <path
      d="M12 7.5V13"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
  </svg>
);

// 🕌 8. المسجد ومواقيت الصلاة والصلوات (Mosque Dome & Minaret)
export const MosqueMinaretIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Crescent Finial */}
    <path
      d="M12 2C12.5 2.5 12.8 3.2 12.8 4C12.8 5.1 11.9 6 10.8 6C10.5 6 10.2 5.9 10 5.8C10.5 6.5 11.3 7 12.2 7C13.6 7 14.8 5.8 14.8 4.3C14.8 3.3 14.2 2.4 13.3 2"
      fill="currentColor"
    />
    {/* Center Mosque Dome */}
    <path
      d="M12 6.5C8 8 7 12 7 14H17C17 12 16 8 12 6.5Z"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Base Building */}
    <rect
      x="7"
      y="14"
      width="10"
      height="8"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    {/* Arch Entrance */}
    <path
      d="M10 22V17.5C10 16.4 10.9 15.5 12 15.5C13.1 15.5 14 16.4 14 17.5V22"
      fill="currentColor"
      fillOpacity="0.4"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    {/* Left Minaret */}
    <path
      d="M3.5 9L4.5 10V22H3V10L3.5 9Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    {/* Right Minaret */}
    <path
      d="M20.5 9L21.5 10V22H20V10L20.5 9Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

// 🤲 9. كفوف الدعاء المستجاب (Raised Hands Supplication Dua)
export const DuaHandsIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Left Hand */}
    <path
      d="M7 16C5 15.2 4 13.5 4 11V6C4 5.4 4.4 5 5 5C5.6 5 6 5.4 6 6V11"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M6 7V4C6 3.4 6.4 3 7 3C7.6 3 8 3.4 8 4V11"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M8 7V5C8 4.4 8.4 4 9 4C9.6 4 10 4.4 10 5V12"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M10 8.5C10 7.9 10.4 7.5 11 7.5C11.6 7.5 12 7.9 12 8.5V14C12 17 9.5 20 7 20H6"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Right Hand */}
    <path
      d="M17 16C19 15.2 20 13.5 20 11V6C20 5.4 19.6 5 19 5C18.4 5 18 5.4 18 6V11"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M18 7V4C18 3.4 17.6 3 17 3C16.4 3 16 3.4 16 4V11"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M16 7V5C16 4.4 15.6 4 15 4C14.4 4 14 4.4 14 5V12"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M14 8.5C14 7.9 13.6 7.5 13 7.5C12.4 7.5 12 7.9 12 8.5V14C12 17 14.5 20 17 20H18"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 🌿 10. السنن النبوية وإحياء الهدي (Prophetic Sunnah Olive Branch & Lantern)
export const PropheticSunnahIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Islamic Lantern Body */}
    <path
      d="M12 2V4M10 4H14L15.5 7H8.5L10 4ZM8.5 7L7 14H17L15.5 7M8 14L9.5 18H14.5L16 14M10.5 18V21M13.5 18V21M9 21H15"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner Light Flame */}
    <circle cx="12" cy="10.5" r="1.8" fill="currentColor" />
    <path
      d="M12 8.5V7M10.5 10.5H9M15 10.5H13.5"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

// 🎁 11. باب خير وعمل صالح (Good Deed Seedling / Giving)
export const GoodDeedIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    width={size || 24}
    height={size || 24}
    {...props}
  >
    {/* Plant / Sprout of Good Deeds */}
    <path
      d="M12 21V11M12 11C12 7.5 9 6 6 6C6 9.5 8.5 11 12 11ZM12 11C12 7 15 5.5 18 5.5C18 9 15.5 11 12 11Z"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Giving Open Hands */}
    <path
      d="M3 17C4.5 15.5 7 15 9.5 16L12 17M21 17C19.5 15.5 17 15 14.5 16L12 17"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);
