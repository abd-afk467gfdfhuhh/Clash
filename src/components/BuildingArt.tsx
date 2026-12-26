import React, { useEffect, useState } from 'react';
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

function getCategoryArtwork(category?: EntityCategory): string {
  switch (category) {
    case 'town-hall':
      return ROYAL_ART.townHall;
    case 'defense':
    case 'guardian':
    case 'trap':
      return ROYAL_ART.defense;
    case 'troop':
    case 'spell':
    case 'siege':
    case 'pet':
      return ROYAL_ART.laboratory;
    case 'hero':
      return ROYAL_ART.hero;
    default:
      return ROYAL_ART.builder;
  }
}

export const BuildingArt: React.FC<BuildingArtProps> = ({
  src,
  alt,
  category,
  className = 'w-12 h-12 rounded-xl bg-[#080C15] border border-[#24324E] flex items-center justify-center overflow-hidden shrink-0',
  imgClassName = 'w-full h-full object-contain p-1',
}) => {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setFallbackFailed(false);
  }, [src, category]);

  const renderFallbackIcon = () => {
    const iconCls = 'w-5 h-5 text-[#38BDF8]';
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

  const resolvedSrc = !src || failed ? getCategoryArtwork(category) : src;
  const showLucide = (!src || failed) && fallbackFailed;

  if (showLucide) {
    return (
      <div className={className} aria-label={alt}>
        {renderFallbackIcon()}
      </div>
    );
  }

  return (
    <div className={className}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => {
          if (!src || failed) {
            setFallbackFailed(true);
          } else {
            setFailed(true);
          }
        }}
        className={
          !src || failed
            ? 'w-full h-full object-cover opacity-95'
            : imgClassName
        }
      />
    </div>
  );
};
