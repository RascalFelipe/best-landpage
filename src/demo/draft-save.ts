import {DraftSave as SystemDraftSave} from '@/modules/world/runtime/draft-save';
import type {WorldGraph} from '@/modules/world/domain/world-types';
import {rememberGraph} from './track-data';

// The public demo previews both roles in one browser tab. Keep the native
// editor's explicit Save, validation and undo lifecycle while sharing each edit.
export class DraftSave<T extends WorldGraph> extends SystemDraftSave<T> {
  private opened=false;
  override change(value:T) {
    super.change(value);
    // The editor's first call initializes its queue with the opening draft.
    rememberGraph(value,this.opened);
    this.opened=true;
  }
}
