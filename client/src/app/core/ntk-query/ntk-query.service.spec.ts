/**
 * Jest 測試 - NtkQueryService 的緩存行為
 * 驗證 RTK Query 風格的緩存實現
 */

import {TestBed} from '@angular/core/testing';
import {ApiQueryService} from '@core/ntk-query/api-query.service';

import {NtkQueryService} from './ntk-query.service';

describe('NtkQueryService Cache Behavior', () => {
    let service: NtkQueryService;
    let mockApiQueryService: jest.Mocked<ApiQueryService>;

    beforeEach(() => {
        const mockApi = {
            executeQueryForNtk: jest.fn(),
            executeMutation: jest.fn(),
            clearAllCache: jest.fn(),
            clearQueryCache: jest.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                NtkQueryService,
                {provide: ApiQueryService, useValue: mockApi}
            ]
        });

        service = TestBed.inject(NtkQueryService);
        mockApiQueryService = TestBed.inject(ApiQueryService) as jest.Mocked<ApiQueryService>;
    });

    describe('Query Cache Key Generation', () => {
        it('should generate identical cache keys for same parameters', () => {
            const params = {page: 1, size: 10};

            // @ts-ignore - 訪問私有方法進行測試
            const queryKey1 = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST', params);
            // @ts-ignore
            const queryKey2 = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST', params);

            expect(queryKey1).toBe(queryKey2);
            expect(queryKey1).toBe('POST_LIVE_REPLAY_GET_REPLAY_LIST({"page":1,"size":10})');
        });

        it('should generate different cache keys for different parameters', () => {
            const params1 = {page: 1, size: 10};
            const params2 = {page: 2, size: 10};

            // @ts-ignore
            const queryKey1 = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST', params1);
            // @ts-ignore
            const queryKey2 = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST', params2);

            expect(queryKey1).not.toBe(queryKey2);
            expect(queryKey1).toBe('POST_LIVE_REPLAY_GET_REPLAY_LIST({"page":1,"size":10})');
            expect(queryKey2).toBe('POST_LIVE_REPLAY_GET_REPLAY_LIST({"page":2,"size":10})');
        });

        it('should generate cache key with empty object for no parameters', () => {
            // @ts-ignore
            const queryKey = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST');

            expect(queryKey).toBe('POST_LIVE_REPLAY_GET_REPLAY_LIST({})');
        });

        it('should sort parameters to ensure consistent cache keys', () => {
            const params1 = {size: 10, page: 1};
            const params2 = {page: 1, size: 10};

            // @ts-ignore
            const queryKey1 = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST', params1);
            // @ts-ignore
            const queryKey2 = service.generateQueryCacheKey('POST_LIVE_REPLAY_GET_REPLAY_LIST', params2);

            expect(queryKey1).toBe(queryKey2);
            expect(queryKey1).toBe('POST_LIVE_REPLAY_GET_REPLAY_LIST({"page":1,"size":10})');
        });
    });

    describe('Mutation Cache Key Generation', () => {
        it('should generate unique cache keys for mutations', () => {
            // @ts-ignore
            const mutationKey1 = service.generateMutationCacheKey('postManagerAdminAdminRefreshToken');
            // @ts-ignore
            const mutationKey2 = service.generateMutationCacheKey('postManagerAdminAdminRefreshToken');

            expect(mutationKey1).not.toBe(mutationKey2);
            expect(mutationKey1).toMatch(/^postManagerAdminAdminRefreshToken [a-z0-9]+$/);
            expect(mutationKey2).toMatch(/^postManagerAdminAdminRefreshToken [a-z0-9]+$/);
        });

        it('should include method name in mutation cache key', () => {
            const methodName = 'postManagerPersonalUpdate';

            // @ts-ignore
            const mutationKey = service.generateMutationCacheKey(methodName);

            expect(mutationKey).toMatch(new RegExp(`^${methodName} [a-z0-9]+$`));
        });
    });

    describe('Cache Key Format Compliance', () => {
        it('should follow RTK Query format for queries', () => {
            const params = {variables: {body: {}}};

            // @ts-ignore
            const queryKey = service.generateQueryCacheKey('postManagerPersonalReadPersonal', params);

            // 應該類似：postManagerPersonalReadPersonal({"variables":{"body":{}}})
            expect(queryKey).toMatch(/^postManagerPersonalReadPersonal\(\{.*\}\)$/);
        });

        it('should follow RTK Query format for mutations', () => {
            // @ts-ignore
            const mutationKey = service.generateMutationCacheKey('postManagerAdminAdminRefreshToken');

            // 應該類似：postManagerAdminAdminRefreshToken jiZpahU4lpGEXhqSWFHzC
            expect(mutationKey).toMatch(/^postManagerAdminAdminRefreshToken [a-z0-9]+$/);
        });
    });

    describe('Mutation Functionality', () => {
        it('should generate mutation key with random ID only', () => {
            const mockMutationFn = jest.fn().mockReturnValue(new (require('rxjs')).Observable());
            const options = {
                mutationFn: mockMutationFn,
                endpointName: 'postLiveGameEnterLiveGame'
            };

            // @ts-ignore
            const mutationKey = service.generateMutationKey(options);

            // Key 應該只是隨機ID，不包含 endpointName
            expect(mutationKey).toMatch(/^[a-z0-9]+$/);
            expect(mutationKey.length).toBeGreaterThan(5);
            expect(mutationKey).not.toContain('postLiveGameEnterLiveGame');
        });

        it('should extract mutation name from function body when no endpointName provided', () => {
            const mockMutationFn = function(args: any) {
                // Simulating: return this.apiService.postLiveGameEnterOtherGameUrl(args);
                return new (require('rxjs')).Observable();
            };
            // Manually set the toString to match the expected pattern
            mockMutationFn.toString = () => 'function(args) { return this.apiService.postLiveGameEnterOtherGameUrl(args); }';

            const options = {
                mutationFn: mockMutationFn
            };

            // @ts-ignore - 測試 extractMutationNameFromFunction 方法
            const extractedName = service.extractMutationNameFromFunction(mockMutationFn);

            expect(extractedName).toBe('postLiveGameEnterOtherGameUrl');
        });

        it('should fallback to unknownMutation when no name can be extracted', () => {
            const mockMutationFn = jest.fn().mockReturnValue(new (require('rxjs')).Observable());

            // @ts-ignore - 測試 extractMutationNameFromFunction 方法
            const extractedName = service.extractMutationNameFromFunction(mockMutationFn);

            expect(extractedName).toBeNull();
        });

        it('should call apiQueryService.executeMutation when mutate is called', () => {
            const mockMutationFn = jest.fn().mockReturnValue(new (require('rxjs')).Observable());
            const mockExecuteMutation = jest.fn().mockReturnValue(new (require('rxjs')).Observable());
            mockApiQueryService.executeMutation = mockExecuteMutation;

            const options = {
                mutationFn: mockMutationFn,
                endpointName: 'testEndpoint'
            };

            const mutationResponse = service.mutation(options);
            const args = {test: 'data'};
            mutationResponse.mutate(args);

            expect(mockExecuteMutation).toHaveBeenCalledWith(
                expect.stringMatching(/^[a-z0-9]+$/), // 隨機ID格式
                expect.any(Function),
                'testEndpoint' // endpointName 作為第三個參數
            );
        });

        it('should correctly pass endpointName to executeMutation', () => {
            const mockMutationFn = jest.fn().mockReturnValue(new (require('rxjs')).Observable());
            const mockExecuteMutation = jest.fn().mockReturnValue(new (require('rxjs')).Observable());
            mockApiQueryService.executeMutation = mockExecuteMutation;

            const options = {
                mutationFn: mockMutationFn,
                endpointName: 'postLiveGameEnterLiveGame'
            };

            const mutationResponse = service.mutation(options);
            const args = {test: 'data'};
            mutationResponse.mutate(args);

            // 驗證第三個參數是正確的 endpointName
            const calls = mockExecuteMutation.mock.calls;
            expect(calls[0][2]).toBe('postLiveGameEnterLiveGame');
        });
    });
});
