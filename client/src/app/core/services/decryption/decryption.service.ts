import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

/**
 * 解密结果接口
 */
export interface DecryptionResult {
    success: boolean;
    data?: any;
    error?: string;
    logs?: string[];
}

/**
 * 加密组件接口
 */
interface EncryptedComponents {
    salt: CryptoJS.lib.WordArray;
    iv: CryptoJS.lib.WordArray;
    ct: CryptoJS.lib.WordArray;
    xorKey: CryptoJS.lib.WordArray;
    mac: string;
}

/**
 * 解密密钥接口
 */
interface DerivedKeys {
    encKey: CryptoJS.lib.WordArray;
    macKey: CryptoJS.lib.WordArray;
}

/**
 * 解密服务
 * 提供基于 JWT 风格格式的加密数据解密功能
 */
@Injectable({
    providedIn: 'root'
})
export class DecryptionService {
    private readonly DEFAULT_SECRET = 'your-32+chars_secret_here';
    private logs: string[] = [];

    /**
     * 添加日志
     */
    private log(message: string): void {
        this.logs.push(message);
        console.log(message);
    }

    /**
     * 清空日志
     */
    private clearLogs(): void {
        this.logs = [];
    }

    /**
     * 1. 解析 JWT 风格格式 - 将点分隔字符串解析为各个组件
     * @param encryptedToken 加密的 token
     * @returns 包含各个组件的对象
     */
    private parseEncryptedToken(encryptedToken: string): EncryptedComponents {
        const parts = encryptedToken.split('.');
        if (parts.length !== 5) {
            throw new Error('无效的加密格式，应为 salt.iv.ciphertext.xorKey.mac');
        }

        const [salt, iv, ct, xorKey, mac] = parts;
        this.log(`加密参数: saltLen=${salt.length}, ivLen=${iv.length}, ctLen=${ct.length}, xorKeyLen=${xorKey.length}, macLen=${mac.length}`);

        return {
            salt: CryptoJS.enc.Base64.parse(salt),
            iv: CryptoJS.enc.Base64.parse(iv),
            ct: CryptoJS.enc.Base64.parse(ct),
            xorKey: CryptoJS.enc.Base64.parse(xorKey),
            mac
        };
    }

    /**
     * 2. PBKDF2 密钥衍生 - 从主密钥和盐值衍生加密密钥
     * @param saltBytes 盐值
     * @param secret 主密钥
     * @returns 包含加密密钥和 MAC 密钥
     */
    private deriveKeys(saltBytes: CryptoJS.lib.WordArray, secret: string): DerivedKeys {
        const derived = CryptoJS.PBKDF2(secret, saltBytes, {
            keySize: 512 / 32,  // 64 bytes
            iterations: 100000,
            hasher: CryptoJS.algo.SHA256
        });

        return {
            encKey: CryptoJS.lib.WordArray.create(derived.words.slice(0, 8)),
            macKey: CryptoJS.lib.WordArray.create(derived.words.slice(8, 16))
        };
    }

    /**
     * 3. HMAC 验证 - 验证数据完整性
     * @param components 所有组件
     * @param macKey MAC 密钥
     * @returns 验证是否通过
     */
    private verifyHMAC(components: EncryptedComponents, macKey: CryptoJS.lib.WordArray): boolean {
        const { salt, iv, ct, xorKey, mac } = components;
        const macData = salt.clone().concat(iv).concat(ct).concat(xorKey);
        const calculatedMac = CryptoJS.HmacSHA256(macData, macKey).toString();

        this.log(`MAC验证 - 期望: ${mac}`);
        this.log(`计算: ${calculatedMac}`);

        if (calculatedMac !== mac) {
            this.log('MAC验证失败，但继续尝试解密...');
            return false;
        }
        return true;
    }

