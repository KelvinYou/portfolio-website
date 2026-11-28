import { AskKelvin } from "@/components/chat/ask-kelvin";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PageTransition } from "@/components/layout/page-transition";
import { experiences, projects } from "@/constants/data";
import { getAllPostsMeta } from "@/lib/mdx";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The same sources the chat route grounds on, counted for its status line.
  const corpus = {
    roles: experiences.length,
    projects: projects.length,
    posts: getAllPostsMeta().length,
  };

  return (
    <>
      <Navbar />
      <PageTransition>{children}</PageTransition>
      <Footer />
      <AskKelvin corpus={corpus} />
    </>
  );
}
