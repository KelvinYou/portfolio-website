import { BlogDataProvider } from "@/components/blog/blog-data-provider";
import { ReadingLayout } from "@/components/layout/reading-layout";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReadingLayout>
      <BlogDataProvider>{children}</BlogDataProvider>
    </ReadingLayout>
  );
}
