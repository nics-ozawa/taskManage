// ガントチャートで使用する型定義

export interface Task {
	id: string;
	name: string;
	startDate: Date;
	endDate: Date;
	progress: number; // 0-100
	dependencies?: string[]; // 依存するタスクのID
	assignee?: string;
	color?: string;
}

export interface Project {
	id: string;
	name: string;
	description?: string;
	tasks: Task[];
	startDate: Date;
	endDate: Date;
}

export interface GanttChartConfig {
	showWeekends: boolean;
	showDependencies: boolean;
	timeUnit: 'day' | 'week' | 'month';
	rowHeight: number;
}