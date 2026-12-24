import { Share } from 'react-native';

import { shareText } from './shareText';

describe('shareText', () => {
  it('apre il pannello con messaggio e titolo', async () => {
    const spy = jest
      .spyOn(Share, 'share')
      .mockResolvedValueOnce({ action: Share.sharedAction, activityType: undefined });
    await expect(shareText('ciao', 'Carta Coop')).resolves.toBe('shared');
    expect(spy).toHaveBeenCalledWith(
      { message: 'ciao' },
      { dialogTitle: 'Carta Coop', subject: 'Carta Coop' },
    );
  });

  it('riconosce la chiusura del pannello (iOS)', async () => {
    jest
      .spyOn(Share, 'share')
      .mockResolvedValueOnce({ action: Share.dismissedAction, activityType: undefined });
    await expect(shareText('ciao', 'Carta')).resolves.toBe('dismissed');
  });
});
