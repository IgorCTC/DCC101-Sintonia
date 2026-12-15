import { useEffect, useState } from 'react';
import { useAppStore } from '../../store';
import { Focusable } from './Focusable';
import { Logo, IconChevronRight } from '../ui/icons';
import { avatarGradient, initials } from '../../utils/palette';
import { formatDaypart, getDaypart } from '../../utils/formatter';

export function TopBar() {
  const activeProfile = useAppStore((s) => s.activeProfile);
  const navigate = useAppStore((s) => s.navigate);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <header className="flex animate-fade-up items-center justify-between gap-6 pr-16">
      <div className="flex items-center gap-3">
        <Logo className="h-10 w-10" />
        <div>
          <p className="text-gradient font-display text-2xl font-extrabold leading-none">Sintonia</p>
          <p className="mt-1 text-[11px] font-semibold tracking-[0.25em] text-mist-500">
            GUIA UNIVERSAL · TV 3.0
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="font-display text-2xl font-bold leading-none tabular-nums">
            {now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-mist-500">
            {formatDaypart(getDaypart(now.getHours()))}
          </p>
        </div>
        {activeProfile && (
          <Focusable
            className="flex items-center gap-3 rounded-full border border-white/10 bg-night-800/70 py-2 pl-2 pr-4 hover:border-signal-400/50"
            onActivate={() => navigate('profiles')}
            ariaLabel="Trocar perfil"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
              style={{ background: avatarGradient(activeProfile), textShadow: '0 1px 8px rgba(4,6,13,.6)' }}
            >
              {initials(activeProfile.name)}
            </span>
            <span className="text-sm font-semibold">{activeProfile.name}</span>
            <IconChevronRight className="h-4 w-4 text-mist-500" />
          </Focusable>
        )}
      </div>
    </header>
  );
}