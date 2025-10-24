// Apifox 後處理腳本 - 分方法解密
const CryptoJS = require('crypto-js');

// 配置 - 需要與服務端一致
const SECRET = "your-32+chars_secret_here";

/**
 * 1. 解析 JWT 風格格式 - 將點分隔字串解析為各個組件
 * @param {string} encryptedToken
 * @returns {Object} 包含各個組件的物件
 */
function parseEncryptedToken(encryptedToken) {
    const parts = encryptedToken.split('.');
    if (parts.length !== 5) {
        throw new Error('無效的加密格式，應為 salt.iv.ciphertext.xorKey.mac');
    }

    const [salt, iv, ct, xorKey, mac] = parts;
    console.log('加密參數:', { saltLen: salt.length, ivLen: iv.length, ctLen: ct.length, xorKeyLen: xorKey.length, macLen: mac.length });

    return {
        salt: CryptoJS.enc.Base64.parse(salt),
        iv: CryptoJS.enc.Base64.parse(iv),
        ct: CryptoJS.enc.Base64.parse(ct),
        xorKey: CryptoJS.enc.Base64.parse(xorKey),
        mac
    };
}

/**
 * 2. PBKDF2 密鑰衍生 - 從主密鑰和鹽值衍生加密密鑰
 * @param {Object} saltBytes
 * @returns {Object} 包含加密密鑰和 MAC 密鑰
 */
function deriveKeys(saltBytes) {
    const derived = CryptoJS.PBKDF2(SECRET, saltBytes, {
        keySize: 512/32,  // 64 bytes
        iterations: 100000,
        hasher: CryptoJS.algo.SHA256
    });

    return {
        encKey: CryptoJS.lib.WordArray.create(derived.words.slice(0, 8)),
        macKey: CryptoJS.lib.WordArray.create(derived.words.slice(8, 16))
    };
}

/**
 * 3. HMAC 驗證 - 驗證資料完整性
 * @param {Object} components 所有組件
 * @param {Object} macKey MAC 密鑰
 * @returns {boolean} 驗證是否通過
 */
function verifyHMAC(components, macKey) {
    const { salt, iv, ct, xorKey, mac } = components;
    const macData = salt.concat(iv).concat(ct).concat(xorKey);
    const calculatedMac = CryptoJS.HmacSHA256(macData, macKey).toString();

    console.log('MAC驗證 - 期望:', mac);
    console.log('計算:', calculatedMac);

    if (calculatedMac !== mac) {
        console.warn('MAC驗證失敗，但繼續嘗試解密...');
        return false;
    }
    return true;
}

/**
 * 4. XOR 反混淆 - 還原被混淆的密文
 * @param {Object} ctBytes 混淆後的密文
 * @param {Object} xorKeyBytes XOR 密鑰
 * @returns {Object} 還原後的密文
 */
function xorDeobfuscate(ctBytes, xorKeyBytes) {
    const ctArray = [];
    for (let i = 0; i < ctBytes.sigBytes; i++) {
        ctArray.push((ctBytes.words[Math.floor(i/4)] >>> (24 - (i%4)*8)) & 0xFF);
    }

    const xorKeyArray = [];
    for (let i = 0; i < xorKeyBytes.sigBytes; i++) {
        xorKeyArray.push((xorKeyBytes.words[Math.floor(i/4)] >>> (24 - (i%4)*8)) & 0xFF);
    }

    const deobfuscatedCt = ctArray.map((byte, i) => byte ^ xorKeyArray[i % xorKeyArray.length]);

    return CryptoJS.lib.WordArray.create(
        deobfuscatedCt.reduce((words, byte, i) => {
            const wordIndex = Math.floor(i / 4);
            if (!words[wordIndex]) words[wordIndex] = 0;
            words[wordIndex] |= byte << (24 - (i % 4) * 8);
            return words;
        }, []),
        deobfuscatedCt.length
    );
}

/**
 * 5. AES 解密 - 解密還原後的密文
 * @param {Object} ciphertext 密文
 * @param {Object} encKey 加密密鑰
 * @param {Object} iv 初始化向量
 * @returns {string} 解密後的 JSON 字串
 */
function decryptAES(ciphertext, encKey, iv) {
    const decrypted = CryptoJS.AES.decrypt(
        { ciphertext },
        encKey,
        {
            iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        }
    );

    if (decrypted.sigBytes <= 0) {
        throw new Error('解密結果為空');
    }

    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
    console.log('解密後的文本前100字符:', decryptedText.substring(0, 100));

    if (!decryptedText || decryptedText.length === 0) {
        throw new Error('解密結果為空字符串');
    }

    return decryptedText;
}

/**
 * 主解密函數 - 整合所有解密步驟
 * @param {string} encryptedToken
 * @returns {Object} 解密後的物件
 */
function decryptResponse(encryptedToken) {
    try {
        // 1. 解析 JWT 風格格式
        const components = parseEncryptedToken(encryptedToken);

        // 2. PBKDF2 密鑰衍生
        const keys = deriveKeys(components.salt);

        // 3. HMAC 驗證
        verifyHMAC(components, keys.macKey);

        // 4. XOR 反混淆
        const deobfuscatedCiphertext = xorDeobfuscate(components.ct, components.xorKey);
        console.log('準備解密，密文字節數:', deobfuscatedCiphertext.sigBytes);

        // 5. AES 解密
        const decryptedText = decryptAES(deobfuscatedCiphertext, keys.encKey, components.iv);

        return JSON.parse(decryptedText);

    } catch (error) {
        console.error('解密失敗:', error.message);
        console.error('詳細錯誤:', error);
        return null;
    }
}

// 主邏輯
if (pm.response && pm.response.json()) {
    const responseData = pm.response.json();

    if (responseData.returnObject && responseData.returnObject.payload) {
        const decryptedData = decryptResponse(responseData.returnObject.payload);

        if (decryptedData) {
            console.log('✅ 解密成功:');
            console.log(JSON.stringify(decryptedData, null, 2));
            pm.environment.set("decrypted_data", JSON.stringify(decryptedData));

            pm.test("數據解密成功", function () {
                pm.expect(decryptedData).to.be.an('object');
            });
        } else {
            pm.test("解密失敗", function () {
                pm.expect.fail("無法解密響應數據");
            });
        }
    } else {
        console.log('未找到加密數據');
    }
}
