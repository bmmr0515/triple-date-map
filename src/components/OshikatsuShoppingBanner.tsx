import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ShoppingBag } from 'lucide-react';
import {
  MOSHIMO_OFFICIAL_HTML,
  OSHIKATSU_COPY,
  OSHIKATSU_CONFIG_EVENT,
  OshikatsuAdConfig,
  OshikatsuPlacementId,
  OshikatsuVariant,
  getOshikatsuAdConfig,
  recordOshikatsuClick,
  recordOshikatsuImpression
} from '../config/oshikatsuAffiliate';

interface OshikatsuShoppingBannerProps {
  placement: OshikatsuPlacementId;
  variant?: OshikatsuVariant;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * 🛍️ もしも公式HTMLタグ（88×31バナー＋1×1計測タグ）を一切改変・削除せずそのまま出力する内部スロット
 */
const MoshimoOfficialTagSlot: React.FC<{
  placement: OshikatsuPlacementId;
  onAfterClick?: () => void;
}> = ({ placement, onAfterClick }) => {
  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('a')) {
      recordOshikatsuClick(placement, Boolean(e.nativeEvent?.isTrusted ?? e.isTrusted));
      onAfterClick?.();
    }
  };

  return (
    <div
      onClickCapture={handleClickCapture}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 0,
        flexShrink: 0
      }}
      // もしもアフィリエイト公式HTMLタグを無改変（attributionsrc・計測img含む）で出力
      dangerouslySetInnerHTML={{ __html: MOSHIMO_OFFICIAL_HTML }}
    />
  );
};

/**
 * 🛍️ 推し活ショッピング 共通アフィリエイトPRカード（もしもアフィリエイト／楽天市場）
 * - もしも公式HTMLタグ（88×31画像＋1×1インプレッション計測タグ）を改変・削除せずそのまま配置し、
 *   周囲に推し活向けのPRカードをデザインしています。
 * - PR表記を明示し、管理設定で非表示にされている場合は null を返します。
 */
