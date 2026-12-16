import React from 'react';
import { Map, List, CheckCircle2, User } from 'lucide-react';

export type MobileNavTab = 'map' | 'list' | 'checkin' | 'mypage';

export interface MobileBottomNavProps {
  activeTab: MobileNavTab;
  onSelectTab: (tab: MobileNavTab) => void;
  checkinCount: number;
  hidden?: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  checkinCount,
  hidden = false,
}) => {
  if (hidden) return null;

  const items: { id: MobileNavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'map', label: 'マップ', icon: <Map size={20} aria-hidden="true" /> },
    { id: 'list', label: '一覧', icon: <List size={20} aria-hidden="true" /> },
    {
      id: 'checkin',
      label: 'チェックイン',
      icon: <CheckCircle2 size={20} aria-hidden="true" />,
      badge: checkinCount > 0 ? checkinCount : undefined,
    },
    { id: 'mypage', label: 'マイページ', icon: <User size={20} aria-hidden="true" /> },
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="メインナビゲーション">
      {items.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`mobile-bottom-nav-item ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="mobile-nav-icon-wrap">
              {item.icon}
              {item.badge !== undefined && (
                <span className="mobile-nav-badge" aria-label={`${item.badge}件`}>
                  {item.badge}
                </span>
              )}
            </span>
            <span className="mobile-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
