import {inject, Injectable, NgZone} from '@angular/core';
import {WalletBalanceState} from '@shared/models/sse/state';
import {BroadcastChannel, createLeaderElection, LeaderElector} from 'broadcast-channel';
import {BehaviorSubject, concatMap, filter, from, map, Observable, of, Subject, switchMap, take, takeUntil, takeWhile, tap} from 'rxjs';


type SSEMessage = {
    type: string,
    data?: any,
    timestamp: number,
    connectionId: string,
}

@Injectable({
    providedIn: 'root'
})
export class BroadcastChannelService {
    private _channel: BroadcastChannel<SSEMessage>;
    readonly MSG_TYPE_BALANCE_UPDATE = 'balance-update';

    get rawChannel() {
        return this._channel;
    }
    private _elector: LeaderElector; // Leader Election 實例
    get elector() {
        return this._elector;
    }
    private connectionId: string;
    private isPrimary: boolean = false;
    private messageHandlers: Map<string, (message: SSEMessage) => void> = new Map();

    private destroySubject = new Subject();
    destroy$ = this.destroySubject.asObservable();

    // 重新選舉的 Observable
    readonly renegotiationSubject = new Subject<void>();
    renegotiation$: Observable<void> = this.renegotiationSubject.asObservable().pipe(
        takeUntil(this.destroy$)
    );

    private hasLeaderBehaviorSubject = new BehaviorSubject<boolean>(false);
    hasLeader$: Observable<boolean> = this.hasLeaderBehaviorSubject.asObservable().pipe(
        takeUntil(this.destroy$),
    );

    private walletBalanceStateFromBroadcastSubject = new BehaviorSubject<WalletBalanceState>({
        data: '0',
        isLoading: true,
        isError: false
    });
    walletBalanceStateFromBroadcast$ = this.walletBalanceStateFromBroadcastSubject.asObservable().pipe(
        takeUntil(this.destroy$),
    );

    private ngZone = inject(NgZone);

    constructor() {
        this._channel = new BroadcastChannel('sse-connection');
        this.connectionId = this.generateConnectionId();
        this._elector = createLeaderElection(this._channel, {
            fallbackInterval: 2000, // optional configuration for how often will renegotiation for leader occur
            responseTime: 1000, // optional configuration for how long will instances have to respond
        });

        this.setupLeaderElection();
        this.setupNegotiation();
        this.setupBalanceReceiver();
        this.setupMessageHandler();
    }

    private setupLeaderElection() {
        from(this._elector.hasLeader()).pipe(
            filter(hasLeader => !hasLeader),
            /**
             * https://github.com/pubkey/broadcast-channel/blob/master/test/integration.test.js#L693
             * 套件整合測試內案例支持 awaitLeadership 後 hasLeader 可以保證準確
             */
            concatMap(() => this.elector.awaitLeadership()),
            concatMap(() => this.elector.hasLeader()),
            tap((hasLeader) => {
                this.hasLeaderBehaviorSubject.next(hasLeader);
            }),
        ).subscribe();
    }

    private setupNegotiation() {
        this.hasLeader$.pipe(
            filter(hasLeader => !hasLeader),
            concatMap(() => this._elector.awaitLeadership()),
            tap(() => console.log('renegotiation done, now this tab isLeader:', this.elector.isLeader)),
            tap(() => this.renegotiationSubject.next()),
        ).subscribe();
    }

    setupBalanceReceiver() {
        this.hasLeader$.pipe(
            tap(_ => {
                if (this.elector.isLeader) {
                    return;
                }
                // 非 leader 時透過廣播接收餘額更新
                this.onMessage(this.MSG_TYPE_BALANCE_UPDATE, ({data}) => {
                    this.ngZone.run(() => {
                        console.log('receive leader balance update', data);
                        this.walletBalanceStateFromBroadcastSubject.next(data);
                    });
                });
            })
        ).subscribe();
    }

    private setupMessageHandler() {
        this._channel.onmessage = (message: SSEMessage) => {
            if ('type' in message) {
                this.handleSSEMessage(message as SSEMessage);
            }
        };
    }

    private handleSSEMessage(message: SSEMessage) {
        // 處理 SSE 訊息
        const handler = this.messageHandlers.get(message.type);
        if (handler) {
            handler(message);
        }
    }

    private generateConnectionId(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    handleDestroy() {
        this.destroySubject.next(null);
        if (this._elector.isLeader) {
            this.hasLeaderBehaviorSubject.next(false);
        }

        if (this.messageHandlers.has(this.MSG_TYPE_BALANCE_UPDATE)) {
            this.offMessage(this.MSG_TYPE_BALANCE_UPDATE);
        }
    }
    /**
     * 註冊訊息處理器
     */
    onMessage(type: string, handler: (message: SSEMessage) => void) {
        this.messageHandlers.set(type, handler);
    }

    /**
     * 移除訊息處理器
     */
    offMessage(type: string) {
        this.messageHandlers.delete(type);
    }

    /**
     * 廣播 SSE 訊息
     */
    broadcastSSEMessage(type: SSEMessage['type'], data?: any) {
        const message: SSEMessage = {
            type,
            data,
            timestamp: Date.now(),
            connectionId: this.connectionId
        };
        this._channel.postMessage(message);
    }


}
