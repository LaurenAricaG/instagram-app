import { SessionBanner } from '@/features/auth/components/SessionBanner';
import { FeedView } from '@/features/posts/components/FeedView';
import { StoryTray } from '@/features/stories/components/StoryTray';

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Carrusel real de Stories 24h */}
      <StoryTray />

      {/* Invitación a iniciar sesión solo para visitantes */}
      <SessionBanner />

      {/* Feed real de Instagram */}
      <FeedView />
    </div>
  );
}
