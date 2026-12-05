import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  useNavigate,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { Toaster } from "@/components/ui/sonner";
import { AppDialogHost } from "@/lib/app-dialog";
import { MotionConfig } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";
import { MaintenanceGate } from "@/components/MaintenanceGate";
import { HomeLockGate } from "@/components/HomeLockGate";
import { SitePopup } from "@/components/SitePopup";
import { TextEditLayer } from "@/components/home/TextEditLayer";
import { SiteBranding } from "@/components/SiteBranding";
const splashLogoAsset = { url: "/brand/logo-dark-256.webp" };

function NotFoundComponent() {
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const navigate = useNavigate();
  const isCoursesAlias = pathname.replace(/\/+$/, "") === "/courses";
  useEffect(() => {
    // "/courses" has no page of its own: the course list lives on the home page.
    if (isCoursesAlias) void navigate({ to: "/", hash: "current-courses", replace: true });
  }, [isCoursesAlias, navigate]);
  if (isCoursesAlias) return null;
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "DPwlXbDvgZbfuqH6GxsivQht03fPS2Ljqllw-yHo73A" },
      { title: "Eslam Selmi" },
      { name: "description", content: "Learning & Development, Talent Management and Performance, Eslam Selmi" },
      { name: "author", content: "Eslam Selmi" },
      { property: "og:title", content: "Eslam Selmi" },
      { property: "og:description", content: "Learning & Development, Talent Management and Performance, Eslam Selmi" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Eslam Selmi" },
      { name: "twitter:description", content: "Learning & Development, Talent Management and Performance, Eslam Selmi" },

    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "shortcut icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/thmanyah-serif-display-Bold.woff2", crossOrigin: "anonymous" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: (props: ErrorComponentProps) => <ErrorComponent error={props.error as Error} reset={props.reset} />,
});

// Runs BEFORE React hydrates. Reads persisted lang from localStorage and
// applies <html lang>/<html dir> + a synchronous background-color so the
// page never flashes white during navigation or first paint.
const NO_FLASH_SCRIPT = `(function(){try{var l=localStorage.getItem('lang');if(l!=='en'&&l!=='ar')l='ar';var pp=location.pathname;var pn=pp==='/portal'||pp.indexOf('/portal/')===0||pp==='/admin'||pp.indexOf('/admin/')===0;var t=localStorage.getItem(pn?'panelTheme':'theme');if(pn){if(t!=='light')t='dark';}else if(t!=='light')t='dark';var e=document.documentElement;e.setAttribute('lang',l);e.setAttribute('dir',l==='ar'?'rtl':'ltr');if(t==='dark')e.classList.add('dark');else e.classList.remove('dark');e.style.colorScheme=t;e.style.backgroundColor=t==='dark'?'#0b1736':'#f5f7fb';}catch(_){}}())`;


// Boot splash: logo on the brand navy until fonts, first-screen images and the page load are done,
// with a hard cap so it can never hang. Home page only. Pure inline HTML/CSS/JS, no library.
const SPLASH_CSS = `#boot-splash{position:fixed;inset:0;z-index:2147483000;background:#0b1736;display:none;align-items:center;justify-content:center;transition:opacity .55s ease,visibility .55s}
html.has-splash #boot-splash{display:flex}
#boot-splash img{width:96px;height:auto;animation:bs-in .8s cubic-bezier(.22,.7,.2,1) both}
#boot-splash.bs-out{opacity:0;visibility:hidden}
@keyframes bs-in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
@media(max-width:600px){#boot-splash img{width:76px}}
@media(prefers-reduced-motion:reduce){#boot-splash img{animation:none}#boot-splash{transition-duration:.01s}}`;
const SPLASH_HEAD_JS = `(function(){try{var p=location.pathname.replace(/\\/+$/,'');if(p===''){document.documentElement.classList.add('has-splash')}}catch(e){}})();`;
const SPLASH_END_JS = `(function(){var d=document,h=d.documentElement;if(!h.classList.contains('has-splash'))return;var el=d.getElementById('boot-splash'),t0=Date.now(),done=false;
function fin(){if(done)return;done=true;var w=Math.max(0,450-(Date.now()-t0));setTimeout(function(){if(el)el.classList.add('bs-out');setTimeout(function(){h.classList.remove('has-splash');if(el)el.style.display='none'},600)},w)}
function imgsReady(){var l=d.querySelectorAll('img');for(var i=0;i<l.length;i++){var r=l[i].getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0&&r.width>8&&!l[i].complete)return false}return true}
var loaded=d.readyState==='complete',fonts=false;
addEventListener('load',function(){loaded=true});
if(d.fonts&&d.fonts.ready){d.fonts.ready.then(function(){fonts=true})}else fonts=true;
var iv=setInterval(function(){if(loaded&&fonts&&imgsReady()&&Date.now()-t0>350){clearInterval(iv);fin()}},120);
setTimeout(function(){clearInterval(iv);fin()},3500)})();`;

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" style={{ backgroundColor: "#0b1736" }} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: SPLASH_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: SPLASH_HEAD_JS }} />
        <link rel="preconnect" href="https://flagcdn.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
        <HeadContent />
      </head>
      <body style={{ backgroundColor: "#0b1736" }}>
        <div id="boot-splash" aria-hidden="true" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<img src="${splashLogoAsset.url}" alt="" width="96" height="96" fetchpriority="high">` }} />
        {children}
        <script dangerouslySetInnerHTML={{ __html: SPLASH_END_JS }} />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isMobile = useIsMobile();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <SiteBranding />
          <MotionConfig reducedMotion={isMobile ? "always" : "user"}>
            <main>
              <MaintenanceGate>
                <HomeLockGate>
                  <TextEditLayer>
                    <Outlet />
                  </TextEditLayer>
                  <SitePopup />
                </HomeLockGate>
              </MaintenanceGate>
            </main>
            <Toaster position="top-center" richColors />
            <AppDialogHost />
          </MotionConfig>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