    /**
     * 4. XOR 反混淆 - 还原被混淆的密文
     * @param ctBytes 混淆后的密文
     * @param xorKeyBytes XOR 密钥
     * @returns 还原后的密文
     */
    private xorDeobfuscate(ctBytes: CryptoJS.lib.WordArray, xorKeyBytes: CryptoJS.lib.WordArray): CryptoJS.lib.WordArray {
        const ctArray: number[] = [];
        for (let i = 0; i < ctBytes.sigBytes; i++) {
            ctArray.push((ctBytes.words[Math.floor(i / 4)] >>> (24 - (i % 4) * 8)) & 0xFF);
        }

        const xorKeyArray: number[] = [];
        for (let i = 0; i < xorKeyBytes.sigBytes; i++) {
            xorKeyArray.push((xorKeyBytes.words[Math.floor(i / 4)] >>> (24 - (i % 4) * 8)) & 0xFF);
        }

        const deobfuscatedCt = ctArray.map((byte, i) => byte ^ xorKeyArray[i % xorKeyArray.length]);

        const words: number[] = [];
        deobfuscatedCt.forEach((byte, i) => {
            const wordIndex = Math.floor(i / 4);
            if (!words[wordIndex]) words[wordIndex] = 0;
            words[wordIndex] |= byte << (24 - (i % 4) * 8);
        });

        return CryptoJS.lib.WordArray.create(words, deobfuscatedCt.length);
    }

    /**
     * 5. AES 解密 - 解密还原后的密文
     * @param ciphertext 密文
     * @param encKey 加密密钥
     * @param iv 初始化向量
     * @returns 解密后的 JSON 字符串
     */
    private decryptAES(ciphertext: CryptoJS.lib.WordArray, encKey: CryptoJS.lib.WordArray, iv: CryptoJS.lib.WordArray): string {
        const decrypted = CryptoJS.AES.decrypt(
            { ciphertext } as any,
            encKey,
            {
                iv,
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7
            }
        );

        if (decrypted.sigBytes <= 0) {
            throw new Error('解密结果为空');
        }

        const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
        this.log(`解密后的文本前100字符: ${decryptedText.substring(0, 100)}`);

        if (!decryptedText || decryptedText.length === 0) {
            throw new Error('解密结果为空字符串');
        }

        return decryptedText;
    }

    /**
     * 主解密函数 - 整合所有解密步骤
     * @param encryptedToken 加密的 token
     * @param secret 密钥（可选，默认使用预设密钥）
     * @returns 解密结果
     */
    decrypt(encryptedToken: string, secret?: string): DecryptionResult {
        this.clearLogs();
        const secretKey = secret || this.DEFAULT_SECRET;

        try {
            this.log('开始解密...');

            // 1. 解析 JWT 风格格式
            this.log('步骤 1: 解析 JWT 风格格式');
            const components = this.parseEncryptedToken(encryptedToken);

            // 2. PBKDF2 密钥衍生
            this.log('步骤 2: PBKDF2 密钥衍生');
            const keys = this.deriveKeys(components.salt, secretKey);

            // 3. HMAC 验证
            this.log('步骤 3: HMAC 验证');
            this.verifyHMAC(components, keys.macKey);

            // 4. XOR 反混淆
            this.log('步骤 4: XOR 反混淆');
            const deobfuscatedCiphertext = this.xorDeobfuscate(components.ct, components.xorKey);
            this.log(`准备解密，密文字节数: ${deobfuscatedCiphertext.sigBytes}`);

            // 5. AES 解密
            this.log('步骤 5: AES 解密');
            const decryptedText = this.decryptAES(deobfuscatedCiphertext, keys.encKey, components.iv);

            // 解析 JSON
            const data = JSON.parse(decryptedText);
            this.log('✅ 解密成功');

            return {
                success: true,
                data,
                logs: [...this.logs]
            };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.log(`❌ 解密失败: ${errorMessage}`);
            console.error('详细错误:', error);

            return {
                success: false,
                error: errorMessage,
                logs: [...this.logs]
            };
        }
    }

    /**
     * 解密 Base64 编码的加密数据
     * @param base64Data Base64 编码的数据
     * @param secret 密钥（可选）
     * @returns 解密结果
     */
    decryptBase64(base64Data: string, secret?: string): DecryptionResult {
        try {
            // 如果输入已经是 JWT 风格的格式（包含点分隔），直接解密
            if (base64Data.includes('.')) {
                return this.decrypt(base64Data, secret);
            }

            // 否则，假设整个字符串是 Base64 编码的
            const decoded = atob(base64Data);
            return this.decrypt(decoded, secret);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return {
                success: false,
                error: `Base64 解码失败: ${errorMessage}`,
                logs: []
            };
        }
    }
}
