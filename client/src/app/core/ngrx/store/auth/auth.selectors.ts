import {createFeatureSelector, createSelector} from '@ngrx/store';

import {AuthState} from './auth.state';

// Feature selector
export const selectAuthState = createFeatureSelector<AuthState>('auth');


/**
 * 取得玩家帳號資訊
 */
export const selectMemberInfoAccount = createSelector(
    selectAuthState,
    (state) => {
        return {
            account: state.account,
            currency: state.currency,
            avatarNumber: state.avatarNumber,
        };
    },
);


/**
 * 取得首頁網址
 */
export const selectHomeUrl = createSelector(
    selectAuthState,
    (state) => state.homeUrl,
);

/**
 * 取得遊戲伺服器域名
 */
export const selectAssignLine = createSelector(
    selectAuthState,
    (state) => state.assignLine,
);


// 組合 selectors Sample
// export const selectUserInfo = createSelector(
//     selectAccount,
//     selectAvatarNumber,
//     (account, avatarNumber) => ({account, avatarNumber})
// );
