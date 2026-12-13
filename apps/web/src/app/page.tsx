import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ApiHealthCard } from '@/features/health/ApiHealthCard';

const STORY_PREVIEWS = [
  { username: 'tu_historia', hasStory: true, seen: false },
  { username: 'nestjs_dev', hasStory: true, seen: false },
  { username: 'nextjs_ui', hasStory: true, seen: false },
  { username: 'supabase_db', hasStory: true, seen: true },
  { username: 'tailwind_css', hasStory: true, seen: true },
];

const ROADMAP_PHASES = [
  {
    phase: 'Fase 0',
    title: 'Base Monorepo, NestJS + Swagger y Shell Instagram',
    done: true,
  },
  {
    phase: 'Fase 1',
    title: 'Supabase + Prisma + UsersModule (DI, DTOs y ValidationPipe)',
    done: false,
  },
  {
    phase: 'Fase 2',
    title: 'AuthModule (bcrypt, JWT, Guards y @CurrentUser)',
    done: false,
  },
  {
    phase: 'Fase 3',
    title: 'PostsModule (Interceptors, subida de imágenes y Feed)',
    done: false,
  },
  {
    phase: 'Fase 4',
    title: 'Likes, Comentarios y Guardados (relaciones N:M)',
    done: false,
  },
  {
    phase: 'Fase 5',
    title: 'Seguidores, Perfil completo y Búsqueda',
    done: false,
  },
  {
    phase: 'Fase 6',
    title: 'Stories 24h y vista tipo Instagram',
    done: false,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Tira de Stories reutilizando Avatar + StoryRing */}
      <section
        aria-label="Vista previa de Stories"
        className="rounded-xl border border-ig-border bg-ig-elevated px-4 py-4 overflow-x-auto"
      >
        <div className="flex items-center gap-5 min-w-max">
          {STORY_PREVIEWS.map((story) => (
            <div
              key={story.username}
              className="flex flex-col items-center gap-1.5"
            >
              <Avatar
                username={story.username}
                size="lg"
                hasStory={story.hasStory}
                storySeen={story.seen}
              />
              <span className="text-xs text-ig-muted max-w-[68px] truncate">
                {story.username}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Estado en vivo del servidor NestJS */}
      <ApiHealthCard />

      {/* Mapa de progreso de aprendizaje */}
      <section className="rounded-xl border border-ig-border bg-ig-elevated p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-ig-text">
              Ruta de Aprendizaje NestJS + Next.js
            </h1>
            <p className="text-xs text-ig-muted mt-0.5">
              Cada fase se construye en <code className="font-mono">dev</code>{' '}
              y la revisas en GitHub mediante Pull Request a{' '}
              <code className="font-mono">main</code>.
            </p>
          </div>
        </div>

        <ul className="divide-y divide-ig-border">
          {ROADMAP_PHASES.map((item) => (
            <li
              key={item.phase}
              className="py-3 flex items-center justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <span className="font-semibold text-ig-text mr-2">
                  {item.phase}:
                </span>
                <span className="text-ig-muted">{item.title}</span>
              </div>
              <StatusBadge
                tone={item.done ? 'online' : 'loading'}
                label={item.done ? 'Lista' : 'Pendiente'}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
