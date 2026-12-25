/**
 * 🛍️ もしもアフィリエイト「推し活ショッピング」（楽天市場）共通設定・計測マネージャー
 *
 * - もしも公式HTMLタグ（pl_id=616・88×31画像・1×1インプレッション計測タグ）を無改変でそのまま使用します。
 * - 管理画面（/admin/messages）から全体・配置別の表示ON/OFFおよび表示スタイルを切り替え可能です。
 * - 配置別の表示回数・クリック数・CTRは、実際のユーザー操作（isTrusted / 可視判定）のみ計測します。
 */

export const MOSHIMO_OFFICIAL_HTML =
  '<a href="//af.moshimo.com/af/c/click?a_id=6024695&p_id=54&pc_id=54&pl_id=616" rel="nofollow" referrerpolicy="no-referrer-when-downgrade" attributionsrc><img src="//image.moshimo.com/af-img/0032/000000000616.gif" width="88" height="31" style="border:none;"></a><img src="//i.moshimo.com/af/i/impression?a_id=6024695&p_id=54&pc_id=54&pl_id=616" width="1" height="1" style="border:none;" loading="lazy">';

export const OSHIKATSU_AFFILIATE_URL =
  '//af.moshimo.com/af/c/click?a_id=6024695&p_id=54&pc_id=54&pl_id=616';

export const OSHIKATSU_COPY = {
  prBadge: 'PR',
  partnerLabel: '楽天市場',
  heading: '次の推し活、準備できてる？',
  body: 'ライブ遠征や聖地巡礼に便利なバッグ、双眼鏡、モバイルバッテリー、推し活グッズをチェック！',
  cta: '楽天市場で探す →',
  menuLabel: '推し活ショッピング',
  disclaimer: '※当リンクはアフィリエイト広告（もしもアフィリエイト経由・楽天市場）を利用しています。'
} as const;

export type OshikatsuPlacementId =
  | 'top_banner'
  | 'map_list_bottom'
  | 'spot_detail_bottom'
  | 'work_detail_bottom'
  | 'menu_link';

export type OshikatsuVariant = 'card' | 'compact';

export interface OshikatsuPlacementConfig {
  id: OshikatsuPlacementId;
  label: string;
  enabled: boolean;
  variant: OshikatsuVariant;
}

export interface OshikatsuAdConfig {
  globalEnabled: boolean;
  placements: Record<OshikatsuPlacementId, OshikatsuPlacementConfig>;
}

export interface PlacementMetrics {
  impressions: number;
  clicks: number;
  lastUpdatedAt: string | null;
}

export type OshikatsuAdMetrics = Record<OshikatsuPlacementId, PlacementMetrics>;

const CONFIG_STORAGE_KEY = 'tdm_oshikatsu_ad_config_v1';
const METRICS_STORAGE_KEY = 'tdm_oshikatsu_ad_metrics_v1';
export const OSHIKATSU_CONFIG_EVENT = 'tdm-oshikatsu-config-changed';

export const DEFAULT_OSHIKATSU_AD_CONFIG: OshikatsuAdConfig = {
  globalEnabled: true,
  placements: {
    top_banner: {
      id: 'top_banner',
      label: 'トップページ バナー',
      enabled: true,
      variant: 'card'
    },
    map_list_bottom: {
      id: 'map_list_bottom',
      label: 'マップ スポット一覧下部',
      enabled: true,
      variant: 'card'
    },
    spot_detail_bottom: {
      id: 'spot_detail_bottom',
      label: '聖地詳細ページ下部',
      enabled: true,
      variant: 'card'
    },
    work_detail_bottom: {
      id: 'work_detail_bottom',
      label: '作品詳細ページ下部',
      enabled: true,
      variant: 'card'
    },
    menu_link: {
      id: 'menu_link',
      label: 'メニュー「推し活ショッピング」',
      enabled: true,
      variant: 'compact'
    }
  }
};

