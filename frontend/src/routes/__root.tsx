import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ThemeProvider } from "../lib/theme";
import { LangProvider } from "../lib/i18n";
import { AuthProvider } from "../lib/auth";
import { CartProvider } from "../lib/cart";
import { SiteHeader } from "../components/SiteHeader";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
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

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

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
      { title: "Lèyar Market — Agri supplies & crop trading" },
      {
        name: "description",
        content:
          "Bilingual (Burmese/English) farm supply store and crop trading marketplace for Myanmar.",
      },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Lèyar Market — Agri supplies & crop trading" },
      {
        property: "og:description",
        content:
          "Bilingual (Burmese/English) farm supply store and crop trading marketplace for Myanmar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.json" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Myanmar:wght@400;600;700&display=swap",
      },
           { rel: "icon", href: "/logo.svg?v=4", type: "image/svg+xml" },

    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const svgNs = "http://" + "www.w3.org/2000/svg";
  const svgIcon = `<svg xmlns="${svgNs}" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#059669"/><path d="M24 4L41 13.8V34.2L24 44L7 34.2V13.8L24 4Z" fill="#022C22" stroke="#FACC15" stroke-width="2.2"/><path d="M16 16V31.5H24.5" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 32V16" stroke="#FACC15" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="27.2" cy="18.5" rx="2" ry="3.2" transform="rotate(-32 27.2 18.5)" fill="#FEF08A"/><ellipse cx="32.8" cy="18.5" rx="2" ry="3.2" transform="rotate(32 32.8 18.5)" fill="#F59E0B"/><ellipse cx="27.2" cy="24" rx="2" ry="3.2" transform="rotate(-32 27.2 24)" fill="#FEF08A"/><ellipse cx="32.8" cy="24" rx="2" ry="3.2" transform="rotate(32 32.8 24)" fill="#F59E0B"/></svg>`;
  const faviconHref = `data:image/svg+xml,${encodeURIComponent(svgIcon)}`;

  const themeInitScript = `
    (function() {
      try {
        var t = localStorage.getItem('theme') || localStorage.getItem('leyar-theme') || localStorage.getItem('vite-ui-theme');
        var isDark = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
        if (isDark) {
          document.documentElement.classList.add('dark');
          document.documentElement.style.backgroundColor = '#09090b';
        }
      } catch (e) {}
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="icon" type="image/svg+xml" href={faviconHref} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LangProvider>
          <AuthProvider>
            <CartProvider>
              <SiteHeader />
              <Outlet />
              <footer className="mt-12 border-t py-8 text-center text-sm text-muted-foreground">
                © {new Date().getFullYear()} Lèyar Market — Meiktila, Myanmar
              </footer>

              <Toaster />
            </CartProvider>
          </AuthProvider>
        </LangProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
