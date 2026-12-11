/// <reference types="jest" />
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock(
  'react-native-safe-area-context',
  // jest.mock viene spostato in cima al file: nella factory si può usare solo require().
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  () => require('react-native-safe-area-context/jest/mock').default,
);
