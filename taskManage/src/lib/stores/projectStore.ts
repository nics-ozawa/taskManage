import { writable } from 'svelte/store';
import type { Project } from '$lib/types';
import { browser } from '$app/environment';

// localStorageのキー
const STORAGE_KEY = 'gantt-projects';

// デフォルトプロジェクトデータ
const defaultProjects: Project[] = [];

// localStorageからデータを読み込む
function loadProjects(): Project[] {
	if (!browser) return defaultProjects;
	
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (!stored) return defaultProjects;
		
		const parsed = JSON.parse(stored);
		// 日付文字列をDateオブジェクトに変換
		return parsed.map((project: any) => ({
			...project,
			startDate: new Date(project.startDate),
			endDate: new Date(project.endDate),
			tasks: project.tasks.map((task: any) => ({
				...task,
				startDate: new Date(task.startDate),
				endDate: new Date(task.endDate)
			}))
		}));
	} catch (error) {
		console.error('プロジェクトデータの読み込みに失敗しました:', error);
		return defaultProjects;
	}
}

// localStorageにデータを保存する
function saveProjects(projects: Project[]): void {
	if (!browser) return;
	
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
	} catch (error) {
		console.error('プロジェクトデータの保存に失敗しました:', error);
	}
}

// プロジェクト管理ストア
function createProjectStore() {
	const { subscribe, set, update } = writable<Project[]>(loadProjects());

	return {
		subscribe,
		
		// プロジェクトを追加
		addProject: (project: Project) => {
			update(projects => {
				const newProjects = [...projects, project];
				saveProjects(newProjects);
				return newProjects;
			});
		},
		
		// プロジェクトを更新
		updateProject: (updatedProject: Project) => {
			update(projects => {
				const newProjects = projects.map(p => 
					p.id === updatedProject.id ? updatedProject : p
				);
				saveProjects(newProjects);
				return newProjects;
			});
		},
		
		// プロジェクトを削除
		deleteProject: (projectId: string) => {
			update(projects => {
				const newProjects = projects.filter(p => p.id !== projectId);
				saveProjects(newProjects);
				return newProjects;
			});
		},
		
		// プロジェクトを取得 (browser環境でのみ動作)
		getProject: (projectId: string): Project | undefined => {
			if (!browser) return undefined;
			const projects = loadProjects();
			return projects.find(p => p.id === projectId);
		},
		
		// 全データをリセット
		reset: () => {
			set(defaultProjects);
			saveProjects(defaultProjects);
		},
		
		// サンプルデータをインポート
		importSampleData: (sampleProjects: Project[]) => {
			set(sampleProjects);
			saveProjects(sampleProjects);
		}
	};
}

export const projectStore = createProjectStore();