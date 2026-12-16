import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, Compass } from 'lucide-react';

export interface MobileMapOverlayProps {
  searchKeyword: string;
  onSearchKeywordChange: (val: string) => void;
  onSearchKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onSearchFocusChange?: (focused: boolean) => void;
  searchGroup: string;
  onSearchGroupChange: (group: string) => void;
  searchCategory: string;
  onSearchCategoryChange: (cat: string) => void;
  onlyUnvisited: boolean;
  onOnlyUnvisitedChange: (val: boolean) => void;
  filteredCount: number;
  showNoResultsToast: boolean;
  isGpsJumping: boolean;
  onJumpToCurrentUser: () => void;
  sheetState: 'closed' | 'half' | 'full';
}

const GROUPS = [
  { id: 'すべて', label: 'すべて', color: '#475569', bg: '#f1f5f9' },
  { id: '=LOVE', label: '=LOVE', color: '#db2777', bg: '#fce7f3' },
  { id: '≠ME', label: '≠ME', color: '#0284c7', bg: '#e0f2fe' },
  { id: '≒JOY', label: '≒JOY', color: '#b45309', bg: '#fef3c7' },
];

const CATEGORIES = [
  'すべて',
  'MVロケ地',
  '聖地店舗',
  '飲食店・その他',
  'ライブ会場',
  'ジャケット・アーティスト写真撮影地',
  '番組・広告・PR動画撮影地',
];

export const MobileMapOverlay: React.FC<MobileMapOverlayProps> = ({
  searchKeyword,
  onSearchKeywordChange,
  onSearchKeyDown,
  onSearchFocusChange,
  searchGroup,
  onSearchGroupChange,
  searchCategory,
  onSearchCategoryChange,
  onlyUnvisited,
  onOnlyUnvisitedChange,
  filteredCount,
  showNoResultsToast,
  isGpsJumping,
  onJumpToCurrentUser,
  sheetState,
}) => {
  const [showFilterModal, setShowFilterModal] = useState(false);

  const activeFilterCount =
    (searchCategory !== 'すべて' ? 1 : 0) + (onlyUnvisited ? 1 : 0);

  if (sheetState === 'full') {
    return null;
  }

  return (
    <>
      {/* 上部フローティング検索＆グループ絞り込みバー */}
      <div className="mobile-floating-top" role="search" aria-label="聖地スポット検索と絞り込み">
        <div className="mobile-search-row">
          <div className="mobile-search-input-wrap">
            <Search size={16} className="mobile-search-icon" aria-hidden="true" />
            <input
              type="search"
              inputMode="search"
              placeholder="曲名・場所・メンバーで検索..."
              value={searchKeyword}
              onChange={(e) => onSearchKeywordChange(e.target.value)}
              onKeyDown={onSearchKeyDown}
              onFocus={() => onSearchFocusChange?.(true)}
              onBlur={() => onSearchFocusChange?.(false)}
              className="mobile-search-input"
              aria-label="聖地キーワード検索"
            />
            {searchKeyword && (
              <button
                type="button"
                onClick={() => onSearchKeywordChange('')}
                className="mobile-search-clear"
                aria-label="検索キーワードをクリア"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilterModal(true)}
            className={`mobile-filter-trigger ${activeFilterCount > 0 ? 'has-filter' : ''}`}
            aria-label={`詳細フィルターを開く${activeFilterCount > 0 ? `（${activeFilterCount}件適用中）` : ''}`}
            aria-expanded={showFilterModal}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            {activeFilterCount > 0 && (
              <span className="mobile-filter-badge" aria-hidden="true">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* グループ絞り込みチップ */}
        <div className="mobile-group-chips" role="tablist" aria-label="グループ絞り込み">
          {GROUPS.map((g) => {
            const isActive = searchGroup === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSearchGroupChange(g.id)}
                className={`mobile-group-chip ${isActive ? 'active' : ''}`}
                style={
                  isActive
                    ? {
                        backgroundColor: g.bg,
                        color: g.color,
                        borderColor: g.color,
                      }
                    : undefined
                }
              >
                {g.id !== 'すべて' && (
                  <span
                    className="mobile-chip-dot"
                    style={{
                      backgroundColor:
                        g.id === '=LOVE'
                          ? '#ff6897'
                          : g.id === '≠ME'
                            ? '#00d2dd'
                            : '#f59e0b',
                    }}
                    aria-hidden="true"
                  />
                )}
                <span>{g.label}</span>
              </button>
            );
          })}
          <span className="mobile-count-pill" aria-live="polite">
            {filteredCount}件
          </span>
        </div>

        {showNoResultsToast && (
          <div className="mobile-no-results-banner" role="status" aria-live="polite">
            条件に一致するスポットが見つかりません
          </div>
        )}
      </div>

      {/* 現在地ボタン（ボトムシート・下部ナビと重ならない位置に配置） */}
      <button
        type="button"
        onClick={onJumpToCurrentUser}
        className={`mobile-gps-fab ${sheetState === 'half' ? 'above-half-sheet' : ''} ${isGpsJumping ? 'locating' : ''}`}
        aria-label="現在地へ移動"
        title="現在地へ移動"
      >
        <Compass
          size={20}
          className={isGpsJumping ? 'animate-spin' : ''}
          aria-hidden="true"
        />
      </button>

      {/* 詳細フィルターモーダル */}
      {showFilterModal && (
        <div
          className="mobile-filter-backdrop"
          onClick={() => setShowFilterModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="詳細フィルター"
        >
          <div
            className="mobile-filter-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-filter-header">
              <h3>詳細フィルター</h3>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="mobile-icon-close-btn"
                aria-label="詳細フィルターを閉じる"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mobile-filter-body">
              <div className="mobile-filter-section">
                <label className="mobile-filter-label">カテゴリー</label>
                <div className="mobile-filter-chip-grid">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSearchCategoryChange(cat)}
                      className={`mobile-cat-chip ${searchCategory === cat ? 'active' : ''}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mobile-filter-section">
                <label className="mobile-checkbox-row">
                  <input
                    type="checkbox"
                    checked={onlyUnvisited}
                    onChange={(e) => onOnlyUnvisitedChange(e.target.checked)}
                  />
                  <span>まだチェックインしていない聖地のみ表示</span>
                </label>
              </div>
            </div>

            <div className="mobile-filter-footer">
              <button
                type="button"
                onClick={() => {
                  onSearchCategoryChange('すべて');
                  onOnlyUnvisitedChange(false);
                }}
                className="mobile-filter-reset"
              >
                リセット
              </button>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="mobile-filter-apply"
              >
                {filteredCount}件を表示
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
