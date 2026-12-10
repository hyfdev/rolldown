import { defineTest } from 'rolldown-tests';
import { expect } from 'vitest';

const styleModuleId = '\0styles.module.css';

export default defineTest({
  config: {
    plugins: [
      {
        name: 'style-module',
        resolveId(source) {
          if (source === 'styles.module.css') return styleModuleId;
        },
        load(id) {
          if (id === styleModuleId) {
            return {
              code: 'export const active = "_active_113ju_1";',
              moduleType: 'js',
              moduleSideEffects: false,
            };
          }
        },
      },
    ],
  },
  afterTest(output) {
    const entry = output.output
      .filter((item) => item.type === 'chunk')
      .find((chunk) => chunk.isEntry);
    expect(entry?.moduleIds).toContain(styleModuleId);
  },
});
