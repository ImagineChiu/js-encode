import * as crypto from 'crypto';

// 共用祕鑰（正式環境請用 KMS/環境變數）
const SECRET = process.env.SECRET || "your-32+chars_secret_here";

console.log('SECRET', SECRET);


// 工具：明確標註參數類型和返回值類型
const b64 = (buf: Buffer): string => Buffer.from(buf).toString('base64');
const hex = (buf: Buffer): string => Buffer.from(buf).toString('hex');

/**
 *  1. AES-256-CBC 基礎加密
 *  2. PBKDF2 密鑰衍生
 *  3. 三段分割洗牌混淆
 *  4. HMAC 完整性驗證
 * @param plainObj
 */
export function encryptResponse(plainObj: any) {
    const salt = crypto.randomBytes(16);
    const iv   = crypto.randomBytes(16);

    const derived = crypto.pbkdf2Sync(SECRET, salt, 100000, 64, 'sha256');
    const encKey  = derived.subarray(0, 32);
    const macKey  = derived.subarray(32, 64);

    const plaintext = Buffer.from(JSON.stringify(plainObj), 'utf8');

    const cipher = crypto.createCipheriv('aes-256-cbc', encKey, iv);
    const ctBuf  = Buffer.concat([cipher.update(plaintext), cipher.final()]);

    // parts、perm 和 shuffled 都加上類型註解
    const parts: Buffer[] = [];
    const seg = Math.ceil(ctBuf.length / 3);
    for (let i = 0; i < 3; i++) {
        parts.push(ctBuf.subarray(i * seg, Math.min((i + 1) * seg, ctBuf.length)));
    }

    const perm: number[] = [0, 1, 2].sort(() => Math.random() - 0.5);
    const shuffled: Buffer[] = perm.map((i) => parts[i] as Buffer);
    const ctShuffled = Buffer.concat(shuffled);

    const mac = crypto
        .createHmac('sha256', macKey)
        .update(Buffer.from([1]))  // v
        .update(salt)
        .update(iv)
        .update(ctShuffled)
        .digest('hex');

    return {
        v: 1,
        salt: b64(salt),
        iv: b64(iv),
        ct: b64(ctShuffled),
        mac,
        perm,
        junk: crypto.randomBytes(7).toString('hex'),
    };
}
