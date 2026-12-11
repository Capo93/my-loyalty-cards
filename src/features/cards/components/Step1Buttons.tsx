import { Button } from '@/components/Button';

import type { Step2Mode } from '../hooks/useGoToStep2';

/** Ogni ingresso del passo 1 termina con gli stessi due bottoni verso il passo 2. */
export function Step1Buttons({ onNext }: { onNext: (mode: Step2Mode) => void }) {
  return (
    <>
      <Button label="Scansiona" icon="scan" onPress={() => onNext('scan')} />
      <Button label="A mano" icon="keyboard" variant="secondary" onPress={() => onNext('manual')} />
    </>
  );
}
