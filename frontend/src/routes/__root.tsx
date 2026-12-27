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
      { rel: "icon", href: "/logo.svg?v=3", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const svgNs = "http://" + "www.w3.org/2000/svg";
  const svgIcon = `<svg xmlns="${svgNs}" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="10" fill="#059669"/><circle cx="27" cy="12" r="5.5" fill="#FBBF24"/><path d="M4 27C10 22.5 17 23 23 26.5C27.5 29 32 28.5 36 26V32C36 33.6569 34.6569 35 33 35H7C5.34315 35 4 33.6569 4 32V27Z" fill="#A7F3D0" fill-opacity="0.45"/><path d="M19 31V11" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/><path d="M19 23C13.5 23 10 19.2 10 14C15.2 14 19 17.5 19 23Z" fill="#FFFFFF" fill-opacity="0.95"/><path d="M19 18.5C24 18.5 27.5 15.2 27.5 10.5C22.8 10.5 19 13.8 19 18.5Z" fill="#FDE68A"/><circle cx="19" cy="8.5" r="2" fill="#FBBF24"/><circle cx="15.8" cy="11.2" r="1.5" fill="#FDE68A"/></svg>`;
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
                © 2026 Lèyar Market
              </footer>
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </LangProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
