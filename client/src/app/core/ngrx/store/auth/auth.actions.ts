import {createAction, props} from '@ngrx/store';

// Check-in 相關 Actions
export const authStartCheckIn = createAction('[Auth] Start Check In');
export const authCheckInSuccess = createAction(
    '[Auth] Check In Success',
    props<{
        account: string,
        currency: string,
        avatarNumber: number,
        homeUrl?: string,
        assignLine?: string,
    }>()
);
export const authCheckInFailure = createAction(
    '[Auth] Check In Failure',
    props<{ error: string }>()
);

// 登出 Action
export const logout = createAction('[Auth] Logout');

// 重設狀態 Action
export const resetAuthState = createAction('[Auth] Reset Auth State');
