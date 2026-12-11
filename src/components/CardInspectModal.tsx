import React, { useMemo, useState } from 'react';
import { ABILITIES_CATALOG, CHAMPIONS_CATALOG, EXPANSIONS_META } from '../data/catalog';
import type { AbilityCardDef, ChampionCardDef, CoreType, ExpansionId } from '../types/game';
import { CORE_IMAGES, CORE_LABELS, CoreBadge, renderTextWithCoreIcons } from './CoreIcons';
import { ModalDialog } from './ModalDialog';

export type InspectTarget =
  | { kind: 'campeon'; card: ChampionCardDef }
  | { kind: 'habilidad'; card: AbilityCardDef }
  | { kind: 'core'; coreType: CoreType };

export const CardInspectModal: React.FC<{
  target: InspectTarget | null;
  onClose: () => void;
}> = ({ target, onClose }) => {
  if (!target) return null;

  let title = '';
  if (target.kind === 'campeon') title = `Campeón · ${target.card.name}`;
  else if (target.kind === 'habilidad') title = `Habilidad · ${target.card.name}`;
  else title = `Core · ${CORE_LABELS[target.coreType]}`;

  return (
    <ModalDialog open={Boolean(target)} title={title} onClose={onClose}>
      {target.kind === 'campeon' && (
        <div className="inspect-card-grid">
          <div className="inspect-large-art">
            <div className="card-frame">
              <img src={target.card.image} alt={target.card.name} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="score-pill" style={{ borderColor: 'var(--core-ataque)' }}>
                <CoreBadge type="ataque" /> Daño Base: {target.card.baseAttack}
              </span>
              <span className="score-pill" style={{ borderColor: 'var(--core-defensa)' }}>
                <CoreBadge type="defensa" /> Defensa Base: {target.card.baseDefense}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-ash)' }}>
              Recuerda: La Base se activa y acumula jugando Cores de Ataque o Defensa (o Multicore como Rojo/Verde).
            </p>
            <div>
              {[...target.card.skills]
                .sort((a, b) => b.tier - a.tier)
                .map((sk) => (
                  <div key={sk.tier} className="skill-detail-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gold-bright)' }}>
                        Combinación {sk.tier}:
                      </span>
                      {sk.cores.map((c, idx) => (
                        <CoreBadge key={idx} type={c} />
                      ))}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-ivory)' }}>
                      {renderTextWithCoreIcons(sk.text)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {target.kind === 'habilidad' && (
        <div className="inspect-card-grid">
          <div className="inspect-large-art">
            <div className="card-frame">
              <img src={target.card.image} alt={target.card.name} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="skill-detail-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--gold-bright)' }}>
                  Requisito de Cores:
                </span>
                {target.card.cores.length === 0 ? (
                  <span className="badge-chip">Sin requisito de Cores</span>
                ) : (
                  target.card.cores.map((c, idx) => <CoreBadge key={idx} type={c} showLabel />)
                )}
              </div>
              <div style={{ fontSize: '0.92rem', lineHeight: 1.5 }}>{renderTextWithCoreIcons(target.card.text)}</div>
            </div>
          </div>
        </div>
      )}

      {target.kind === 'core' && (
        <div className="inspect-card-grid">
          <div className="inspect-large-art">
            <div className="card-frame is-core">
              <img src={CORE_IMAGES[target.coreType]} alt={CORE_LABELS[target.coreType]} />
            </div>
          </div>
          <div className="skill-detail-box" style={{ fontSize: '0.92rem' }}>
            {target.coreType === 'ataque' &&
              'Si elegiste jugar el combate con Ataque, cada Core Rojo que bajes activa/suma 1 vez más tu Daño Base al puntaje (sin multiplicar tu Base). También sirve para combinaciones que pidan Rojo.'}
            {target.coreType === 'defensa' &&
              'Si elegiste jugar con Defensa, cada Core Verde que bajes activa/suma 1 vez más tu Defensa Base al puntaje. También sirve para combinaciones Verdes o puede usarse DIRECTAMENTE DESDE TU MANO para eliminar una Roja rival en mesa (si ya bajaste la Verde a mesa, ya no puede usarse para eliminar una Roja).'}
            {target.coreType === 'inteligencia' &&
              'Core Amarillo (Inteligencia) utilizado para activar combinaciones mágicas de Campeones y cartas de Habilidad.'}
            {target.coreType === 'velocidad' &&
              'Core Azul (Velocidad) utilizado para combinaciones rápidas, contraataques y apagar estados como Quemadura.'}
            {target.coreType === 'multicore' &&
              'Carta Morada (Multicore): al jugarla desde tu mano eliges si baja a mesa como Morada, Roja, Verde, Amarilla o Azul (si la bajas como Roja o Verde suma 1 activación de esa Base), o si la usas desde tu mano como Verde para eliminar una Roja rival.'}
          </div>
        </div>
      )}
    </ModalDialog>
  );
};

export const CatalogGalleryModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onInspect: (target: InspectTarget) => void;
}> = ({ open, onClose, onInspect }) => {
  const [expFilter, setExpFilter] = useState<ExpansionId | 'all'>('exp1');
  const [kindFilter, setKindFilter] = useState<'campeon' | 'habilidad'>('campeon');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (kindFilter === 'campeon') {
      return CHAMPIONS_CATALOG.filter(
        (c) =>
          (expFilter === 'all' || c.expansionId === expFilter) &&
          (!q || c.name.toLowerCase().includes(q) || c.skills.some((s) => s.text.toLowerCase().includes(q)))
      );
    }
    return ABILITIES_CATALOG.filter(
      (a) =>
        (expFilter === 'all' || a.expansionId === expFilter) &&
        (!q || a.name.toLowerCase().includes(q) || a.text.toLowerCase().includes(q))
    );
  }, [expFilter, kindFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleCards = filteredCards.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <ModalDialog open={open} title="Compendio Hypercore · 160 Cartas Oficiales" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${kindFilter === 'campeon' ? 'btn-gold' : ''}`}
            onClick={() => {
              setKindFilter('campeon');
              setPage(0);
            }}
          >
            Campeones (80)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${kindFilter === 'habilidad' ? 'btn-gold' : ''}`}
            onClick={() => {
              setKindFilter('habilidad');
              setPage(0);
            }}
          >
            Habilidades (80)
          </button>
          <select
            className="text-input"
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.82rem' }}
            value={expFilter}
            onChange={(e) => {
              setExpFilter(e.target.value as ExpansionId | 'all');
              setPage(0);
            }}
            aria-label="Filtrar por expansión"
          >
            <option value="all">Todas las Expansiones (4)</option>
            {EXPANSIONS_META.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <input
            type="search"
            className="text-input"
            style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem', flex: '1 1 10rem' }}
            placeholder="Buscar carta o habilidad..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(7.8rem, 1fr))',
            gap: '0.65rem',
          }}
        >
          {visibleCards.map((card) => (
            <button
              key={card.id}
              type="button"
              className="card-frame interactive"
              style={{ padding: 0, textAlign: 'left' }}
              onClick={() =>
                card.cardType === 'campeon'
                  ? onInspect({ kind: 'campeon', card })
                  : onInspect({ kind: 'habilidad', card })
              }
            >
              <img src={card.image} alt={card.name} loading="lazy" />
              <span className="card-tag-overlay">{card.name}</span>
            </button>
          ))}
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-sm"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Anterior
            </button>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-sand)' }}>
              Página {safePage + 1} de {totalPages} ({filteredCards.length} cartas)
            </span>
            <button
              type="button"
              className="btn btn-sm"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </ModalDialog>
  );
};

