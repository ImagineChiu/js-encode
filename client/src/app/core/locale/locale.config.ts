/**
 * 多語系配置
 */
export interface LocaleLanguage {
    code: string
    name: string
    flag?: string
}

export interface Locale {
    /** 預設語言 */
    defaultLanguage: string
    /** 支援的語言列表 */
    supportedLanguages: LocaleLanguage[]
    /** 翻譯檔案路徑 */
    translationPath: string
}

/**
 * 多語系配置
 */
export const LOCALE_CONFIG: Locale = {
    defaultLanguage: 'en',
    supportedLanguages: [
        {code: 'zh', name: '繁體中文'},
        {code: 'en', name: 'English'},
        {code: 'ja', name: '日本語'},
        {code: 'ko', name: '한국어'}
    ],
    translationPath: './assets/i18n/'
};
