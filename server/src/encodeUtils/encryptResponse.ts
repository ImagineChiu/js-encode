import * as crypto from 'crypto';

// 共用祕鑰（正式環境請用 KMS/環境變數）
const SECRET = process.env.SECRET || "your-32+chars_secret_here";

console.log('SECRET', SECRET);


// 工具：明確標註參數類型和返回值類型
const b64 = (buf: Buffer): string => Buffer.from(buf).toString('base64');
const hex = (buf: Buffer): string => Buffer.from(buf).toString('hex');

/**
 * 1. PBKDF2 密鑰衍生 - 從主密鑰衍生出加密密鑰和 MAC 密鑰
 * @param secret 主密鑰
 * @param salt 隨機鹽值
 * @returns 包含加密密鑰和 MAC 密鑰的物件
 */
function deriveKeys(secret: string, salt: Buffer): { encKey: Buffer; macKey: Buffer } {
    const derived = crypto.pbkdf2Sync(secret, salt, 100000, 64, 'sha256');
    const encKey = derived.subarray(0, 32);
    const macKey = derived.subarray(32, 64);
    return { encKey, macKey };
}

/**
 * 2. AES-256-CBC 基礎加密 - 使用 AES-256-CBC 模式加密資料
 * @param plaintext 要加密的明文資料
 * @param encKey 加密密鑰
 * @param iv 初始化向量
 * @returns 加密後的密文
 */
function encryptWithAES(plaintext: Buffer, encKey: Buffer, iv: Buffer): Buffer {
    const cipher = crypto.createCipheriv('aes-256-cbc', encKey, iv);
    return Buffer.concat([cipher.update(plaintext), cipher.final()]);
}


/**
 * 4. HMAC 完整性驗證 - 計算訊息驗證碼確保資料完整性
 * @param macKey MAC 密鑰
 * @param version 版本號
 * @param salt 鹽值
 * @param iv 初始化向量
 * @param ciphertext 密文
 * @returns HMAC 驗證碼
 */
function calculateHMAC(macKey: Buffer, version: number, salt: Buffer, iv: Buffer, ciphertext: Buffer): string {
    return crypto
        .createHmac('sha256', macKey)
        .update(Buffer.from([version]))
        .update(salt)
        .update(iv)
        .update(ciphertext)
        .digest('hex');
}

/**
 * XOR 混淆 - 使用隨機密鑰對資料進行可逆混淆
 * @param data 要混淆的資料
 * @returns 包含混淆後資料和密鑰的物件
 */
function xorObfuscate(data: Buffer): { data: Buffer; key: Buffer } {
    const key = crypto.randomBytes(16); // 固定16字節密鑰
    const obfuscated = Buffer.from(data.map((byte, i) => byte ^ key[i % 16]!));
    return { data: obfuscated, key };
}

/**
 * 完整的加密響應函數 - 帶 XOR 混淆的 JWT 風格格式
 * @param plainObj 要加密的原始物件
 * @returns JWT風格的加密字串: salt.iv.ciphertext.xorKey.mac
 */
export function encryptResponse(plainObj: any) {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(16);

    // 1. PBKDF2 密鑰衍生
    const { encKey, macKey } = deriveKeys(SECRET, salt);

    // JSON 序列化
    const plaintext = Buffer.from(JSON.stringify(plainObj), 'utf8');

    // 2. AES-256-CBC 基礎加密
    const ciphertext = encryptWithAES(plaintext, encKey, iv);

    // 3. XOR 混淆
    const { data: obfuscatedCiphertext, key: xorKey } = xorObfuscate(ciphertext);

    // 4. HMAC 完整性驗證（包含 XOR 密鑰）
    const mac = crypto
        .createHmac('sha256', macKey)
        .update(salt)
        .update(iv)
        .update(obfuscatedCiphertext)
        .update(xorKey)
        .digest('hex');

    // 返回 JWT 風格的點分隔格式: salt.iv.ciphertext.xorKey.mac
    return `${b64(salt)}.${b64(iv)}.${b64(obfuscatedCiphertext)}.${b64(xorKey)}.${mac}`;
}
