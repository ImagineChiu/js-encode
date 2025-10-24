import {createAction, props} from '@ngrx/store';

// Bgm control actions
export const toggleMute = createAction('[Bgm] Toggle Mute');
export const setMute = createAction(
    '[Bgm] Set Mute',
    props<{ isMuted: boolean }>()
);
