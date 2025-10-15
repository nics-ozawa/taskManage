import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export type Theme = 'light' | 'dark';

// ローカルストレージからテーマを読み込み
const getStoredTheme = (): Theme => {
	if (!browser) return 'light';
	
	const stored = localStorage.getItem('gantt-theme');
	if (stored === 'dark' || stored === 'light') {
		return stored;
	}
	
	// システム設定を確認
	if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
		return 'dark';
	}
	
	return 'light';
};

// テーマストアを作成
export const themeStore = writable<Theme>(getStoredTheme());

// テーマをローカルストレージに保存
export const setTheme = (theme: Theme) => {
	themeStore.set(theme);
	
	if (browser) {
		localStorage.setItem('gantt-theme', theme);
		
		// HTMLにclass属性を追加/削除
		if (theme === 'dark') {
			document.documentElement.classList.add('dark');
		} else {
			document.documentElement.classList.remove('dark');
		}
	}
};

// テーマを切り替え
export const toggleTheme = () => {
	themeStore.update(current => {
		const newTheme = current === 'light' ? 'dark' : 'light';
		setTheme(newTheme);
		return newTheme;
	});
};

// 初期化時にHTMLクラスを設定
if (browser) {
	const currentTheme = getStoredTheme();
	setTheme(currentTheme);
}