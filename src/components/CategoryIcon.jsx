import React from 'react';
import {
  Home,
  ShoppingCart,
  Utensils,
  Car,
  Zap,
  ShoppingBag,
  HeartPulse,
  Film,
  TrendingUp,
  Briefcase,
  Laptop,
  Landmark,
  Gift,
  Coffee,
  Plane,
  BookOpen,
  Shield,
  Smartphone,
  Wallet,
  Sparkles,
  Tag,
} from 'lucide-react';

export const ICON_MAP = {
  Home,
  ShoppingCart,
  Utensils,
  Car,
  Zap,
  ShoppingBag,
  HeartPulse,
  Film,
  TrendingUp,
  Briefcase,
  Laptop,
  Landmark,
  Gift,
  Coffee,
  Plane,
  BookOpen,
  Shield,
  Smartphone,
  Wallet,
  Sparkles,
  Tag,
};

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

export default function CategoryIcon({
  icon = 'Tag',
  color = '#6D28D9',
  size = 18,
  className = '',
  showBadge = true,
}) {
  const IconComponent = ICON_MAP[icon] || Tag;

  if (!showBadge) {
    return <IconComponent size={size} style={{ color }} className={className} />;
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-xl ${className}`}
      style={{
        backgroundColor: `${color}18`,
        color: color,
        width: size + 20,
        height: size + 20,
      }}
    >
      <IconComponent size={size} strokeWidth={2} />
    </div>
  );
}