export const OshikatsuShoppingBanner: React.FC<OshikatsuShoppingBannerProps> = ({
  placement,
  variant: variantProp,
  className,
  style
}) => {
  const [config, setConfig] = useState<OshikatsuAdConfig>(() => getOshikatsuAdConfig());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const impressionRecordedRef = useRef<boolean>(false);

  useEffect(() => {
    const handleConfigChange = () => setConfig(getOshikatsuAdConfig());
    window.addEventListener(OSHIKATSU_CONFIG_EVENT, handleConfigChange);
    window.addEventListener('storage', handleConfigChange);
    return () => {
      window.removeEventListener(OSHIKATSU_CONFIG_EVENT, handleConfigChange);
      window.removeEventListener('storage', handleConfigChange);
    };
  }, []);

  const placementCfg = config.placements[placement];
  const isVisible = config.globalEnabled && placementCfg?.enabled;
  const variant = variantProp || placementCfg?.variant || 'card';

  useEffect(() => {
    if (!isVisible || impressionRecordedRef.current) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5 && !impressionRecordedRef.current) {
            impressionRecordedRef.current = true;
            recordOshikatsuImpression(placement);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: [0.5] }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, placement]);

  if (!isVisible) return null;

  if (variant === 'compact') {
    return (
      <div
        ref={containerRef}
        className={className}
        data-oshikatsu-placement={placement}
        style={{
          background: '#ffffff',
          border: '1.5px solid #fbcfe8',
          borderRadius: '14px',
          padding: '12px 14px',
          boxShadow: '0 2px 10px rgba(255, 104, 151, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          ...style
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 900, color: '#0f172a' }}>
            <ShoppingBag size={14} color="#ff6897" />
            {OSHIKATSU_COPY.heading}
          </span>
          <span style={{
            fontSize: '9.5px',
            fontWeight: 800,
            color: '#9d174d',
            background: '#fdf2f8',
            border: '1px solid #fbcfe8',
            padding: '1px 6px',
            borderRadius: '4px',
            flexShrink: 0
          }}>
            {OSHIKATSU_COPY.prBadge}
          </span>
        </div>
        <p style={{ fontSize: '11px', color: '#475569', margin: 0, lineHeight: 1.55 }}>
          {OSHIKATSU_COPY.body}
        </p>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '8px 12px',
          borderRadius: '10px',
          background: '#fff5f8',
          border: '1px solid #fbcfe8'
        }}>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#be185d' }}>
            {OSHIKATSU_COPY.cta}
          </span>
          <MoshimoOfficialTagSlot placement={placement} />
        </div>
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      className={className}
      data-oshikatsu-placement={placement}
      aria-label="推し活ショッピング（PR）"
      style={{
        background: 'linear-gradient(135deg, #fff5f8 0%, #f8f7ff 100%)',
        border: '1.5px solid #fbcfe8',
        borderRadius: '16px',
        padding: '16px',
        boxShadow: '0 4px 14px rgba(255, 104, 151, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        boxSizing: 'border-box',
        ...style
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '9px',
            background: 'linear-gradient(135deg, #ff6897 0%, #a78bfa 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <ShoppingBag size={16} />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 800, color: '#be185d', letterSpacing: '0.02em' }}>
            推し活ショッピング・{OSHIKATSU_COPY.partnerLabel}
          </span>
        </div>
        <span style={{
          fontSize: '10px',
          fontWeight: 800,
          color: '#9d174d',
          background: '#ffffff',
          border: '1px solid #fbcfe8',
          padding: '2px 8px',
          borderRadius: '6px',
          letterSpacing: '0.04em'
        }}>
          {OSHIKATSU_COPY.prBadge} / 広告
        </span>
      </div>

      <h3 style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a', margin: 0, lineHeight: 1.4 }}>
        {OSHIKATSU_COPY.heading}
      </h3>

      <p style={{ fontSize: '12.5px', color: '#475569', margin: 0, lineHeight: 1.65 }}>
        {OSHIKATSU_COPY.body}
      </p>

      {/* 公式88×31バナー＋1×1計測タグを無改変で配置するCTAボックス */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        padding: '10px 14px',
        borderRadius: '12px',
        background: '#ffffff',
        border: '1.5px solid #fbcfe8',
        boxShadow: '0 2px 8px rgba(255, 104, 151, 0.06)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 900, color: '#be185d' }}>
            {OSHIKATSU_COPY.cta}
          </span>
          <span style={{ fontSize: '10px', color: '#64748b' }}>
            バナーから楽天市場へ移動します
          </span>
        </div>
        <MoshimoOfficialTagSlot placement={placement} />
      </div>

      <p style={{ fontSize: '10px', color: '#64748b', margin: 0, lineHeight: 1.45 }}>
        {OSHIKATSU_COPY.disclaimer}
      </p>
    </section>
  );
};

interface OshikatsuMenuLinkProps {
  compact?: boolean;
  onAfterClick?: () => void;
  style?: React.CSSProperties;
}

/**
 * 🛍️ メニュー内「推し活ショッピング」導線（もしも公式HTMLタグ無改変＋PR表記＋実クリック計測付き）
 */
export const OshikatsuMenuLink: React.FC<OshikatsuMenuLinkProps> = ({
  compact = false,
  onAfterClick,
  style
}) => {
  const [config, setConfig] = useState<OshikatsuAdConfig>(() => getOshikatsuAdConfig());
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number }>({ top: 64, left: 16 });
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const impressionRecordedRef = useRef<boolean>(false);

  useEffect(() => {
    const handleConfigChange = () => setConfig(getOshikatsuAdConfig());
    window.addEventListener(OSHIKATSU_CONFIG_EVENT, handleConfigChange);
    window.addEventListener('storage', handleConfigChange);
    return () => {
      window.removeEventListener(OSHIKATSU_CONFIG_EVENT, handleConfigChange);
      window.removeEventListener('storage', handleConfigChange);
    };
  }, []);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        wrapRef.current &&
        !wrapRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [popoverOpen]);

  const isVisible = config.globalEnabled && config.placements.menu_link?.enabled;

  useEffect(() => {
    if (!isVisible || impressionRecordedRef.current) return;
    if (compact && !popoverOpen) return;
    const node = wrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !impressionRecordedRef.current) {
            impressionRecordedRef.current = true;
            recordOshikatsuImpression('menu_link');
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: [0.5] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, compact, popoverOpen]);

  if (!isVisible) return null;

  if (compact) {
    const handleTogglePopover = () => {
      if (!popoverOpen && wrapRef.current) {
        const rect = wrapRef.current.getBoundingClientRect();
        const width = 280;
        const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.right - width));
        setPopoverPos({ top: rect.bottom + 8, left });
      }
      setPopoverOpen(prev => !prev);
    };

    return (
      <div ref={wrapRef} style={{ position: 'relative', display: 'inline-flex', ...style }} data-oshikatsu-placement="menu_link">
        <button
          type="button"
          onClick={handleTogglePopover}
          aria-expanded={popoverOpen}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 10px',
            borderRadius: '10px',
            background: '#fff5f8',
            border: '1.5px solid #fbcfe8',
            color: '#be185d',
            fontSize: '11px',
            fontWeight: 800,
            cursor: 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          <ShoppingBag size={13} />
          <span>{OSHIKATSU_COPY.menuLabel}</span>
          <span style={{
            fontSize: '9px',
            fontWeight: 900,
            background: '#ffffff',
            color: '#9d174d',
            border: '1px solid #fbcfe8',
            borderRadius: '4px',
            padding: '0 4px',
            lineHeight: 1.4
          }}>
            PR
          </span>
        </button>
        {popoverOpen && typeof document !== 'undefined' && createPortal(
          <div
            ref={popoverRef}
            style={{
              position: 'fixed',
              top: `${popoverPos.top}px`,
              left: `${popoverPos.left}px`,
              width: '280px',
              zIndex: 99999,
              background: '#ffffff',
              border: '1.5px solid #fbcfe8',
              borderRadius: '14px',
              padding: '12px 14px',
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              whiteSpace: 'normal',
              fontFamily: "'Outfit', 'Noto Sans JP', sans-serif"
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <strong style={{ fontSize: '12px', color: '#0f172a' }}>{OSHIKATSU_COPY.heading}</strong>
              <span style={{ fontSize: '9px', fontWeight: 800, color: '#9d174d', background: '#fdf2f8', border: '1px solid #fbcfe8', borderRadius: '4px', padding: '1px 5px' }}>PR / 広告</span>
            </div>
            <p style={{ fontSize: '11px', color: '#475569', margin: 0, lineHeight: 1.5 }}>{OSHIKATSU_COPY.body}</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '8px 10px', borderRadius: '10px', background: '#fff5f8', border: '1px solid #fbcfe8' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#be185d' }}>{OSHIKATSU_COPY.cta}</span>
              <MoshimoOfficialTagSlot placement="menu_link" onAfterClick={() => { setPopoverOpen(false); onAfterClick?.(); }} />
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      data-oshikatsu-placement="menu_link"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '8px 12px',
        borderRadius: '12px',
        background: '#fff5f8',
        border: '1.5px solid #fbcfe8',
        color: '#be185d',
        fontSize: '12px',
        fontWeight: 800,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        ...style
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
        <ShoppingBag size={14} />
        <span>{OSHIKATSU_COPY.menuLabel}</span>
        <span style={{
          fontSize: '9px',
          fontWeight: 900,
          background: '#ffffff',
          color: '#9d174d',
          border: '1px solid #fbcfe8',
          borderRadius: '4px',
          padding: '0 4px',
          lineHeight: 1.4
        }}>
          PR
        </span>
      </span>
      <MoshimoOfficialTagSlot placement="menu_link" onAfterClick={onAfterClick} />
    </div>
  );
};
