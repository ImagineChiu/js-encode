/**
 * 嘗試透過父視窗進行跳轉，若失敗則在當前視窗跳轉。
 *
 * @param url 目標網址
 */
export function redirectToUrlWithParentFallback(url: string): void {
    try {
        window.parent.location.href = url;
    } catch (error) {
        window.location.replace(url);
    }
}
