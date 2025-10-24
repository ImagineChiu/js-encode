import {createReducer, on} from '@ngrx/store';

import * as MusicActions from './bgm.actions';
import {BgmState,initialMusicState} from './bgm.state';

export const bgmReducer = createReducer(
    initialMusicState,

    // Music control
    on(MusicActions.toggleMute, (state): BgmState => ({
        ...state,
        isMuted: !state.isMuted
    })),
    on(MusicActions.setMute, (state, {isMuted}): BgmState => ({
        ...state,
        isMuted
    })),
);
