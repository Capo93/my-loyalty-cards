import { encodeQr } from './qr';

describe('encodeQr', () => {
  it('genera una matrice quadrata con i pattern di posizione', () => {
    const { size, modules } = encodeQr('8012345674821');
    expect(size).toBeGreaterThanOrEqual(21);
    expect(modules).toHaveLength(size * size);
    // Angolo in alto a sinistra: bordo scuro del finder pattern.
    expect(modules.slice(0, 7).every(Boolean)).toBe(true);
  });
});
