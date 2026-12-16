import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  X,
  CheckCircle2,
  Navigation,
  ChevronUp,
  MapPin,
  Train,
  Calendar,
  ExternalLink,
  Share2,
  ShieldAlert,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { Spot } from '../db';
import { OFFICIAL_VIDEOS } from '../officialVideos';
import { SpotVideoSection } from './SpotVideoSection';
import { resolveSpotVideos, stripIframeTags } from '../utils/youtube';

export type BottomSheetState = 'closed' | 'half' | 'full';

export interface MobileBottomSheetProps {
  spot: Spot | null;
  allSpots: Spot[];
  sheetState: BottomSheetState;
  onChangeState: (next: BottomSheetState) => void;
  onClose: () => void;
  onSelectSpot: (spot: Spot) => void;
  onNavigate: (path: string) => void;
  isVisited: boolean;
  onCheckin: (spot: Spot) => void;
  onXShare: (spot: Spot) => void;
}

const getGroupStyle = (group: Spot['group']) => {
  if (group === '=LOVE') {
    return { bg: '#fce7f3', color: '#be185d', border: '#fbcfe8', label: '=LOVE（イコラブ）' };
  }
  if (group === '≠ME') {
    return { bg: '#e0f2fe', color: '#0369a1', border: '#bae6fd', label: '≠ME（ノイミー）' };
  }
  if (group === '≒JOY') {
    return { bg: '#fef3c7', color: '#b45309', border: '#fde68a', label: '≒JOY（ニアジョイ）' };
  }
  return { bg: '#ede9fe', color: '#6d28d9', border: '#ddd6fe', label: '合同' };
};

