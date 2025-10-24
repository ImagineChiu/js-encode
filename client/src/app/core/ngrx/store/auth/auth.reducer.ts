import {createReducer, on} from '@ngrx/store';

import * as AuthActions from './auth.actions';
import {AuthState, initialAuthState} from './auth.state';

export const authReducer = createReducer(
    initialAuthState,

    // Check-in 相關
    on(AuthActions.authStartCheckIn, (state) => ({
        ...state,
        isCheckedIn: false,
    })),

    on(AuthActions.authCheckInSuccess, (state, payload) => ({
        ...state,
        isCheckedIn: true,
        account: payload.account,
        currency: payload.currency,
        avatarNumber: payload.avatarNumber,
        homeUrl: payload.homeUrl,
        assignLine: payload.assignLine,
    })),

    on(AuthActions.authCheckInFailure, (state) => ({
        ...state,
        isCheckedIn: false,
        account: null,
        currency: null,
        avatarNumber: null,
        homeUrl: undefined,
        assignLine: undefined,
    })),

    // 登出
    on(AuthActions.logout, (state) => ({
        ...state,
        isCheckedIn: false,
        account: null,
        currency: null,
        avatarNumber: null,
        homeUrl: undefined,
        assignLine: undefined,
    })),

    // 重設狀態
    on(AuthActions.resetAuthState, () => ({
        ...initialAuthState,
    }))
);
