import { PasteSharedCardScreen } from '@/features/share/screens/PasteSharedCardScreen';

import { BrandDetailScreen } from './screens/BrandDetailScreen';
import { CardOverlayScreen } from './screens/CardOverlayScreen';
import { ChooseBrandScreen } from './screens/ChooseBrandScreen';
import { EditCardScreen } from './screens/EditCardScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ManualEntryScreen } from './screens/ManualEntryScreen';
import { NewBrandScreen } from './screens/NewBrandScreen';

/** Rotte per renderRouter: stesse schermate di app/, senza il layout (font e splash). */
export const TEST_ROUTES = {
  index: HomeScreen,
  'brand/[brandId]': BrandDetailScreen,
  'card/[cardId]': CardOverlayScreen,
  'edit/[cardId]': EditCardScreen,
  'add/index': ChooseBrandScreen,
  'add/new-brand': NewBrandScreen,
  'add/manual': ManualEntryScreen,
  'add/paste': PasteSharedCardScreen,
};
