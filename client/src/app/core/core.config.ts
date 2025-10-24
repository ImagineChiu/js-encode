
// ngrx 持久化設定
const persistWhileList = [
    'auth',
];
const persistKey = 'persist:helpHtmlPreview';
const persistVersion = '1.3.3';
const persistKeyMap = {
    root: persistKey,
    version: `${persistKey}-version`,
    locale: `${persistKey}-locale`,
    auth: `${persistKey}-auth`,
    themeMode: `${persistKey}-themeMode`,
};

export {
    persistKey,
    persistKeyMap,
    persistVersion,
    persistWhileList,
};