export const RulesGuideModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  return (
    <ModalDialog open={open} title="Reglamento Oficial Hypercore" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.9rem', color: 'var(--text-sand)' }}>
        <div className="skill-detail-box">
          <strong style={{ color: 'var(--gold-bright)' }}>1. Preparación y Formación (10 → 5 Campeones)</strong>
          <p style={{ margin: '0.35rem 0 0' }}>
            El anfitrión elige jugar con 1, 2, 3 o las 4 expansiones. Cada jugador recibe <strong>10 campeones al azar</strong>, selecciona <strong>5</strong> y los ordena en <strong>Fila Frontal</strong> (mínimo 1) y <strong>Fila de Retaguardia</strong> (mínimo 1). La fila frontal combate primero; la retaguardia entra cuando cae toda la frontal.
          </p>
        </div>
        <div className="skill-detail-box">
          <strong style={{ color: 'var(--gold-bright)' }}>2. Mazo de Elementos (125 Cores + Habilidades)</strong>
          <p style={{ margin: '0.35rem 0 0' }}>
            Contiene <strong>25 copias de cada Core</strong> (Ataque, Defensa, Inteligencia, Velocidad y Multicore) más <strong>1 copia única</strong> de cada carta de Habilidad de las expansiones activas. Solo se rebaraja cuando se agota el mazo.
          </p>
        </div>
        <div className="skill-detail-box">
          <strong style={{ color: 'var(--gold-bright)' }}>3. Combate 1vs1, Rebobinado e Ida y Vuelta</strong>
          <p style={{ margin: '0.35rem 0 0' }}>
            Ambos eligen luchador, roban <strong>5 cartas</strong> y pueden <strong>rebobinar</strong> (cambiar) cartas una vez. Empieza el <strong>Atacante</strong> bajando las cartas que quiera y guardando las que quiera; luego responde el <strong>Defensor</strong>, alternando hasta que ambos pasen o se queden sin cartas. Las cartas sobrantes al final del combate se descartan.
          </p>
        </div>
        <div className="skill-detail-box">
          <strong style={{ color: 'var(--gold-bright)' }}>4. Una Sola Estadística, Activaciones de Base, Morada y Verde</strong>
          <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.2rem' }}>
            <li><strong>Elección única (Ataque o Defensa):</strong> En cada combate cada jugador decide activar <strong>una sola estadística</strong> (Ataque o Defensa) según su mano. Puede darse Ataque vs. Defensa, Ataque vs. Ataque o Defensa vs. Defensa; gana el número final más alto.</li>
            <li><strong>Activación aditiva de Base:</strong> Para sumar tu Base elegida debes activarla con un Core Rojo (si juegas Ataque) o Verde (si juegas Defensa). Cada carta adicional de ese color vuelve a sumar <strong>+1 vez tu Base</strong> al puntaje (no multiplica la estadística Base en sí, sino el número de veces que se sumó al puntaje).</li>
            <li><strong>Carta Morada (Multicore):</strong> Al jugarla eliges si baja a mesa como <strong>Morada</strong> o como <strong>Roja, Verde, Azul o Amarilla</strong>, o si la usas desde tu mano como Verde para eliminar una Roja rival.</li>
            <li><strong>Eliminar Roja Rival (solo desde la mano):</strong> Solo una carta Verde o Morada <strong>en tu mano</strong> puede usarse para eliminar una Roja rival en mesa (ambas se descartan y se anula todo lo que dependía de esa Roja). Si ya bajaste una Verde a mesa para tu Base o para una habilidad, ya no puede usarse para eliminar una Roja rival.</li>
            <li><strong>Empate:</strong> Si empatan en puntaje final, ambos roban <strong>5 cartas más</strong> y el combate continúa hasta desempatar.</li>
          </ul>
        </div>
      </div>
    </ModalDialog>
  );
};
