import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {DomSanitizer} from '@angular/platform-browser';
import {UntilDestroy} from '@ngneat/until-destroy';
import {TranslateModule} from '@ngx-translate/core';
import BoundaryComponent from '@shared/components/atoms/boundary';
import {DecryptionService, DecryptionResult} from '@core/services/decryption/decryption.service';

/**
 * 解密信息接口
 */
interface DecryptionInfo {
    inputSize: string;
    format: string;
    status: 'success' | 'error' | 'pending';
    timestamp: string;
}

@UntilDestroy()
@Component({
    selector: 'app-decryption-tool',
    standalone: true,
    templateUrl: 'home.component.html',
    styleUrls: ['home.component.scss'],
    imports: [CommonModule, FormsModule, TranslateModule, BoundaryComponent],
})
export class TestImgComponent {
    // 输入内容
    private _inputContent = '';

    // 密钥
    secretKey = 'your-32+chars_secret_here';

    // 解密信息
    decryptionInfo: DecryptionInfo | null = null;

    // 解密结果
    decryptionResult: DecryptionResult | null = null;

    // 是否显示原始日志
    showLogs = false;

    // 是否显示美化的 JSON
    showPrettyJson = true;

    /** 页签状态 */
    activeMainTab: 'inputEditor' | 'analysis' = 'inputEditor';

    constructor(
        private sanitizer: DomSanitizer,
        private decryptionService: DecryptionService
    ) {}

    /**
     * 设置活动的主页签
     * @param tab - 要启动的页签
     */
    setActiveMainTab(tab: 'inputEditor' | 'analysis'): void {
        this.activeMainTab = tab;
    }

    /**
     * 获取输入内容
     */
    get inputContent(): string {
        return this._inputContent;
    }

    /**
     * 设置输入内容
     * @param value - 要设置的内容
     */
    set inputContent(value: string) {
        this._inputContent = value;
    }

    /**
     * 从文件输入加载加密数据
     * @param event - 文件输入变更事件
     */
    loadEncryptedFile(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                this.inputContent = content;
                this.analyzeAndDecrypt(file.name, file.size);
            };
            reader.readAsText(file);

            // 重置 input 值以允许再次加载相同文件
            input.value = '';
        }
    }

    /**
     * 分析并解密当前输入的内容
     */
    decryptCurrentInput(): void {
        if (!this.inputContent) {
            return;
        }

        this.analyzeAndDecrypt('pasted-input.txt', 0);
    }

    /**
     * 分析并解密内容的核心方法
     * @param fileName - 文件名称或来源标识
     * @param fileSize - 文件大小（字节）
     */
    private analyzeAndDecrypt(fileName: string, fileSize: number): void {
        const now = new Date();
        const timestamp = now.toLocaleString('zh-TW', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });

        // 检测输入格式
        const format = this.detectInputFormat(this.inputContent);

        // 创建解密信息
        this.decryptionInfo = {
            inputSize: this.formatFileSize(fileSize || new Blob([this.inputContent]).size),
            format,
            status: 'pending',
            timestamp
        };

        // 执行解密
        try {
            this.decryptionResult = this.decryptionService.decrypt(
                this.inputContent.trim(),
                this.secretKey.trim() || undefined
            );

            this.decryptionInfo.status = this.decryptionResult.success ? 'success' : 'error';

            // 切换到分析面板
            this.activeMainTab = 'analysis';
        } catch (error) {
            this.decryptionInfo.status = 'error';
            this.decryptionResult = {
                success: false,
                error: error instanceof Error ? error.message : String(error),
                logs: []
            };
        }
    }

    /**
     * 检测输入格式
     * @param content - 输入内容
     * @returns 格式描述
     */
    private detectInputFormat(content: string): string {
        const trimmed = content.trim();

        if (trimmed.includes('.')) {
            const parts = trimmed.split('.');
            if (parts.length === 5) {
                return 'JWT-style (5 parts)';
            }
            return `JWT-style (${parts.length} parts)`;
        }

        // 检查是否为有效的 Base64
        try {
            atob(trimmed);
            return 'Base64';
        } catch {
            return 'Unknown';
        }
    }

    /**
     * 将字节大小格式化为人类可读格式
     * @param bytes - 字节数
     * @returns 格式化的文件大小字符串
     */
    private formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * 获取格式化的解密数据（JSON）
     */
    get formattedDecryptedData(): string {
        if (!this.decryptionResult?.success || !this.decryptionResult.data) {
            return '';
        }

        try {
            if (this.showPrettyJson) {
                return JSON.stringify(this.decryptionResult.data, null, 2);
            } else {
                return JSON.stringify(this.decryptionResult.data);
            }
        } catch {
            return String(this.decryptionResult.data);
        }
    }

    /**
     * 获取解密日志
     */
    get decryptionLogs(): string[] {
        return this.decryptionResult?.logs || [];
    }

    /**
     * 复制解密结果到剪贴板
     */
    copyDecryptedData(): void {
        if (!this.decryptionResult?.success || !this.decryptionResult.data) {
            return;
        }

        const textToCopy = this.formattedDecryptedData;
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('解密结果已复制到剪贴板');
        }).catch(err => {
            console.error('复制失败:', err);
            alert('复制失败，请手动复制');
        });
    }

    /**
     * 下载解密结果
     */
    downloadDecryptedData(): void {
        if (!this.decryptionResult?.success || !this.decryptionResult.data) {
            return;
        }

        const content = this.formattedDecryptedData;
        const blob = new Blob([content], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        link.href = url;
        link.download = `decrypted-data-${timestamp}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    /**
     * 切换日志显示
     */
    toggleLogs(): void {
        this.showLogs = !this.showLogs;
    }

    /**
     * 切换 JSON 格式
     */
    toggleJsonFormat(): void {
        this.showPrettyJson = !this.showPrettyJson;
    }

    /**
     * 清除所有内容
     */
    clearAll(): void {
        this.inputContent = '';
        this.secretKey = 'your-32+chars_secret_here';
        this.decryptionInfo = null;
        this.decryptionResult = null;
        this.showLogs = false;
        this.activeMainTab = 'inputEditor';
    }
}
