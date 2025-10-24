/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      // 將方向斷點加入到 extend，避免覆蓋預設 sm/md/lg 等斷點
      screens: {
        portrait: { raw: "(orientation: portrait)" },
        landscape: { raw: "(orientation: landscape)" },
        desktop: { raw: "(pointer: fine)" },
      },
    },
  },
  plugins: [
    function ({ matchUtilities, addUtilities }) {
      // 只支援任意值：vw-xxx-[12] 或 vw-xxx-[12px]
      const build = (cssProps) => (value) => {
        const m = value.match(/^(-?\d+(?:\.\d+)?)(px)?$/);
        if (!m) return {};
        const n = parseFloat(m[1]);
        const calcValue = `calc(${n} * var(--px2vw-ratio))`;
        const out = {};
        cssProps.split(' ').forEach((p) => { out[p] = calcValue; });
        return out;
      };

      // 不可為負值的屬性
      matchUtilities({
        'vw-p':  build('padding'),
        'vw-pt': build('padding-top'),
        'vw-pr': build('padding-right'),
        'vw-pb': build('padding-bottom'),
        'vw-pl': build('padding-left'),
        'vw-px': build('padding-left padding-right'),
        'vw-py': build('padding-top padding-bottom'),
        'vw-w':  build('width'),
        'vw-h':  build('height'),
        'vw-min-w': build('min-width'),
        'vw-min-h': build('min-height'),
        'vw-max-w': build('max-width'),
        'vw-max-h': build('max-height'),
        'vw-text': build('font-size'),
        'vw-leading': build('line-height'),
        'vw-indent': build('text-indent'),
        'vw-border': build('border-width'),
        'vw-rounded': build('border-radius'),
        'vw-gap': build('gap'),
        'vw-gap-x': build('column-gap'),
        'vw-gap-y': build('row-gap'),
      }, { type: 'any' });

      // 允許負值的屬性
      matchUtilities({
        'vw-m':  build('margin'),
        'vw-mt': build('margin-top'),
        'vw-mr': build('margin-right'),
        'vw-mb': build('margin-bottom'),
        'vw-ml': build('margin-left'),
        'vw-mx': build('margin-left margin-right'),
        'vw-my': build('margin-top margin-bottom'),
        'vw-left': build('left'),
        'vw-right': build('right'),
        'vw-top': build('top'),
        'vw-bottom': build('bottom'),
        'vw-tracking': build('letter-spacing'),
      }, { type: 'any', supportsNegativeValues: true });

      // WebP 支援的 background-image utility
      // 使用方式：bg-webp-['/assets/images/img.png'] 或 bg-webp-[/assets/images/img.png]
      // 自動加上 url() 並替換 .png 為 .webp
      // 注意：路徑中的下劃線 _ 在 Tailwind 中會被解析為空格，會自動還原
      matchUtilities(
        {
          'bg-webp': (value) => {
            // 移除可能存在的單引號或雙引號
            let actualPath = value.replace(/^['"]|['"]$/g, '');

            // Tailwind 會將 _ 解析為空格，需要還原回 _
            actualPath = actualPath.replace(/\s/g, '_');

            // 將路徑中的 .png 替換成 .webp
            const webpPath = actualPath.replace(/\.png$/, '.webp');

            return {
              '@supports (background-image: image-set(url("x.webp") type("image/webp")))': {
                'background-image': `image-set(url('${webpPath}') type("image/webp"), url('${actualPath}') type("image/png"))`,
              },
              '@supports not (background-image: image-set(url("x.webp") type("image/webp")))': {
                'background-image': `url('${actualPath}')`,
              },
            };
          },
        },
        {
          type: 'any',
          values: {} // 允許任意值
        }
      );
    }
  ],
}