const createEmptyMetrics = (): OshikatsuAdMetrics => ({
  top_banner: { impressions: 0, clicks: 0, lastUpdatedAt: null },
  map_list_bottom: { impressions: 0, clicks: 0, lastUpdatedAt: null },
  spot_detail_bottom: { impressions: 0, clicks: 0, lastUpdatedAt: null },
  work_detail_bottom: { impressions: 0, clicks: 0, lastUpdatedAt: null },
  menu_link: { impressions: 0, clicks: 0, lastUpdatedAt: null }
});

const isLikelyBot = (): boolean => {
  if (typeof navigator === 'undefined') return true;
  const ua = navigator.userAgent || '';
  return /bot|crawler|spider|prerender|headless|lighthouse/i.test(ua);
};

export const getOshikatsuAdConfig = (): OshikatsuAdConfig => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return DEFAULT_OSHIKATSU_AD_CONFIG;
  }
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_OSHIKATSU_AD_CONFIG;
    const parsed = JSON.parse(raw) as Partial<OshikatsuAdConfig>;
    return {
      globalEnabled:
        typeof parsed.globalEnabled === 'boolean'
          ? parsed.globalEnabled
          : DEFAULT_OSHIKATSU_AD_CONFIG.globalEnabled,
      placements: {
        top_banner: { ...DEFAULT_OSHIKATSU_AD_CONFIG.placements.top_banner, ...parsed.placements?.top_banner },
        map_list_bottom: { ...DEFAULT_OSHIKATSU_AD_CONFIG.placements.map_list_bottom, ...parsed.placements?.map_list_bottom },
        spot_detail_bottom: { ...DEFAULT_OSHIKATSU_AD_CONFIG.placements.spot_detail_bottom, ...parsed.placements?.spot_detail_bottom },
        work_detail_bottom: { ...DEFAULT_OSHIKATSU_AD_CONFIG.placements.work_detail_bottom, ...parsed.placements?.work_detail_bottom },
        menu_link: { ...DEFAULT_OSHIKATSU_AD_CONFIG.placements.menu_link, ...parsed.placements?.menu_link }
      }
    };
  } catch {
    return DEFAULT_OSHIKATSU_AD_CONFIG;
  }
};

export const saveOshikatsuAdConfig = (config: OshikatsuAdConfig): void => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new CustomEvent(OSHIKATSU_CONFIG_EVENT, { detail: config }));
  } catch (e) {
    console.warn('[OshikatsuAd] 設定の保存に失敗しました:', e);
  }
};

export const getOshikatsuAdMetrics = (): OshikatsuAdMetrics => {
  const base = createEmptyMetrics();
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return base;
  }
  try {
    const raw = localStorage.getItem(METRICS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<OshikatsuAdMetrics>;
    (Object.keys(base) as OshikatsuPlacementId[]).forEach((key) => {
      if (parsed[key]) {
        base[key] = {
          impressions: Number(parsed[key]?.impressions) || 0,
          clicks: Number(parsed[key]?.clicks) || 0,
          lastUpdatedAt: parsed[key]?.lastUpdatedAt || null
        };
      }
    });
    return base;
  } catch {
    return base;
  }
};

export const resetOshikatsuAdMetrics = (): void => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(createEmptyMetrics()));
  } catch {}
};

export const recordOshikatsuImpression = (placement: OshikatsuPlacementId): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.visibilityState !== 'visible' || isLikelyBot()) return;

  try {
    const metrics = getOshikatsuAdMetrics();
    metrics[placement] = {
      ...metrics[placement],
      impressions: metrics[placement].impressions + 1,
      lastUpdatedAt: new Date().toISOString()
    };
    localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics));
  } catch {}
};

export const recordOshikatsuClick = (
  placement: OshikatsuPlacementId,
  isTrustedEvent: boolean
): void => {
  if (!isTrustedEvent || typeof window === 'undefined' || isLikelyBot()) return;

  try {
    const metrics = getOshikatsuAdMetrics();
    metrics[placement] = {
      ...metrics[placement],
      clicks: metrics[placement].clicks + 1,
      lastUpdatedAt: new Date().toISOString()
    };
    localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics));
  } catch {}
};

export const calculateCtr = (impressions: number, clicks: number): string => {
  if (impressions <= 0) return '0.00%';
  return `${((clicks / impressions) * 100).toFixed(2)}%`;
};
