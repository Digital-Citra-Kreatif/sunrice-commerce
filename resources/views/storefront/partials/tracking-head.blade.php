{{--
    Tracking connectors (docs/tracking.md), in the <head> of every store page — only once an ID is set in
    Settings → Tracking or config('commerce.tracking'); prints nothing otherwise (no script, no bytes).
    Google Consent Mode v2 defaults (denied) come first when consent is required; GTM reads the data layer
    itself; GA4, Meta and TikTok get commerce.js's `commerce:track` events through the small bridge below
    (Meta/TikTok with the event's event_id, for deduplication with a later Conversions API).
    window.commerceConsent.update({analytics, ads}) is the hook for a cookie banner.
--}}
@php($trackingIds = app(\Sunrice\Commerce\Tracking\TrackingSettings::class)->connectors())
@if ($trackingIds !== [])
@php($trackingNonce = function_exists('cms_nonce') ? cms_nonce() : '')
@php($trackingConsent = app(\Sunrice\Commerce\Tracking\TrackingSettings::class)->requireConsent())
<script @if ($trackingNonce !== '') nonce="{{ $trackingNonce }}" @endif>
(function(w,d){
var c=w.commerceTracking={ga4:@json($trackingIds['ga4_id'] ?? null),gtm:@json($trackingIds['gtm_id'] ?? null),meta:@json($trackingIds['meta_pixel_id'] ?? null),tiktok:@json($trackingIds['tiktok_pixel_id'] ?? null),consent:@json($trackingConsent)};
w.dataLayer=w.dataLayer||[];function gtag(){w.dataLayer.push(arguments);}w.gtag=w.gtag||gtag;
var saved=null;try{saved=JSON.parse(w.localStorage.getItem('commerce_consent')||'null');}catch(e){}
function g(v){return v?'granted':'denied';}
if(c.consent){gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});if(saved)gtag('consent','update',{analytics_storage:g(saved.analytics),ad_storage:g(saved.ads),ad_user_data:g(saved.ads),ad_personalization:g(saved.ads)});}
function load(src){var s=d.createElement('script');s.async=true;s.src=src;@if ($trackingNonce !== '')s.nonce=@json($trackingNonce);@endif d.head.appendChild(s);}
if(c.gtm){w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});load('https://www.googletagmanager.com/gtm.js?id='+c.gtm);}
if(c.ga4){gtag('js',new Date());gtag('config',c.ga4);load('https://www.googletagmanager.com/gtag/js?id='+c.ga4);}
var ads=!c.consent||(saved&&saved.ads);
if(c.meta){var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments);};if(!w._fbq)w._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];load('https://connect.facebook.net/en_US/fbevents.js');if(!ads)n('consent','revoke');n('init',c.meta);n('track','PageView');}
if(c.tiktok){var t=w.ttq=w.ttq||[];t.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie','holdConsent','revokeConsent','grantConsent'];t.setAndDefer=function(o,m){o[m]=function(){o.push([m].concat([].slice.call(arguments,0)));};};t.methods.forEach(function(m){t.setAndDefer(t,m);});t.load=function(id){load('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid='+id+'&lib=ttq');};if(!ads)t.holdConsent();t.load(c.tiktok);t.page();}
var meta={view_item:'ViewContent',add_to_cart:'AddToCart',add_to_wishlist:'AddToWishlist',begin_checkout:'InitiateCheckout',add_payment_info:'AddPaymentInfo',purchase:'Purchase',search:'Search',generate_lead:'Lead',sign_up:'CompleteRegistration'};
var tiktok={view_item:'ViewContent',add_to_cart:'AddToCart',add_to_wishlist:'AddToWishlist',begin_checkout:'InitiateCheckout',add_payment_info:'AddPaymentInfo',purchase:'CompletePayment',search:'Search',generate_lead:'SubmitForm',sign_up:'CompleteRegistration'};
function send(e){var x=e.ecommerce||{},items=x.items||[],p={},k;
if(c.ga4){for(k in e)if(k!=='event'&&k!=='ecommerce'&&k!=='event_id')p[k]=e[k];for(k in x)p[k]=x[k];gtag('event',e.event,p);}
var v=x.value!=null?x.value:e.value,cur=x.currency||e.currency;
if(c.meta&&meta[e.event]){var m={};if(items.length){m.content_ids=items.map(function(i){return i.item_id;});m.content_type='product';m.contents=items.map(function(i){return{id:i.item_id,quantity:i.quantity,item_price:i.price};});m.num_items=items.reduce(function(s,i){return s+(i.quantity||1);},0);}if(v!=null){m.value=v;m.currency=cur;}if(e.search_term)m.search_string=e.search_term;w.fbq('track',meta[e.event],m,{eventID:e.event_id});}
if(c.tiktok&&tiktok[e.event]){var t={};if(items.length){t.content_type='product';t.contents=items.map(function(i){return{content_id:i.item_id,content_name:i.item_name,quantity:i.quantity,price:i.price};});}if(v!=null){t.value=v;t.currency=cur;}if(e.search_term)t.query=e.search_term;w.ttq.track(tiktok[e.event],t,{event_id:e.event_id});}}
d.addEventListener('commerce:track',function(ev){if(ev.detail&&ev.detail.event)try{send(ev.detail);}catch(err){}});
w.commerceConsent={required:c.consent,state:saved,update:function(s){s={analytics:!!(s&&s.analytics),ads:!!(s&&s.ads)};this.state=s;try{w.localStorage.setItem('commerce_consent',JSON.stringify(s));}catch(e){}
gtag('consent','update',{analytics_storage:g(s.analytics),ad_storage:g(s.ads),ad_user_data:g(s.ads),ad_personalization:g(s.ads)});if(w.fbq)w.fbq('consent',s.ads?'grant':'revoke');if(w.ttq)s.ads?w.ttq.grantConsent():w.ttq.revokeConsent();d.dispatchEvent(new CustomEvent('commerce:consent',{detail:s}));}};
if(c.consent&&!saved)d.addEventListener('DOMContentLoaded',function(){d.dispatchEvent(new CustomEvent('commerce:consent-required'));});
})(window,document);
</script>
@if (isset($trackingIds['gtm_id']))
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={{ $trackingIds['gtm_id'] }}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
@endif
@endif
