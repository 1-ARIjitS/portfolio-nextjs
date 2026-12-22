const ID = process.env.NEXT_PUBLIC_GA_ID;

/** Where the law asks for consent before an analytics cookie is set (EEA, UK, Switzerland). Visitors there are counted
    without cookies, so the site needs no banner. */
const NO_COOKIES = "AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK".split(" ");

const setup = `window.dataLayer=[];function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
gtag('consent','default',{analytics_storage:'denied',region:${JSON.stringify(NO_COOKIES)}});
gtag('js',new Date());gtag('config','${ID}');
addEventListener('load',function(){setTimeout(function(){
document.head.appendChild(document.createElement('script')).src='https://www.googletagmanager.com/gtag/js?id=${ID}'},4000)});`;

/** Google Analytics, once NEXT_PUBLIC_GA_ID is set. Its script weighs more than half the home page, so it waits until
    four seconds after the page has loaded; what happens before that is queued. Shorter visits are not counted. */
export default function Analytics() {
  return ID && <script dangerouslySetInnerHTML={{ __html: setup }} />;
}
