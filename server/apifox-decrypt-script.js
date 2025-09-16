// Apifox 後處理腳本 - 修正 UTF-8 解密問題
const CryptoJS = require('crypto-js');

// 配置 - 需要與服務端一致
const SECRET = "your-32+chars_secret_here";

function decryptResponse(encryptedPayload) {
    try {
        const { v, salt, iv, ct, mac, perm } = encryptedPayload;

        console.log('加密參數:', { v, perm, saltLen: salt.length, ivLen: iv.length, ctLen: ct.length });

        // 驗證版本
        if (v !== 1) {
            throw new Error('不支援的版本');
        }

        // Base64 解碼
        const saltBytes = CryptoJS.enc.Base64.parse(salt);
        const ivBytes = CryptoJS.enc.Base64.parse(iv);

        // PBKDF2 密鑰衍生
        const derived = CryptoJS.PBKDF2(SECRET, saltBytes, {
            keySize: 512/32,  // 64 bytes
            iterations: 100000,
            hasher: CryptoJS.algo.SHA256
        });

        const encKey = CryptoJS.lib.WordArray.create(derived.words.slice(0, 8));
        const macKey = CryptoJS.lib.WordArray.create(derived.words.slice(8, 16));

        // 將Base64密文轉為Buffer
        const ctBuffer = Buffer.from(ct, 'base64');
        console.log('密文長度:', ctBuffer.length);

        // 關鍵修正：按照服務端邏輯重組分段
        const totalLen = ctBuffer.length;
        const seg = Math.ceil(totalLen / 3);

        console.log('分段大小:', seg, '總長度:', totalLen);
        console.log('排列順序:', perm);

        // 從洗牌後的密文中提取3段
        const shuffledParts = [];
        let offset = 0;
        for (let i = 0; i < 3; i++) {
            const segSize = (i === 2) ? totalLen - offset : Math.min(seg, totalLen - offset);
            if (segSize > 0) {
                shuffledParts.push(ctBuffer.slice(offset, offset + segSize));
                offset += segSize;
            } else {
                shuffledParts.push(Buffer.alloc(0));
            }
        }

        console.log('洗牌分段長度:', shuffledParts.map(p => p.length));

        // 反向洗牌：根據perm找到原始順序
        const originalParts = new Array(3);
        for (let originalIndex = 0; originalIndex < 3; originalIndex++) {
            const shuffledIndex = perm.indexOf(originalIndex);
            if (shuffledIndex !== -1 && shuffledParts[shuffledIndex]) {
                originalParts[originalIndex] = shuffledParts[shuffledIndex];
            }
        }

        console.log('原始分段長度:', originalParts.map(p => p ? p.length : 0));

        // 重建原始密文
        const originalCt = Buffer.concat(originalParts.filter(p => p && p.length > 0));
        console.log('重建密文長度:', originalCt.length);

        // MAC驗證 - 使用原始洗牌後的密文
        const versionByte = CryptoJS.lib.WordArray.create([0x01000000], 1);
        const ctBytesForMac = CryptoJS.lib.WordArray.create(
            Array.from(ctBuffer).reduce((words, byte, i) => {
                const wordIndex = Math.floor(i / 4);
                if (!words[wordIndex]) words[wordIndex] = 0;
                words[wordIndex] |= byte << (24 - (i % 4) * 8);
                return words;
            }, []),
            ctBuffer.length
        );

        const macData = versionByte.concat(saltBytes).concat(ivBytes).concat(ctBytesForMac);
        const calculatedMac = CryptoJS.HmacSHA256(macData, macKey).toString();

        console.log('MAC驗證 - 期望:', mac);
        console.log('計算:', calculatedMac);

        if (calculatedMac !== mac) {
            console.warn('MAC驗證失敗，但繼續嘗試解密...');
        }

        // 修正：直接使用原始方式轉換 WordArray
        const originalCtBytes = CryptoJS.enc.Base64.parse(
            Buffer.from(originalCt).toString('base64')
        );

        console.log('準備解密，密文字節數:', originalCtBytes.sigBytes);

        // AES解密 - 使用修正後的方式
        try {
            const decrypted = CryptoJS.AES.decrypt(
                CryptoJS.enc.Base64.stringify(originalCtBytes),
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

            // 嘗試轉換為UTF-8字符串
            let decryptedText = '';
            try {
                decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
            } catch (utfError) {
                console.error('UTF-8轉換失敗，嘗試其他編碼');
                // 嘗試直接輸出字節來調試
                const bytes = [];
                for (let i = 0; i < Math.min(decrypted.sigBytes, 50); i++) {
                    bytes.push((decrypted.words[Math.floor(i/4)] >>> (24 - (i%4)*8)) & 0xFF);
                }
                console.log('解密前50字節:', bytes);
                throw utfError;
            }

            console.log('解密文本前100字符:', decryptedText.substring(0, 100));

            if (!decryptedText || decryptedText.length === 0) {
                throw new Error('解密結果為空字符串');
            }

            return JSON.parse(decryptedText);

        } catch (decryptError) {
            console.error('AES解密失敗:', decryptError.message);

            // 嘗試不同的解密方式
            console.log('嘗試替代解密方法...');
            const altDecrypted = CryptoJS.AES.decrypt(
                { ciphertext: originalCtBytes },
                encKey,
                {
                    iv: ivBytes,
                    mode: CryptoJS.mode.CBC,
                    padding: CryptoJS.pad.Pkcs7
                }
            );

            const altText = altDecrypted.toString(CryptoJS.enc.Utf8);
            console.log('替代方法結果前100字符:', altText.substring(0, 100));

            if (altText && altText.length > 0) {
                return JSON.parse(altText);
            }

            throw decryptError;
        }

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