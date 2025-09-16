// Apifox 後處理腳本 - 修正 UTF-8 解密問題
const CryptoJS = require('crypto-js');

// 配置 - 需要與服務端一致
const SECRET = "your-32+chars_secret_here";

function decryptResponse(encryptedToken) {
    try {
        // 解析 JWT 風格的點分隔格式: salt.iv.ciphertext.mac
        const parts = encryptedToken.split('.');
        if (parts.length !== 4) {
            throw new Error('無效的加密格式，應為 salt.iv.ciphertext.mac');
        }

        const [salt, iv, ct, mac] = parts;
        console.log('加密參數:', { saltLen: salt.length, ivLen: iv.length, ctLen: ct.length, macLen: mac.length });

        // Base64 解碼
        const saltBytes = CryptoJS.enc.Base64.parse(salt);
        const ivBytes = CryptoJS.enc.Base64.parse(iv);
        const ctBytes = CryptoJS.enc.Base64.parse(ct);

        // PBKDF2 密鑰衍生
        const derived = CryptoJS.PBKDF2(SECRET, saltBytes, {
            keySize: 512/32,  // 64 bytes
            iterations: 100000,
            hasher: CryptoJS.algo.SHA256
        });

        const encKey = CryptoJS.lib.WordArray.create(derived.words.slice(0, 8));
        const macKey = CryptoJS.lib.WordArray.create(derived.words.slice(8, 16));

        // MAC驗證（不包含版本號）
        const macData = saltBytes.concat(ivBytes).concat(ctBytes);
        const calculatedMac = CryptoJS.HmacSHA256(macData, macKey).toString();

        console.log('MAC驗證 - 期望:', mac);
        console.log('計算:', calculatedMac);

        if (calculatedMac !== mac) {
            console.warn('MAC驗證失敗，但繼續嘗試解密...');
        }

        console.log('準備解密，密文字節數:', ctBytes.sigBytes);

        // AES解密
        const decrypted = CryptoJS.AES.decrypt(
            { ciphertext: ctBytes },
            encKey,
            {
                iv: ivBytes,
                mode: CryptoJS.mode.CBC,
                padding: CryptoJS.pad.Pkcs7
            }
        );

        // 檢查解密結果是否有效
        if (decrypted.sigBytes <= 0) {
            throw new Error('解密結果為空');
        }

        // 轉換為字節數組
        const decryptedBytes = [];
        for (let i = 0; i < decrypted.sigBytes; i++) {
            decryptedBytes.push((decrypted.words[Math.floor(i/4)] >>> (24 - (i%4)*8)) & 0xFF);
        }

        // 使用 pako 解壓縮 gzip
        const pako = require('pako');
        const decompressed = pako.ungzip(new Uint8Array(decryptedBytes));
        const decryptedText = new TextDecoder('utf-8').decode(decompressed);

        console.log('解密並解壓縮後的文本前100字符:', decryptedText.substring(0, 100));

        if (!decryptedText || decryptedText.length === 0) {
            throw new Error('解密結果為空字符串');
        }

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