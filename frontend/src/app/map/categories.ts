import {
  Castle,
  Church,
  Drama,
  GraduationCap,
  Landmark,
  TrainFront,
  Trees,
  type IconNode,
} from 'lucide';
import type { Category } from '../models/place';

/** Primary category cue (colour only reinforces it). See docs/design/pictograms.md. */
export const CATEGORY_ICON: Record<Category, IconNode> = {
  history: Castle,
  religion: Church,
  museum: Landmark,
  nature: Trees,
  education: GraduationCap,
  transport: TrainFront,
  culture: Drama,
};
