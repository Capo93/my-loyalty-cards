/** Sul web il browser non permette di cambiare la luminosità dello schermo: stub. */
export const brightness = {
  isAvailable: async () => false,
  get: async () => 1,
  set: async (_value: number) => {},
};
