import { AskKelvin } from "@/components/chat/ask-kelvin";
import { ChatProvider } from "@/components/chat/chat-provider";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { MotionPreferences } from "@/components/layout/motion-preferences";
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

  // One provider around the page so the hero input and the launcher share
  // the same conversation.
  return (
    <MotionPreferences>
      <ChatProvider corpus={corpus}>
        <Navbar />
        {/* One <main> for every page: assistive tech jumps to it, and answer
          engines read it as the content, apart from navigation and footer. */}
        <main id="main">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        <AskKelvin />
      </ChatProvider>
    </MotionPreferences>
  );
}
