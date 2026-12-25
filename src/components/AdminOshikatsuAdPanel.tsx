import React, { useEffect, useState } from 'react';
import { ShoppingBag, RefreshCw, RotateCcw } from 'lucide-react';
import {
  OSHIKATSU_AFFILIATE_URL,
  OshikatsuAdConfig,
  OshikatsuAdMetrics,
  OshikatsuPlacementId,
  OshikatsuVariant,
  calculateCtr,
  getOshikatsuAdConfig,
  getOshikatsuAdMetrics,
  resetOshikatsuAdMetrics,
  saveOshikatsuAdConfig
} from '../config/oshikatsuAffiliate';

const PLACEMENT_ORDER: OshikatsuPlacementId[] = [
  'top_banner',
  'map_list_bottom',
  'spot_detail_bottom',
  'work_detail_bottom',
  'menu_link'
];

export const AdminOshikatsuAdPanel: React.FC = () => {
  const [config, setConfig] = useState<OshikatsuAdConfig>(() => getOshikatsuAdConfig());
  const [metrics, setMetrics] = useState<OshikatsuAdMetrics>(() => getOshikatsuAdMetrics());

  const refreshMetrics = () => {
    setMetrics(getOshikatsuAdMetrics());
  };

  useEffect(() => {
    refreshMetrics();
  }, []);

  const updateConfig = (next: OshikatsuAdConfig) => {
    setConfig(next);
    saveOshikatsuAdConfig(next);
  };

  const toggleGlobal = () => {
    updateConfig({ ...config, globalEnabled: !config.globalEnabled });
  };

  const togglePlacement = (id: OshikatsuPlacementId) => {
    updateConfig({
      ...config,
      placements: {
        ...config.placements,
        [id]: {
          ...config.placements[id],
          enabled: !config.placements[id].enabled
        }
      }
    });
  };

  const changeVariant = (id: OshikatsuPlacementId, variant: OshikatsuVariant) => {
    updateConfig({
      ...config,
      placements: {
        ...config.placements,
        [id]: {
          ...config.placements[id],
          variant
        }
      }
    });
  };

  const handleResetMetrics = () => {
    if (!window.confirm('配置別の表示回数・クリック数カウントをリセットしますか？')) return;
    resetOshikatsuAdMetrics();
    refreshMetrics();
  };

  const totalImpressions = PLACEMENT_ORDER.reduce((sum, id) => sum + (metrics[id]?.impressions || 0), 0);
  const totalClicks = PLACEMENT_ORDER.reduce((sum, id) => sum + (metrics[id]?.clicks || 0), 0);

  return (
    <section
      style={{
        background: '#ffffff',
        border: '1.5px solid #fbcfe8',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        boxShadow: '0 4px 14px rgba(255, 104, 151, 0.06)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShoppingBag size={18} color="#ec4899" />
          <h2 style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
            推し活ショッピング広告管理（もしもアフィリエイト／楽天市場）
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={toggleGlobal}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 800,
              fontSize: '12px',
              background: config.globalEnabled ? '#10b981' : '#94a3b8',
              color: '#ffffff'
            }}
          >
            全体配信: {config.globalEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={refreshMetrics}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              color: '#334155',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={13} /> 更新
          </button>
          <button
            type="button"
            onClick={handleResetMetrics}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #fecaca',
              background: '#fef2f2',
              color: '#b91c1c',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <RotateCcw size={13} /> 計測リセット
          </button>
        </div>
      </div>

      <p style={{ fontSize: '11.5px', color: '#64748b', margin: '0 0 12px 0', wordBreak: 'break-all' }}>
        提携URL（固定・改変禁止）: <code>{OSHIKATSU_AFFILIATE_URL}</code>
      </p>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
              <th style={{ padding: '10px 8px' }}>配置場所</th>
              <th style={{ padding: '10px 8px' }}>表示</th>
              <th style={{ padding: '10px 8px' }}>スタイル</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>表示回数</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>クリック数</th>
              <th style={{ padding: '10px 8px', textAlign: 'right' }}>CTR</th>
            </tr>
          </thead>
          <tbody>
            {PLACEMENT_ORDER.map((id) => {
              const p = config.placements[id];
              const m = metrics[id] || { impressions: 0, clicks: 0, lastUpdatedAt: null };
              return (
                <tr key={id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: '#0f172a' }}>
                    {p.label}
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 500 }}>{id}</div>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <button
                      type="button"
                      onClick={() => togglePlacement(id)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 800,
                        background: p.enabled ? '#fce7f3' : '#f1f5f9',
                        color: p.enabled ? '#be185d' : '#64748b'
                      }}
                    >
                      {p.enabled ? '表示ON' : '非表示'}
                    </button>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    {id === 'menu_link' ? (
                      <span style={{ fontSize: '11px', color: '#64748b' }}>メニューリンク</span>
                    ) : (
                      <select
                        value={p.variant}
                        onChange={(e) => changeVariant(id, e.target.value as OshikatsuVariant)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          fontSize: '11.5px',
                          background: '#ffffff'
                        }}
                      >
                        <option value="card">カード型</option>
                        <option value="compact">コンパクト</option>
                      </select>
                    )}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{m.impressions}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{m.clicks}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 800, color: '#be185d', fontVariantNumeric: 'tabular-nums' }}>
                    {calculateCtr(m.impressions, m.clicks)}
                  </td>
                </tr>
              );
            })}
            <tr style={{ background: '#fdf2f8', fontWeight: 900 }}>
              <td style={{ padding: '10px 8px', color: '#0f172a' }} colSpan={3}>合計</td>
              <td style={{ padding: '10px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{totalImpressions}</td>
              <td style={{ padding: '10px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{totalClicks}</td>
              <td style={{ padding: '10px 8px', textAlign: 'right', color: '#be185d', fontVariantNumeric: 'tabular-nums' }}>
                {calculateCtr(totalImpressions, totalClicks)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
