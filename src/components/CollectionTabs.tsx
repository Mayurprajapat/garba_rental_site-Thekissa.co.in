import { motion } from 'framer-motion';
import { OUTFIT_COLLECTIONS, type OutfitCollectionId } from '../lib/categories';

export default function CollectionTabs({
  value,
  onChange,
  counts,
}: {
  value: OutfitCollectionId;
  onChange: (collection: OutfitCollectionId) => void;
  counts: Partial<Record<OutfitCollectionId, number>>;
}) {
  return (
    <div role="tablist" aria-label="Shop by category" className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {OUTFIT_COLLECTIONS.filter((collection) => collection.id !== 'all').map((collection) => {
        const selected = value === collection.id;
        return (
          <button
            key={collection.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(collection.id)}
            className={`relative shrink-0 rounded-full px-4 py-2.5 text-[12px] sm:text-[13px] font-semibold transition-colors ${selected ? 'text-white' : 'border border-[#1E1C1A]/15 text-[#6f6963] hover:border-[#1E1C1A]/45 hover:text-[#1E1C1A]'}`}
          >
            {selected && (
              <motion.span
                layoutId="outfit-collection-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-[#1E1C1A]"
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {collection.label}
              <span className={`text-[10px] tabular-nums ${selected ? 'text-[#e8c66a]' : 'text-[#9a938b]'}`}>
                {counts[collection.id] ?? 0}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
