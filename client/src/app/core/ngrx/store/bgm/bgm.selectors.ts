import {createSelector} from '@ngrx/store';

import {RootState} from '../index';
import {BgmState} from './bgm.state';

// Feature selector
export const selectBgmState = (state: RootState): BgmState => state.bgm;

// Basic selectors
export const selectIsMuted = createSelector(
    selectBgmState,
    (bgmState) => bgmState.isMuted
);

export const selectBgmControlState = createSelector(
    selectBgmState,
    (bgmState) => ({
        isMuted: bgmState.isMuted,
    })
);
