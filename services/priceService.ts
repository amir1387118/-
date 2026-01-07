
import { PriceSource } from '../types.ts';

export interface LivePriceData {
  mesghal: number;
  gram: number;
  status: 'online' | 'offline' | 'error';
}

const PROXY_CONFIGS = [
  { url: 'https://corsproxy.io/?', type: 'raw' },
  { url: 'https://api.codetabs.com/v1/proxy?quest=', type: 'raw' },
  { url: 'https://api.allorigins.win/raw?url=', type: 'raw' }
];

const parseCurrencyString = (val: any): number => {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  const cleaned = val.toString().replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
};

/**
 * تابعی برای استخراج مقدار از یک آبجکت تودرتو بر اساس مسیر (مثلاً data.gold.price)
 */
function getValueByPath(obj: any, path: string): any {
  if (!path) return obj;
  return path.split('.').reduce((prev, curr) => prev?.[curr], obj);
}

/**
 * جستجوی هوشمند برای یافتن قیمت در کل آبجکت اگر کلید مستقیم پیدا نشد
 */
function findValueDeep(obj: any, key: string): any {
  if (typeof obj !== 'object' || obj === null) return null;
  if (obj.hasOwnProperty(key)) return obj[key];
  
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const res = findValueDeep(item, key);
      if (res) return res;
    }
  } else {
    for (const k in obj) {
      const res = findValueDeep(obj[k], key);
      if (res) return res;
    }
  }
  return null;
}

async function fetchWithTimeout(url: string, timeout = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

export async function fetchFromSource(source: PriceSource): Promise<Partial<LivePriceData>> {
  if (!source.url) return { status: 'error' };

  for (const proxy of PROXY_CONFIGS) {
    try {
      const finalUrl = `${proxy.url}${encodeURIComponent(source.url)}`;
      const response = await fetchWithTimeout(finalUrl);
      if (!response.ok) continue;

      const text = await response.text();
      const trimmed = text.trim();
      if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) continue;

      const data = JSON.parse(trimmed);
      const root = source.path ? getValueByPath(data, source.path) : data;

      // اول تلاش برای یافتن با کلید مستقیم، سپس جستجوی عمیق
      const mesghalRaw = getValueByPath(root, source.mesghalKey) || findValueDeep(root, source.mesghalKey);
      const gramRaw = getValueByPath(root, source.gramKey) || findValueDeep(root, source.gramKey);

      const mesghalPrice = parseCurrencyString(mesghalRaw);
      const gramPrice = parseCurrencyString(gramRaw);

      if (mesghalPrice > 1000000) {
        return {
          mesghal: mesghalPrice,
          gram: gramPrice || Math.floor(mesghalPrice / 4.3318),
          status: 'online'
        };
      }
    } catch (e) {
      console.warn(`Source ${source.name} failed with proxy ${proxy.url}`);
      continue;
    }
  }
  return { status: 'error' };
}
