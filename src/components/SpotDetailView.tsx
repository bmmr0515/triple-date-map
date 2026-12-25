import React from 'react';
import { Spot } from '../db';
import { Breadcrumb } from './ListViews';
import { AdPlaceholder } from './AdPlaceholder';
import { MapPin, Train, Calendar, ShieldAlert, Heart, HelpCircle, Compass, ShieldCheck, ExternalLink } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { OshikatsuShoppingBanner } from './OshikatsuShoppingBanner';
import { TwitterEmbed } from './TwitterEmbed';
import { SpotVideoSection } from './SpotVideoSection';
import { stripIframeTags } from '../utils/youtube';

interface SpotDetailProps {
  spot: Spot;
  allSpots: Spot[];
  onNavigate: (path: string) => void;
  onViewOnMap: (spot: Spot) => void;
}

export const SpotDetailView: React.FC<SpotDetailProps> = ({ spot, allSpots, onNavigate, onViewOnMap }) => {
  // 都道府県・市区町村の簡易抽出ロジック（パンくず用）
  const getBreadcrumbItems = (s: Spot) => {
    const text = s.address || s.description;
    const prefMatch = text.match(/(東京都|北海道|京都府|大阪府|神奈川県|千葉県|埼玉県|愛知県|兵庫県|福岡県|静岡県|茨城県|広島県|宮城県|新潟県|長野県|栃木県|群馬県|熊本県|岡山県|三重県|鹿児島県|山口県|愛媛県|福島県|滋賀県|青森県|山形県|石川県|秋田県|香川県|和歌山県|宮崎県|富山県|佐賀県|鳥取県|徳島県|高知県|島根県|岩手県|山梨県|長崎県|大分県|沖縄県|奈良県|福井県|岐阜県)/);
    const pref = prefMatch ? prefMatch[0] : '';
    
    let city = '';
    if (pref) {
      const prefIndex = text.indexOf(pref);
      if (prefIndex !== -1) {
        const rest = text.substring(prefIndex + pref.length);
        const cityMatch = rest.match(/^[^0-9\s]*?[市区町村]/);
        if (cityMatch) {
          city = cityMatch[0].trim();
        }
      }
    }
    
    const items = [];
    items.push({ name: '聖地スポット', path: '/spots' });
    if (pref) {
      items.push({ name: pref, path: '/areas' });
    }
    if (city) {
      items.push({ name: city });
    }
    items.push({ name: s.name });
    return items;
  };

  // 関連記事スポット（同一楽曲 workKey 最優先、次いで同じグループ）
  const getRelatedSpots = () => {
    return allSpots
      .filter(s => s.id !== spot.id)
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
  };

  const relatedSpots = getRelatedSpots();

  // テキスト内のURLをクリック可能なリンクとしてレンダリング
  const renderTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        const isInternal = part.includes('tripledatemap.com');
        const href = isInternal ? part.replace(/https?:\/\/tripledatemap\.com/, '') : part;
        return (
          <a
            key={index}
            href={href}
            target={isInternal ? undefined : "_blank"}
            rel={isInternal ? undefined : "noopener noreferrer"}
            style={{ color: '#ff6897', textDecoration: 'underline', fontWeight: 500, wordBreak: 'break-all' }}
            onClick={isInternal ? (e) => { e.preventDefault(); onNavigate(href); } : undefined}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  // メイン説明文のiframe・警告を除去したクリーンアップ
  const getCleanDescription = () => {
    let clean = stripIframeTags(spot.description);
    const warningRegex = /⚠️\s*聖地巡礼に関する重要なお願い[：:]?\s*/;
    const match = clean.match(warningRegex);
    if (match) {
      clean = clean.split(match[0])[0].trim();
    }
    return clean;
  };

  const cleanDescription = getCleanDescription();
  const showAds = Boolean(spot.seoIndexEligible && spot.adsEligible && spot.contentReviewed);
  const isRestricted = spot.visitPolicy === 'no_public_access' || spot.visitPolicy === 'exterior_only';
  const isSchool = /高等学校|高校|中学校|小学校|学園|大学|中等教育学校|短期大学/.test(spot.name);

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '24px', background: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
      <Breadcrumb items={getBreadcrumbItems(spot)} onNavigate={onNavigate} />
      
      {/* ヘッダー情報 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#fff', background: spot.group === '=LOVE' ? '#ff6897' : spot.group === '≠ME' ? '#58ccff' : spot.group === '≒JOY' ? '#f59e0b' : '#64748b', padding: '4px 10px', borderRadius: '8px' }}>
            {spot.group}
          </span>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#475569', background: '#f1f5f9', padding: '4px 10px', borderRadius: '8px' }}>
            {spot.category}
          </span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#0f172a', margin: '8px 0 0 0' }}>
          {spot.name}
        </h1>
        {spot.short_name && spot.short_name !== spot.name && (
          <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 'bold' }}>
            （短縮表記: {spot.short_name}）
          </div>
        )}
      </div>

      {/* ⚠️ 検証特定ロケ地に関する注記（公式発表ではないロケ地の場合に表示） */}
      {spot.verification_status && (
        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
          border: '1.5px solid #a7f3d0',
          borderRadius: '12px',
          padding: '10px 14px',
          fontSize: '11px',
          color: '#065f46',
          lineHeight: '1.5',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 'bold',
          boxShadow: '0 2px 6px rgba(16,185,129,0.03)'
        }}>
          <span style={{ fontSize: '14px' }}>🔎</span>
          <span>MV映像・現地景観・独立した情報源との照合によって特定されたロケ地（非公式検証）</span>
        </div>
      )}

      {/* ⚠️ このピンは撮影エリアのおおよその位置です（approximate の場合に表示） */}
      {spot.coordinateAccuracy === 'approximate' && (
        <div style={{
          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
          border: '1.5px solid #fde68a',
          borderRadius: '12px',
          padding: '10px 14px',
          fontSize: '11px',
          color: '#92400e',
          lineHeight: '1.5',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 'bold',
          boxShadow: '0 2px 6px rgba(245,158,11,0.03)'
        }}>
          <span style={{ fontSize: '14px' }}>⚠️</span>
          <span>このピンは撮影エリアのおおよその位置です。周辺の実際の地形や風景からロケ地をお探しください。</span>
        </div>
      )}

      {/* ⚠️ このピンは撮影エリアの位置を示します（scene-area の場合に表示） */}
      {spot.coordinateAccuracy === 'scene-area' && (
        <div style={{
          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
          border: '1.5px solid #fde68a',
          borderRadius: '12px',
          padding: '10px 14px',
          fontSize: '11px',
          color: '#92400e',
          lineHeight: '1.5',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 'bold',
          boxShadow: '0 2px 6px rgba(245,158,11,0.03)'
        }}>
          <span style={{ fontSize: '14px' }}>⚠️</span>
          <span>このピンはMVで撮影されたエリア全体（駐車場等）を示すものです。実際の撮影位置の特定が難しいため、現地の安全な歩道などから見学してください。</span>
        </div>
      )}

      {/* メイン画像（あれば） */}
      {spot.images && spot.images.length > 0 ? (
        <div style={{ width: '100%', maxHeight: '400px', borderRadius: '16px', overflow: 'hidden', marginBottom: '24px', position: 'relative' }}>
          <img src={spot.images[0].url} alt={spot.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {spot.images[0].caption && (
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '10px 16px', fontSize: '12px' }}>
              {spot.images[0].caption}
              {spot.images[0].photographer && `（撮影：${spot.images[0].photographer}）`}
            </div>
          )}
        </div>
      ) : null}

      {/* 広告枠（記事中：審査承認済み優良スポットのみ表示） */}
      {showAds && <AdPlaceholder />}

      {/* 基本情報グリッド */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 'bold', color: '#0f172a', margin: 0, borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>📍 スポット基本情報</h2>
          
          {spot.address && !spot.address.includes('日本、東京都周辺') && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
              <MapPin size={16} style={{ color: '#ff6897', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#475569', display: 'block', fontSize: '11px' }}>所在地</strong>
                <span style={{ color: '#0f172a' }}>{spot.address}</span>
              </div>
            </div>
          )}

          {spot.nearest_station && !spot.nearest_station.includes('最寄り駅情報なし') && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
              <Train size={16} style={{ color: '#a78bfa', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#475569', display: 'block', fontSize: '11px' }}>最寄り駅 / アクセス</strong>
                <span style={{ color: '#0f172a' }}>
                  {spot.nearest_station}
                  {spot.walk_time && !spot.walk_time.includes('徒歩時間情報なし') ? ` (徒歩 ${spot.walk_time})` : ''}
                </span>
              </div>
            </div>
          )}

          {spot.event_date && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
              <Calendar size={16} style={{ color: '#f59e0b', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#475569', display: 'block', fontSize: '11px' }}>記念日・登場日</strong>
                <span style={{ color: '#0f172a' }}>{spot.event_date}</span>
              </div>
            </div>
          )}
        </div>

        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 'bold', color: '#0f172a', margin: 0, borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>🎥 関連コンテンツ</h2>
          {spot.youtube_title && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
              <Heart size={16} style={{ color: '#ec4899', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#475569', display: 'block', fontSize: '11px' }}>登場作品・番組</strong>
                <span style={{ color: '#0f172a' }}>{spot.youtube_title.replace('🎥 関連映像: ', '').replace('🎥 関連映像：', '')}</span>
              </div>
            </div>
          )}
          {spot.reward_title && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
              <Compass size={16} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#475569', display: 'block', fontSize: '11px' }}>スタンプ獲得称号</strong>
                <span style={{ color: '#10b981', fontWeight: 'bold' }}>✨ 【{spot.reward_title}】</span>
              </div>
            </div>
          )}
          {spot.verification_status && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
              <ShieldCheck size={16} style={{ color: '#059669', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#475569', display: 'block', fontSize: '11px' }}>ロケ地確認区分</strong>
                <span style={{ color: '#059669', fontWeight: 'bold' }}>{spot.verification_status}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 立入制限・訪問不可バナー（目立つ位置に表示） */}
      {isRestricted && (
        <div role="alert" style={{ padding: '14px 16px', background: '#fef2f2', border: '2px solid #f87171', borderRadius: '14px', marginBottom: '20px', color: '#991b1b', fontSize: '13px', lineHeight: '1.6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '14px', marginBottom: isSchool ? '6px' : '0' }}>
            <ShieldAlert size={18} />
            <span>一般の聖地巡礼を目的とした訪問はできません</span>
          </div>
          {isSchool && (
            <p style={{ margin: 0, fontSize: '12.5px', color: '#7f1d1d' }}>
              現役の学校施設のため、正門前での撮影や、生徒・教職員・関係者が映り込む撮影もお控えください。
            </p>
          )}
        </div>
      )}

      {/* スポット解説 */}
      {cleanDescription && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 'bold', color: '#0f172a', marginBottom: '10px' }}>📝 聖地解説</h3>
          <p style={{ fontSize: '14px', lineHeight: '1.8', color: '#334155', whiteSpace: 'pre-wrap', margin: 0 }}>{renderTextWithLinks(cleanDescription)}</p>
        </div>
      )}

      {/* 聖地注目ポイント */}
      {spot.holy_point && (
        <div style={{
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #f5f3ff 0%, #f3e8ff 100%)',
          border: '1px solid #ddd6fe',
          padding: '16px',
          borderRadius: '16px',
          boxShadow: '0 2px 6px rgba(109,40,217,0.02)'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: 'bold', color: '#6d28d9', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>✨ 聖地注目ポイント</h3>
          <p style={{ fontSize: '13.5px', lineHeight: '1.7', color: '#5b21b6', margin: 0, whiteSpace: 'pre-wrap' }}>{spot.holy_point}</p>
        </div>
      )}

      {/* X (Twitter) ポスト埋め込み */}
      {spot.twitter_url && (
        <div style={{ marginBottom: '24px' }}>
          <TwitterEmbed url={spot.twitter_url} />
        </div>
      )}

      {/* どの場面で登場したか */}
      {spot.scene && !spot.scene.includes('MVに登場した名場面シーン') && spot.scene.trim().length > 0 && (
        <div style={{ marginBottom: '24px', background: '#fffbeb', border: '1px solid #fef3c7', padding: '16px', borderRadius: '14px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 'bold', color: '#b45309', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>🎬 どの場面で登場した？</h3>
          <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#78350f', margin: 0 }}>{spot.scene}</p>
        </div>
      )}

      {/* 現地で確認できるポイント */}
      {spot.check_points && spot.check_points.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 'bold', color: '#0f172a', marginBottom: '10px' }}>🔍 現地での注目ポイント</h3>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px', margin: 0, fontSize: '13.5px', color: '#334155', lineHeight: '1.6' }}>
            {spot.check_points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
      )}

      {/* YouTube映像埋め込み（共通コンポーネント：最大1本・重複排除・複数動画テキストリンク化） */}
      <SpotVideoSection spot={spot} />

      {/* 訪問時の注意 */}
      {spot.visitor_notes && !spot.visitor_notes.includes('特になし') ? (
        <div style={{ padding: '16px', background: '#fff5f5', border: '2px solid #feb2b2', borderRadius: '14px', margin: '24px 0', fontSize: '12.5px', color: '#9b2c2c', lineHeight: '1.6' }}>
          <span style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: '#c53030', fontWeight: 'bold' }}>
            <ShieldAlert size={18} /> ⚠️ 訪問時の注意事項
          </span>
          <span style={{ display: 'block', whiteSpace: 'pre-wrap' }}>{spot.visitor_notes}</span>
        </div>
      ) : spot.description.match(/⚠️\s*聖地巡礼に関する重要なお願い[：:]?\s*/) ? (
        // 旧仕様のdescription警告部パース
        <div style={{ padding: '16px', background: '#fff5f5', border: '2px solid #feb2b2', borderRadius: '14px', margin: '24px 0', fontSize: '12.5px', color: '#9b2c2c', lineHeight: '1.6' }}>
          <span style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: '#c53030', fontWeight: 'bold' }}>
            <ShieldAlert size={18} /> ⚠️ 聖地巡礼に関する重要なお願い
          </span>
          <span style={{ display: 'block', whiteSpace: 'pre-wrap' }}>
            {(() => {
              const warningRegex = /⚠️\s*聖地巡礼に関する重要なお願い[：:]?\s*/;
              const match = spot.description.match(warningRegex);
              return match ? spot.description.split(match[0])[1]?.trim() : '';
            })()}
          </span>
        </div>
      ) : null}

      {/* アクションボタン */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', margin: '30px 0' }}>
        <button onClick={() => onViewOnMap(spot)} style={{ flexGrow: 1, background: 'linear-gradient(135deg, #ff6897 0%, #a78bfa 100%)', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxShadow: '0 4px 15px rgba(255,104,151,0.2)' }}>
          <MapPin size={18} /> 地図上で位置を確認する
        </button>
        <a 
          href={`/contact?url=${encodeURIComponent(window.location.origin + '/spots/' + spot.slug)}&subject=${encodeURIComponent(spot.name + ' の情報修正依頼')}`}
          onClick={(e) => { e.preventDefault(); onNavigate(`/contact?url=${encodeURIComponent(window.location.origin + '/spots/' + spot.slug)}&subject=${encodeURIComponent(spot.name + ' の情報修正・提供')}`); }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', border: '1.5px solid #cbd5e1', color: '#475569', background: '#fff', textDecoration: 'none', padding: '12px 20px', borderRadius: '12px', fontWeight: 'bold', fontSize: '13px' }}
        >
          <HelpCircle size={16} /> 情報提供・修正依頼
        </a>
      </div>

      {/* 公式情報・関連リンク */}
      {(spot.primarySourceUrl || spot.operatorUrl) && (
        <div style={{ margin: '20px 0', padding: '14px 16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
          <strong style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '8px' }}>🔗 公式情報・関連リンク</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {spot.primarySourceUrl && (
              <a href={spot.primarySourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>公式情報（作品・アートワーク公式発表）</span>
                <ExternalLink size={13} />
              </a>
            )}
            {spot.operatorUrl && (
              <a href={spot.operatorUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>施設・駅公式サイト（{spot.operatorName || '施設公式サイト'}）</span>
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* 商品・アフィリエイト紹介カード（聖地解説や地図より下に配置） */}
      {spot.productInfo && (
        <ProductCard productInfo={spot.productInfo} />
      )}

      {/* 執筆者・最終確認日メタ情報 */}
      <div style={{ marginTop: '24px', padding: '12px 16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#64748b' }}>
        <span>✍️ 執筆・現地調査: <strong>{spot.reviewedBy || 'れつぴ（トリプルデートマップ管理者）'}</strong></span>
        <span>最終確認日: <strong>{spot.reviewedAt ? spot.reviewedAt.split('T')[0] : (spot.last_confirmed_date || '2026-11-11')}</strong></span>
      </div>

      {/* 広告枠（記事下部：審査承認済み優良スポットのみ表示） */}
      {showAds && <AdPlaceholder />}

      {/* 🛍️ 推し活ショッピング（もしもアフィリエイト／楽天市場）※OFUSE支援とは独立 */}
      <OshikatsuShoppingBanner placement="spot_detail_bottom" style={{ marginTop: '24px' }} />

      {/* 周辺の関連スポット推薦 */}
      {relatedSpots.length > 0 && (
        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '24px', marginTop: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#0f172a', marginBottom: '14px' }}>🚶 周辺・関連する聖地スポット</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            {relatedSpots.map(s => (
              <a key={s.id} href={`/spots/${s.slug}`} onClick={(e) => { e.preventDefault(); onNavigate(`/spots/${s.slug}`); }} style={{ display: 'block', padding: '14px', background: '#f8fafc', borderRadius: '12px', textDecoration: 'none', border: '1px solid #e2e8f0', transition: 'all 0.2s' }}>
                <span style={{ fontSize: '9px', fontWeight: 'bold', color: s.group === '=LOVE' ? '#ff6897' : s.group === '≠ME' ? '#58ccff' : '#f59e0b', display: 'block', marginBottom: '4px' }}>{s.group}</span>
                <strong style={{ fontSize: '13px', color: '#0f172a', display: 'block' }}>{s.name}</strong>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
