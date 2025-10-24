import {getProtocolDomain} from '@codestacks/js-utils/uri';

/**
 * 去除雙斜線但不包含 ://
 * @param url
 */
export function removeSlashes(url: string) {
    const domain = getProtocolDomain(url)
        .replace(/\/+$/, '');  // 去除結尾的斜線

    const path = url.replace(domain, '')
        .replace(/\/\//g, '/')
        .replace(/^\//, ''); // 去除開頭的斜線

    return `${domain}/${path}`;
}
