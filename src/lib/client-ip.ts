// Finds the real visitor IP address behind Cloudflare, Vercel, Hostinger and other proxies.
// Self-contained on purpose: the same file is copied into the Next.js websites that send leads.
//
// Rules:
// - Headers a visitor can write themselves are never believed on their own.
// - X-Forwarded-For is read from the right: each proxy appends the address that connected to it,
//   so the first address from the right that is not a known proxy is the visitor.
// - Known proxies are private/reserved addresses, Cloudflare's published ranges and any ranges in
//   TRUSTED_PROXY_CIDRS (comma separated, e.g. "203.0.113.0/24,2001:db8::/32").
// - CF-Connecting-IP / True-Client-IP are used only when the request really passed Cloudflare
//   (a Cloudflare address sits in the proxy chain), because anyone can send those headers.
// - On Vercel, x-vercel-forwarded-for is set by the platform and replaces X-Forwarded-For.

/** Cloudflare's ranges, from https://www.cloudflare.com/ips/ (checked 2026-12-29). */
export const CLOUDFLARE_RANGES=[
 '173.245.48.0/20','103.21.244.0/22','103.22.200.0/22','103.31.4.0/22','141.101.64.0/18','108.162.192.0/18',
 '190.93.240.0/20','188.114.96.0/20','197.234.240.0/22','198.41.128.0/17','162.158.0.0/15','104.16.0.0/13',
 '104.24.0.0/14','172.64.0.0/13','131.0.72.0/22',
 '2400:cb00::/32','2606:4700::/32','2803:f800::/32','2405:b500::/32','2405:8100::/32','2a06:98c0::/29','2c0f:f248::/32',
];

type HeaderBag={get(name:string):string|null};

/** One IP from a header value ("1.2.3.4", "[2001:db8::1]:443", "1.2.3.4:80", "::ffff:1.2.3.4"), or ''. */
export function parseIp(raw:unknown):string{
 if(typeof raw!=='string')return '';
 let ip=raw.trim().replace(/^"|"$/g,'');
 if(ip.startsWith('[')&&ip.includes(']'))ip=ip.slice(1,ip.indexOf(']'));
 else if(/^\d+\.\d+\.\d+\.\d+:\d+$/.test(ip))ip=ip.split(':')[0];
 if(/^::ffff:\d+\.\d+\.\d+\.\d+$/i.test(ip))ip=ip.slice(7);
 ip=ip.toLowerCase();
 return toBig(ip)!==null?ip:'';
}

function v4(ip:string):bigint|null{
 const m=ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
 if(!m)return null;
 const p=m.slice(1).map(Number);
 if(p.some(n=>n>255)||m.slice(1).some(s=>s.length>1&&s.startsWith('0')))return null;
 return BigInt(((p[0]*256+p[1])*256+p[2])*256+p[3]);
}
function v6(ip:string):bigint|null{
 if(!ip.includes(':')||ip.length>45||!/^[0-9a-f:.]+$/.test(ip))return null;
 let s=ip;const tail=s.match(/:(\d+\.\d+\.\d+\.\d+)$/);
 if(tail){const t=v4(tail[1]);if(t===null)return null;s=s.slice(0,-tail[1].length)+(t>>BigInt(16)).toString(16)+':'+(t&BigInt(0xffff)).toString(16);}
 const halves=s.split('::');
 if(halves.length>2)return null;
 const head=halves[0]?halves[0].split(':'):[],rest=halves.length===2&&halves[1]?halves[1].split(':'):[];
 if([...head,...rest].some(g=>!/^[0-9a-f]{1,4}$/.test(g)))return null;
 const fill=8-head.length-rest.length;
 if(halves.length===2?fill<1:fill!==0)return null;
 const groups=[...head,...Array(halves.length===2?fill:0).fill('0'),...rest];
 return groups.reduce((acc,g)=>(acc<<BigInt(16))+BigInt(parseInt(g,16)),BigInt(0));
}
function toBig(ip:string):{n:bigint;bits:32|128}|null{
 const a=v4(ip);if(a!==null)return {n:a,bits:32};
 const b=v6(ip);return b!==null?{n:b,bits:128}:null;
}

/** True when ip is inside cidr ("10.0.0.0/8", "2606:4700::/32"). */
export function inCidr(ip:string,cidr:string):boolean{
 const [base,lenText]=cidr.trim().split('/');
 const a=toBig(ip),b=toBig(base);
 if(!a||!b||a.bits!==b.bits)return false;
 const len=lenText===undefined?a.bits:Number(lenText);
 if(!Number.isInteger(len)||len<0||len>a.bits)return false;
 const shift=BigInt(a.bits-len);
 return (a.n>>shift)===(b.n>>shift);
}

