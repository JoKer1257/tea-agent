export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 原有设计系统颜色
        primary: 'var(--color-primary)',
        'brand-bg': 'var(--color-brand-bg)',
        accent: 'var(--color-accent)',
        'text-main': 'var(--color-text-main)',
        'text-sub': 'var(--color-text-sub)',
        
        // HTML模板颜色系统 - 使用实际颜色值
        darkGreen: '#24392A',
        leafGreen: '#5D7052',
        paper: '#F2EFE9',
        ink: '#1A1A1A',
        accent: '#BC611E',
        cloud: 'rgba(255, 255, 255, 0.95)'
      },
      fontFamily: {
        serif: ['PingFang SC', 'Noto Serif SC', 'serif'],
        sans: ['PingFang SC', 'Helvetica Neue', 'sans-serif']
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      animation: {
        'fade-in-blur': 'fadeInBlur 1.8s ease-out forwards',
        'cloud-part': 'cloudPart 2s cubic-bezier(0.22, 1, 0.36, 1)',
        'typing': 'typing 1.4s infinite',
        'blink': 'blink 1s infinite'
      },
      keyframes: {
        fadeInBlur: {
          '0%': { opacity: '0', filter: 'blur(10px)', transform: 'translateY(10px)' },
          '100%': { opacity: '1', filter: 'blur(0)', transform: 'translateY(0)' }
        },
        cloudPart: {
          '0%': { opacity: '1', visibility: 'visible' },
          '100%': { opacity: '0', visibility: 'hidden' }
        },
        typing: {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '30%': { transform: 'translateY(-10px)', opacity: '1' }
        },
        blink: {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' }
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
