/* ============================================================================
 * Home — data source binding
 * ----------------------------------------------------------------------------
 * Imported as "@/lib/home/data" by the server page, which reads the `live`
 * and `force` switches and builds one source per request, and by the client
 * islands that subscribe to live topics, which build theirs from the same
 * options passed down as props. There is no shared instance: a source built
 * without the page's options would ignore its switches.
 *
 * This is the only module outside `./mock` that pulls the fixtures in. The
 * real API replaces the binding here, not the call sites.
 * ==========================================================================*/

import { createMockHomeDataSource, type MockHomeOptions } from "./mock";
import type { HomeDataSource } from "./source";

export type HomeDataOptions = MockHomeOptions;
export type { MockForcedState as HomeForcedState } from "./mock";

/** Build a data source with explicit options. */
export function createHomeDataSource(options: HomeDataOptions): HomeDataSource {
  return createMockHomeDataSource(options);
}