export const MobileBottomSheet: React.FC<MobileBottomSheetProps> = ({
  spot,
  allSpots,
  sheetState,
  onChangeState,
  onClose,
  onSelectSpot,
  onNavigate,
  isVisited,
  onCheckin,
  onXShare,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const [dragOffsetY, setDragOffsetY] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  // スポット変更時に内部スクロールをリセット
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setDragOffsetY(0);
    setCopied(false);
  }, [spot?.id, sheetState]);

  // Escapeキーで閉じる（キーボードアクセシビリティ）
  useEffect(() => {
    if (sheetState === 'closed') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sheetState, onClose]);

  const videoInfo = useMemo(() => {
    if (!spot) return { primaryVideoId: null, otherVideoIds: [], workTitle: '' };
    const { primaryVideoId, otherVideoIds } = resolveSpotVideos(spot);
    const official = spot.workKey ? OFFICIAL_VIDEOS[spot.workKey] : null;
    const workTitle =
      official?.title ||
      (spot.youtube_title
        ? spot.youtube_title.replace(/^🎥\s*関連映像:\s*/, '').replace(/公式MV$/, '').trim()
        : '');
    return { primaryVideoId, otherVideoIds, workTitle };
  }, [spot]);

  const relatedSpots = useMemo(() => {
    if (!spot) return [];
    return allSpots
      .filter((s) => s.id !== spot.id)
      .sort((a, b) => {
        if (spot.workKey) {
          if (a.workKey === spot.workKey && b.workKey !== spot.workKey) return -1;
          if (b.workKey === spot.workKey && a.workKey !== spot.workKey) return 1;
        }
        if (a.group === spot.group && b.group !== spot.group) return -1;
        if (b.group === spot.group && a.group !== spot.group) return 1;
        return 0;
      })
      .slice(0, 3);
  }, [spot, allSpots]);

  const cleanDescription = useMemo(() => {
    if (!spot) return '';
    let clean = stripIframeTags(spot.description);
    const warningRegex = /⚠️\s*聖地巡礼に関する重要なお願い[：:]?\s*/;
    const match = clean.match(warningRegex);
    if (match) {
      clean = clean.split(match[0])[0].trim();
    }
    return clean;
  }, [spot]);

  const addressSummary = useMemo(() => {
    if (!spot?.address) return '';
    return spot.address.replace(/^〒\d{3}-\d{4}\s*/, '').trim();
  }, [spot?.address]);

  const renderTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, idx) => {
      if (part.match(urlRegex)) {
        const isInternal = part.includes('tripledatemap.com');
        const href = isInternal ? part.replace(/https?:\/\/tripledatemap\.com/, '') : part;
        return (
          <a
            key={idx}
            href={href}
            target={isInternal ? undefined : '_blank'}
            rel={isInternal ? undefined : 'noopener noreferrer'}
            style={{ color: '#db2777', textDecoration: 'underline', wordBreak: 'break-all' }}
            onClick={
              isInternal
                ? (e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }
                : undefined
            }
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  // ドラッグ開始（ハンドルまたはヘッダー領域）
  const handleTouchStartHeader = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, iframe, input, select')) return;
    dragStartYRef.current = e.touches[0].clientY;
    dragStartTimeRef.current = Date.now();
    isDraggingRef.current = true;
  };

  const handleTouchMoveHeader = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || dragStartYRef.current === null) return;
    const deltaY = e.touches[0].clientY - dragStartYRef.current;
    // 上方向は過度な引き伸ばしを抑制
    const clamped = Math.max(-120, Math.min(320, deltaY));
    setDragOffsetY(clamped);
  };

  const finishDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const deltaY = dragOffsetY;
    const elapsed = Math.max(1, Date.now() - dragStartTimeRef.current);
    const velocity = deltaY / elapsed; // px/ms

    setDragOffsetY(0);
    dragStartYRef.current = null;

    if (sheetState === 'half') {
      if (deltaY < -48 || velocity < -0.35) {
        onChangeState('full');
      } else if (deltaY > 65 || velocity > 0.45) {
        onClose();
      }
    } else if (sheetState === 'full') {
      if (deltaY > 150 || velocity > 0.65) {
        onClose();
      } else if (deltaY > 55 || velocity > 0.3) {
        onChangeState('half');
      }
    }
  };

  // コンテンツ領域でのスクロールとドラッグ競合防止
  const handleContentTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('iframe, .youtube-embed, .video-wrapper, button, a')) return;
    if (scrollRef.current && scrollRef.current.scrollTop <= 0) {
      dragStartYRef.current = e.touches[0].clientY;
      dragStartTimeRef.current = Date.now();
    } else {
      dragStartYRef.current = null;
    }
  };

  const handleContentTouchMove = (e: React.TouchEvent) => {
    if (dragStartYRef.current === null) return;
    const deltaY = e.touches[0].clientY - dragStartYRef.current;
    // スクロール最上部で下方向ドラッグした場合のみシート操作へ移行
    if (deltaY > 10 && scrollRef.current && scrollRef.current.scrollTop <= 0) {
      isDraggingRef.current = true;
      setDragOffsetY(Math.min(320, deltaY));
    } else if (sheetState === 'half' && deltaY < -14) {
      isDraggingRef.current = true;
      setDragOffsetY(Math.max(-120, deltaY));
    }
  };

  const handleCopyUrl = async () => {
    if (!spot) return;
    const url = `${window.location.origin}/spots/${spot.slug || spot.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const isOpen = Boolean(spot) && sheetState !== 'closed';
  const groupStyle = spot ? getGroupStyle(spot.group) : null;
  const thumbUrl = videoInfo.primaryVideoId
    ? `https://img.youtube.com/vi/${videoInfo.primaryVideoId}/mqdefault.jpg`
    : null;
  const isRestricted = Boolean(
    spot && (spot.visitPolicy === 'no_public_access' || spot.visitPolicy === 'exterior_only')
  );
  const isSchool = Boolean(
    spot && /高等学校|高校|中学校|小学校|学園|大学|中等教育学校|短期大学/.test(spot.name)
  );

  return (
    <>
      {/* スクリーンリーダー向け開閉状態通知 */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isOpen && spot
          ? `${spot.name}の詳細シートを${sheetState === 'full' ? '全開' : '半開き'}で表示しています`
          : 'スポット詳細シートを閉じました'}
      </div>

      <section
        className={`tdm-bottom-sheet state-${isOpen ? sheetState : 'closed'} ${
          isDraggingRef.current ? 'is-dragging' : ''
        }`}
        style={
          isOpen && dragOffsetY !== 0
            ? { transform: `translate3d(0, ${dragOffsetY}px, 0)` }
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal={sheetState === 'full'}
        aria-hidden={!isOpen}
        aria-label={spot ? `${spot.name}の詳細` : 'スポット詳細'}
      >
        {/* ドラッグハンドル＆コンパクトヘッダー */}
        <div
          className="tdm-sheet-drag-header"
          onTouchStart={handleTouchStartHeader}
          onTouchMove={handleTouchMoveHeader}
          onTouchEnd={finishDrag}
          onTouchCancel={finishDrag}
        >
          <button
            type="button"
            className="tdm-sheet-handle-btn"
            onClick={() => onChangeState(sheetState === 'half' ? 'full' : 'half')}
            aria-label={sheetState === 'half' ? '詳細を全画面に広げる' : '詳細を半開きに戻す'}
          >
            <span className="tdm-sheet-handle-bar" />
          </button>

          <div className="tdm-sheet-top-bar">
            {spot && groupStyle && (
              <div className="tdm-sheet-badges">
                <span
                  className="tdm-sheet-group-pill"
                  style={{
                    backgroundColor: groupStyle.bg,
                    color: groupStyle.color,
                    borderColor: groupStyle.border,
                  }}
                >
                  {spot.group}
                </span>
                <span className="tdm-sheet-cat-pill">{spot.category}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="tdm-sheet-close-btn"
              aria-label="詳細シートを閉じる"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* コンテンツ領域 */}
        {spot && (
          <div
            ref={scrollRef}
            className="tdm-sheet-scroll-body"
            onTouchStart={handleContentTouchStart}
            onTouchMove={handleContentTouchMove}
            onTouchEnd={finishDrag}
            onTouchCancel={finishDrag}
          >
            {/* 半開き・全開共通のスポットサマリー */}
            <div className="tdm-sheet-summary-row">
              <div className="tdm-sheet-summary-text">
                <h2 className="tdm-sheet-title">{spot.name}</h2>
                {videoInfo.workTitle && (
                  <p className="tdm-sheet-work-title">🎬 {videoInfo.workTitle}</p>
                )}
                {addressSummary && (
                  <p className="tdm-sheet-address-short">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{addressSummary}</span>
                  </p>
                )}
              </div>

              {sheetState === 'half' && thumbUrl && (
                <button
                  type="button"
                  onClick={() => onChangeState('full')}
                  className="tdm-sheet-thumb-btn"
                  aria-label="動画と詳細を見る"
                >
                  <img
                    src={thumbUrl}
                    alt={`${spot.name}の関連動画サムネイル`}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              )}
            </div>

            {/* 立入制限・訪問不可バナー（目立つ位置に表示） */}
            {isRestricted && (
              <div className="tdm-sheet-restricted-banner" role="alert">
                <ShieldAlert size={16} aria-hidden="true" />
                <div>
                  <strong>一般の聖地巡礼を目的とした訪問はできません</strong>
                  {isSchool && (
                    <p>現役の学校施設のため、正門前での撮影や生徒・関係者が映り込む撮影もお控えください。</p>
                  )}
                </div>
              </div>
            )}

            {/* 主要アクションボタン（立入制限スポットはチェックイン・経路を非表示） */}
            <div className="tdm-sheet-actions">
              {sheetState === 'half' && (
                <button
                  type="button"
                  onClick={() => onChangeState('full')}
                  className="tdm-sheet-action-btn primary"
                >
                  <ChevronUp size={16} aria-hidden="true" />
                  <span>詳細を見る</span>
                </button>
              )}

              {!isRestricted && (
                <button
                  type="button"
                  onClick={() => onCheckin(spot)}
                  className={`tdm-sheet-action-btn ${isVisited ? 'visited' : 'checkin'}`}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{isVisited ? '巡礼済み' : 'チェックイン'}</span>
                </button>
              )}

              {!isRestricted && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${spot.latitude},${spot.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tdm-sheet-action-btn secondary"
                >
                  <Navigation size={15} aria-hidden="true" />
                  <span>経路を見る</span>
                </a>
              )}
            </div>

            {/* 全開時のみレンダリング（非選択・半開き時はYouTube iframeを生成しない） */}
            {sheetState === 'full' && (
              <div className="tdm-sheet-full-content">
                {/* 記念日・アクセス・住所情報 */}
                <div className="tdm-sheet-info-card">
                  {spot.event_date && (
                    <div className="tdm-sheet-info-row">
                      <Calendar size={15} aria-hidden="true" />
                      <div>
                        <span className="tdm-info-label">公開・記念日</span>
                        <span className="tdm-info-val">{spot.event_date}</span>
                      </div>
                    </div>
                  )}
                  {spot.address && (
                    <div className="tdm-sheet-info-row">
                      <MapPin size={15} aria-hidden="true" />
                      <div>
                        <span className="tdm-info-label">住所</span>
                        <span className="tdm-info-val">{spot.address}</span>
                      </div>
                    </div>
                  )}
                  {spot.nearest_station && !spot.nearest_station.includes('情報なし') && (
                    <div className="tdm-sheet-info-row">
                      <Train size={15} aria-hidden="true" />
                      <div>
                        <span className="tdm-info-label">アクセス</span>
                        <span className="tdm-info-val">
                          {spot.nearest_station}
                          {spot.walk_time && !spot.walk_time.includes('情報なし')
                            ? `（${spot.walk_time}）`
                            : ''}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* YouTube動画セクション（1スポット最大1本・遅延マウント・操作保護） */}
                <div
                  className="tdm-sheet-video-wrap"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchMove={(e) => e.stopPropagation()}
                >
                  <SpotVideoSection key={`mobile_sheet_video_${spot.id}`} spot={spot} />
                </div>

                {/* 紹介文 */}
                {cleanDescription && (
                  <div className="tdm-sheet-section">
                    <h3 className="tdm-sheet-section-title">スポット紹介</h3>
                    <p className="tdm-sheet-desc">{renderTextWithLinks(cleanDescription)}</p>
                  </div>
                )}

                {/* 巡礼時の注意事項 */}
                {spot.visitor_notes && !spot.visitor_notes.includes('特になし') && (
                  <div className="tdm-sheet-warning-box" role="note">
                    <div className="tdm-sheet-warning-title">
                      <ShieldAlert size={16} aria-hidden="true" />
                      <span>巡礼時の注意事項・マナー</span>
                    </div>
                    <p className="tdm-sheet-warning-text">{spot.visitor_notes}</p>
                  </div>
                )}

                {/* 公式サイト・個別詳細ページ・共有ボタン */}
                <div className="tdm-sheet-links-grid">
                  {spot.operatorUrl && (
                    <a
                      href={spot.operatorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tdm-sheet-link-btn"
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      <span>公式サイトを見る</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate(`/spots/${spot.slug || spot.id}`)}
                    className="tdm-sheet-link-btn"
                  >
                    <FileText size={15} aria-hidden="true" />
                    <span>独立詳細ページを開く</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onXShare(spot)}
                    className="tdm-sheet-link-btn"
                  >
                    <Share2 size={15} aria-hidden="true" />
                    <span>Xでシェア</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="tdm-sheet-link-btn"
                  >
                    {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                    <span>{copied ? 'URLをコピーしました' : '共有URLをコピー'}</span>
                  </button>
                </div>

                {/* 関連スポット */}
                {relatedSpots.length > 0 && (
                  <div className="tdm-sheet-section">
                    <h3 className="tdm-sheet-section-title">関連スポット</h3>
                    <div className="tdm-related-list">
                      {relatedSpots.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectSpot(rel)}
                          className="tdm-related-item"
                        >
                          <span className="tdm-related-group">{rel.group}</span>
                          <span className="tdm-related-name">{rel.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
};
