import { TestResultItem } from '../types';
import { POLYGLOT_PRESETS } from './presets';
import { getSampleForType } from './sampleGenerators';
import { executeForge } from './strategies';

export async function runAutomatedTests(
  onProgress?: (completed: number, total: number, currentItem: TestResultItem) => void
): Promise<TestResultItem[]> {
  const results: TestResultItem[] = [];
  const total = POLYGLOT_PRESETS.length;

  for (let i = 0; i < total; i++) {
    const preset = POLYGLOT_PRESETS[i];
    const startTime = performance.now();

    try {
      // 1. Generate sample A
      const fileABytes = await getSampleForType(
        preset.fileAConfig.sampleType,
        preset.fileAConfig.defaultSampleName
      );

      // 2. Generate sample B
      const fileBBytes = await getSampleForType(
        preset.fileBConfig.sampleType,
        preset.fileBConfig.defaultSampleName
      );

      // 3. Execute Forge
      const forged = await executeForge(
        preset,
        fileABytes,
        fileBBytes,
        preset.defaultPayloadText
      );

      // 4. Verify buffer integrity
      if (!forged.buffer || forged.size === 0) {
        throw new Error('Forged output buffer is empty or undefined');
      }

      if (forged.regions.length === 0) {
        throw new Error('Byte region layout map was not generated');
      }

      if (!forged.hashSha256 || forged.hashSha256 === 'unavailable') {
        throw new Error('Cryptographic hash calculation failed');
      }

      const durationMs = Math.round(performance.now() - startTime);
      const itemResult: TestResultItem = {
        id: `test_${preset.id}`,
        presetId: preset.id,
        name: preset.name,
        success: true,
        message: `Verified (${forged.size.toLocaleString()} bytes, SHA-256: ${forged.hashSha256.slice(0, 8)}...)`,
        details: `Strategy: ${preset.strategy} | Format A: ${preset.formatA} (${preset.extA}) | Format B: ${preset.formatB} (${preset.extB}) | Regions: ${forged.regions.length}`,
        durationMs,
      };

      results.push(itemResult);
      if (onProgress) {
        onProgress(i + 1, total, itemResult);
      }
    } catch (err: unknown) {
      const durationMs = Math.round(performance.now() - startTime);
      const errorMessage = err instanceof Error ? err.message : String(err);
      const itemResult: TestResultItem = {
        id: `test_${preset.id}`,
        presetId: preset.id,
        name: preset.name,
        success: false,
        message: `Failed: ${errorMessage}`,
        details: String(err),
        durationMs,
      };

      results.push(itemResult);
      if (onProgress) {
        onProgress(i + 1, total, itemResult);
      }
    }
  }

  return results;
}
