import type { Project } from '$lib/types';

// サンプルプロジェクトデータ
export const sampleProject: Project = {
	id: 'sample-project-large',
	name: 'Webアプリケーション開発プロジェクト',
	description: '新しいWebアプリケーションの開発プロジェクトです',
	startDate: new Date('2024-01-01'),
	endDate: new Date('2024-03-31'),
	tasks: [
		{
			id: 'sample-task-1',
			name: '要件定義',
			startDate: new Date('2024-01-01'),
			endDate: new Date('2024-01-15'),
			progress: 100,
			assignee: '田中',
			color: '#22c55e'
		},
		{
			id: 'sample-task-2',
			name: 'UI/UXデザイン',
			startDate: new Date('2024-01-10'),
			endDate: new Date('2024-02-05'),
			progress: 85,
			assignee: '佐藤',
			dependencies: ['sample-task-1']
		},
		{
			id: 'sample-task-3',
			name: 'フロントエンド開発',
			startDate: new Date('2024-01-20'),
			endDate: new Date('2024-03-10'),
			progress: 60,
			assignee: '鈴木',
			dependencies: ['sample-task-2']
		},
		{
			id: 'sample-task-4',
			name: 'バックエンド開発',
			startDate: new Date('2024-01-25'),
			endDate: new Date('2024-03-15'),
			progress: 45,
			assignee: '山田',
			dependencies: ['sample-task-1']
		},
		{
			id: 'sample-task-5',
			name: 'データベース設計',
			startDate: new Date('2024-01-15'),
			endDate: new Date('2024-02-10'),
			progress: 90,
			assignee: '高橋',
			dependencies: ['sample-task-1']
		},
		{
			id: 'sample-task-6',
			name: 'テスト',
			startDate: new Date('2024-03-01'),
			endDate: new Date('2024-03-25'),
			progress: 20,
			assignee: '小林',
			dependencies: ['sample-task-3', 'sample-task-4']
		},
		{
			id: 'sample-task-7',
			name: 'デプロイ・リリース',
			startDate: new Date('2024-03-20'),
			endDate: new Date('2024-03-31'),
			progress: 0,
			assignee: '伊藤',
			dependencies: ['sample-task-6'],
			color: '#ef4444'
		}
	]
};

// より小さなサンプルプロジェクト
export const smallProject: Project = {
	id: 'sample-project-small',
	name: 'ガントチャートアプリ開発',
	description: 'Svelteを使ったガントチャートアプリの開発',
	startDate: new Date('2024-10-01'),
	endDate: new Date('2024-10-31'),
	tasks: [
		{
			id: 'small-task-a',
			name: 'プロジェクト初期化',
			startDate: new Date('2024-10-01'),
			endDate: new Date('2024-10-03'),
			progress: 100,
			assignee: '開発者A'
		},
		{
			id: 'small-task-b',
			name: 'コンポーネント設計',
			startDate: new Date('2024-10-03'),
			endDate: new Date('2024-10-10'),
			progress: 75,
			assignee: '開発者A',
			dependencies: ['small-task-a']
		},
		{
			id: 'small-task-c',
			name: 'ガントチャート実装',
			startDate: new Date('2024-10-08'),
			endDate: new Date('2024-10-25'),
			progress: 30,
			assignee: '開発者A',
			dependencies: ['small-task-b']
		},
		{
			id: 'small-task-d',
			name: 'スタイリング',
			startDate: new Date('2024-10-20'),
			endDate: new Date('2024-10-28'),
			progress: 0,
			assignee: '開発者A',
			dependencies: ['small-task-c']
		}
	]
};