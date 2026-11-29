import { BlogDataProvider } from "@/components/blog/blog-data-provider";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Reduced motion is handled once for every public route by the (main)
  // layout's MotionPreferences.
  return <BlogDataProvider>{children}</BlogDataProvider>;
}