const RESERVED=['0.0.0.0/8','10.0.0.0/8','100.64.0.0/10','127.0.0.0/8','169.254.0.0/16','172.16.0.0/12','192.0.0.0/24','192.0.2.0/24',
 '192.168.0.0/16','198.18.0.0/15','198.51.100.0/24','203.0.113.0/24','224.0.0.0/3','::/127','fc00::/7','fe80::/10','ff00::/8','2001:db8::/32','64:ff9b::/96'];

/** True for addresses on the public internet. */
export function isPublicIp(ip:string):boolean{
 return !!toBig(ip)&&!RESERVED.some(r=>inCidr(ip,r));
}
export function isCloudflareIp(ip:string):boolean{
 return CLOUDFLARE_RANGES.some(r=>inCidr(ip,r));
}

function extraTrusted(list?:string[]):string[]{
 if(list)return list;
 const env=typeof process!=='undefined'?process.env?.TRUSTED_PROXY_CIDRS:undefined;
 return (env||'').split(',').map(s=>s.trim()).filter(Boolean);
}

export type ClientIp={ip:string;viaCloudflare:boolean};

/** The visitor's address as seen through the proxies in front of this server. '' when unknown. */
export function resolveClientIp(h:HeaderBag,opts:{trustedProxies?:string[]}={}):ClientIp{
 const extra=extraTrusted(opts.trustedProxies);
 const isProxy=(ip:string)=>!isPublicIp(ip)||isCloudflareIp(ip)||extra.some(c=>inCidr(ip,c));
 const list=(v:string|null)=>(v||'').split(',').map(parseIp);
 const platform=list(h.get('x-vercel-forwarded-for'))[0];
 const chain=platform?[platform]:list(h.get('x-forwarded-for'));
 let viaCloudflare=false,ip='';
 for(let i=chain.length-1;i>=0;i--){
  const hop=chain[i];
  if(!hop)break; // a hop that is not an address: stop rather than trust what is left of it
  if(isProxy(hop)){if(isCloudflareIp(hop))viaCloudflare=true;continue;}
  ip=hop;break;
 }
 if(!ip){
  const real=parseIp(h.get('x-real-ip'));
  if(real&&isCloudflareIp(real))viaCloudflare=true;
  else if(real&&!isProxy(real))ip=real;
 }
 if(viaCloudflare){
  const cf=parseIp(h.get('cf-connecting-ip'))||parseIp(h.get('true-client-ip'));
  if(cf&&isPublicIp(cf))ip=cf;
 }
 return {ip,viaCloudflare};
}

export const clientIp=(h:HeaderBag,opts?:{trustedProxies?:string[]})=>resolveClientIp(h,opts).ip;

const hdr=(v:string|null|undefined,max=100)=>{
 if(!v)return '';let s=v;try{s=decodeURIComponent(v);}catch{}
 return s.replace(/[\r\n]/g,' ').trim().slice(0,max);
};

/**
 * Location the hosting platform already worked out for this request: Vercel's x-vercel-ip-* headers,
 * or Cloudflare's cf-ip* headers when the request passed Cloudflare. Only hints; the CRM looks the IP up too.
 */
export function platformGeo(h:HeaderBag,viaCloudflare:boolean):{country:string;region:string;city:string;timezone:string}{
 const vc=hdr(h.get('x-vercel-ip-country'),2).toUpperCase();
 if(/^[A-Z]{2}$/.test(vc)&&!viaCloudflare)return {country:vc,region:hdr(h.get('x-vercel-ip-country-region'),20),city:hdr(h.get('x-vercel-ip-city')),timezone:hdr(h.get('x-vercel-ip-timezone'),60)};
 if(viaCloudflare){
  const cc=hdr(h.get('cf-ipcountry'),2).toUpperCase();
  return {country:/^[A-Z]{2}$/.test(cc)&&cc!=='XX'&&cc!=='T1'?cc:'',region:hdr(h.get('cf-region')),city:hdr(h.get('cf-ipcity')),timezone:hdr(h.get('cf-timezone'),60)};
 }
 return {country:'',region:'',city:'',timezone:''};
}

/**
 * Headers a website adds when it forwards a lead to the CRM from its server, so the CRM
 * records the visitor rather than the website's server. Pass the visitor's incoming request.
 */
export function visitorHeaders(req:{headers:HeaderBag},opts?:{trustedProxies?:string[]}):Record<string,string>{
 const {ip,viaCloudflare}=resolveClientIp(req.headers,opts);
 if(!ip)return {};
 const out:Record<string,string>={'x-visitor-ip':ip};
 const ua=(req.headers.get('user-agent')||'').replace(/[\r\n]/g,' ').trim().slice(0,500);if(ua)out['x-visitor-user-agent']=ua;
 const g=platformGeo(req.headers,viaCloudflare);
 if(g.country)out['x-visitor-country']=g.country;
 if(g.region)out['x-visitor-region']=encodeURIComponent(g.region);
 if(g.city)out['x-visitor-city']=encodeURIComponent(g.city);
 if(g.timezone)out['x-visitor-timezone']=encodeURIComponent(g.timezone);
 return out;
}
