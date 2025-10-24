import {NgZone} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {WalletBalanceState} from '@shared/models/sse/state';
import {tap} from 'rxjs';

import {BroadcastChannelService} from './broadcast-channel.service';

describe('BroadcastChannelService', () => {
    let ngZone: NgZone;
    let bc1: BroadcastChannelService;
    let bc2: BroadcastChannelService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [BroadcastChannelService]
        });
        ngZone = TestBed.inject(NgZone);
        bc1 = TestBed.inject(BroadcastChannelService);
        bc2 = TestBed.inject(BroadcastChannelService);
    });

    it('測試選舉機制', async () => {
        const hasLeader = await bc2.elector.hasLeader();
        if (hasLeader) {
            expect(bc1.elector.isLeader).not.toEqual(bc2.elector.isLeader);
        }
    });

    it('測試廣播收發', async () => {
        let content = 'Hello from Channel 1';
        bc2.onMessage('test', (message) => {
            expect(message).toEqual({content});
        });
        bc1.broadcastSSEMessage('test', {content});
    });

    it('測試 balance receiver', () => {
        // 建立一個 WalletBalanceState 物件
        const balanceState: WalletBalanceState = {
            data: '100',
            isLoading: false,
            isError: false
        };

        // bc2 訂閱 walletBalanceStateFromBroadcast$
        const sub = bc2.walletBalanceStateFromBroadcast$.subscribe(state => {
            if (!state.isLoading && state.data === '100') {
                expect(state).toEqual(balanceState);
                sub.unsubscribe();
            }
        });

        // bc1 廣播 balance-update 訊息
        bc1.broadcastSSEMessage(bc1.MSG_TYPE_BALANCE_UPDATE, balanceState);
    });

    it('測試 onMessage 與 offMessage', () => {
        const handler = jest.fn();
        bc1.onMessage('custom', handler);
        bc1.broadcastSSEMessage('custom', {foo: 'bar'});
        // 模擬訊息處理
        bc1['handleSSEMessage']({type: 'custom', data: {foo: 'bar'}, timestamp: Date.now(), connectionId: 'test'});
        expect(handler).toHaveBeenCalled();

        bc1.offMessage('custom');
        expect(bc1['messageHandlers'].has('custom')).toBe(false);
    });

    it('測試 handleDestroy 會清除 balance-update handler', () => {
        bc1.onMessage(bc1.MSG_TYPE_BALANCE_UPDATE, jest.fn());
        expect(bc1['messageHandlers'].has(bc1.MSG_TYPE_BALANCE_UPDATE)).toBe(true);
        bc1.handleDestroy();
        expect(bc1['messageHandlers'].has(bc1.MSG_TYPE_BALANCE_UPDATE)).toBe(false);
    });

    it('測試重選機制', () => {
        bc2.renegotiation$.pipe(
            tap(() => expect(bc2.elector.isLeader).toBe(true)
            )).subscribe();
        const renegotiationSpy = jest.spyOn(bc1.renegotiationSubject, 'next');
        bc1.handleDestroy();
        setTimeout(() => {
            expect(renegotiationSpy).toHaveBeenCalled();
        }, 200);
    });

});
