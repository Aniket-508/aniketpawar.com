import { LayoutGrid } from "@/components/layout-grid";
import { PageContent } from "@/components/page-content";
import { ScrollToTop } from "@/components/scroll-to-top";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="pointer-events-none fixed top-0 left-0 z-50 h-12 w-full to-transparent backdrop-blur-xl [-webkit-mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <LayoutGrid />
      <SiteHeader />
      <main className="view-container py-14">
        <PageContent>{children}</PageContent>
      </main>
      <SiteFooter />
      <ScrollToTop />
    </>
  );
}
