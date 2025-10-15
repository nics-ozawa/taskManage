import type { Project, Task } from './types';

// JSONエクスポート
export const exportToJSON = (project: Project): void => {
	const dataStr = JSON.stringify(project, null, 2);
	const dataBlob = new Blob([dataStr], { type: 'application/json' });
	
	const link = document.createElement('a');
	link.href = URL.createObjectURL(dataBlob);
	link.download = `${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
};

// CSVエクスポート
export const exportToCSV = (project: Project): void => {
	const headers = [
		'タスク名',
		'開始日',
		'終了日',
		'進捗率',
		'担当者',
		'依存関係',
		'色'
	];
	
	const csvData = [
		headers.join(','),
		...project.tasks.map(task => [
			`"${task.name}"`,
			task.startDate.toISOString().split('T')[0],
			task.endDate.toISOString().split('T')[0],
			task.progress,
			`"${task.assignee || ''}"`,
			`"${(task.dependencies || []).join('; ')}"`,
			task.color || ''
		].join(','))
	].join('\n');
	
	const dataBlob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
	
	const link = document.createElement('a');
	link.href = URL.createObjectURL(dataBlob);
	link.download = `${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.csv`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
};

// JSONインポート
export const importFromJSON = (file: File): Promise<Project> => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		
		reader.onload = (e) => {
			try {
				const result = e.target?.result as string;
				const data = JSON.parse(result);
				
				// 日付文字列をDateオブジェクトに変換
				const project: Project = {
					...data,
					startDate: new Date(data.startDate),
					endDate: new Date(data.endDate),
					tasks: data.tasks.map((task: any) => ({
						...task,
						startDate: new Date(task.startDate),
						endDate: new Date(task.endDate),
						dependencies: task.dependencies || []
					}))
				};
				
				resolve(project);
			} catch (error) {
				reject(new Error('JSONファイルの解析に失敗しました'));
			}
		};
		
		reader.onerror = () => {
			reject(new Error('ファイルの読み込みに失敗しました'));
		};
		
		reader.readAsText(file);
	});
};

// CSVインポート
export const importFromCSV = (file: File, projectName: string): Promise<Project> => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		
		reader.onload = (e) => {
			try {
				const result = e.target?.result as string;
				const lines = result.split('\n').filter(line => line.trim());
				
				if (lines.length < 2) {
					throw new Error('CSVファイルが空です');
				}
				
				// ヘッダーをスキップして残りの行を処理
				const tasks: Task[] = lines.slice(1).map((line, index) => {
					const fields = line.split(',').map(field => 
						field.replace(/^"(.*)"$/, '$1').trim()
					);
					
					if (fields.length < 4) {
						throw new Error(`行 ${index + 2}: データが不足しています`);
					}
					
					return {
						id: `imported-task-${index}`,
						name: fields[0] || `タスク ${index + 1}`,
						startDate: new Date(fields[1]),
						endDate: new Date(fields[2]),
						progress: parseInt(fields[3]) || 0,
						assignee: fields[4] || '',
						dependencies: fields[5] ? fields[5].split(';').map(d => d.trim()).filter(Boolean) : [],
						color: fields[6] || '#3b82f6'
					};
				});
				
				// プロジェクトの開始日と終了日を計算
				const allDates = tasks.flatMap(task => [task.startDate, task.endDate]);
				const startDate = new Date(Math.min(...allDates.map(d => d.getTime())));
				const endDate = new Date(Math.max(...allDates.map(d => d.getTime())));
				
				const project: Project = {
					id: `imported-${Date.now()}`,
					name: projectName,
					description: `${file.name}からインポート`,
					tasks,
					startDate,
					endDate
				};
				
				resolve(project);
			} catch (error) {
				const errorMessage = error instanceof Error ? error.message : 'unknown error';
				reject(new Error(`CSVファイルの解析に失敗しました: ${errorMessage}`));
			}
		};
		
		reader.onerror = () => {
			reject(new Error('ファイルの読み込みに失敗しました'));
		};
		
		reader.readAsText(file);
	});
};