import React, { useState } from 'react';
import { Castle, Shield, FlaskConical, Crown, Hammer, Sparkles } from 'lucide-react';
import type { EntityCategory } from '../types/village';

export const ROYAL_ART = {
  banner: '/src/assets/images/royal_village_banner_1798318002255.jpg',
  townHall: '/src/assets/images/royal_town_hall_1798318000480.jpg',
  defense: '/src/assets/images/royal_defense_tower_1798317999884.jpg',
  laboratory: '/src/assets/images/royal_laboratory_1798318001337.jpg',
  hero: '/src/assets/images/royal_hero_crest_1798318001581.jpg',
  builder: '/src/assets/images/royal_builder_hut_1798318002850.jpg',
} as const;

interface BuildingArtProps {
  src: string | null;
  alt: string;
  category?: EntityCategory;
  className?: string;
  imgClassName?: string;
}

export const BuildingArt: React.FC<BuildingArtProps> = ({
  src,
  alt,
  category,
  className = 'w-12 h-12 rounded-xl bg-[#0D0B09] border border-[#D4AF37]/15 flex items-center justify-center overflow-hidden shrink-0',
  imgClassName = 'w-full h-full object-contain p-1',
}) => {
  const [failed, setFailed] = useState(false);

  const renderFallbackIcon = () => {
    const iconCls = 'w-5 h-5 text-[#D4AF37]/80';
    switch (category) {
      case 'town-hall':
        return <Castle className={iconCls} />;
      case 'defense':
      case 'guardian':
        return <Shield className={iconCls} />;
      case 'troop':
      case 'spell':
      case 'siege':
        return <FlaskConical className={iconCls} />;
      case 'hero':
        return <Crown className={iconCls} />;
      case 'pet':
        return <Sparkles className={iconCls} />;
      default:
        return <Hammer className={iconCls} />;
    }
  };

  if (!src || failed) {
    return (
      <div className={className} aria-label={alt}>
        {renderFallbackIcon()}
      </div>
    );
  }

  return (
    <div className={className}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
};
