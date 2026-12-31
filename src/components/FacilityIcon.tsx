import { Mark } from './marks';

// Facility icons are stored as short KEYS (chosen in the admin panel).
// Legacy emoji values map to the same hand-drawn marks.
const KEYS: Record<string, string> = {
  school: 'school', sports: 'sports', science: 'science', lab: 'lab',
  innovation: 'innovation', vocational: 'vocational', computer: 'computer',
  library: 'library', arts: 'arts', music: 'music',
  '🏫': 'school', '🏃': 'sports', '⚽': 'sports', '🔬': 'lab', '🧪': 'science',
  '🚀': 'innovation', '🛠️': 'vocational', '🛠': 'vocational', '💻': 'computer',
  '🖥️': 'computer', '🖥': 'computer', '📚': 'library', '🎭': 'arts', '🎵': 'music',
};

export const FACILITY_ICON_KEYS = Object.keys(KEYS).filter((k) => /^[a-z]+$/.test(k));

export default function FacilityIcon({
  icon,
  className = 'w-8 h-8',
}: {
  icon?: string | null;
  className?: string;
}) {
  return <Mark name={KEYS[(icon || '').trim()] || 'school'} className={className} />;
}
