import { CATEGORY_INFO } from '../lib/config';
import type { Category } from '../types';

export default function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${CATEGORY_INFO[category].badge}`}>
      {category}
    </span>
  );
}
