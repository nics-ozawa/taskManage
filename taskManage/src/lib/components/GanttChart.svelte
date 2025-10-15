<script lang="ts">
	import type { Task, Project, GanttChartConfig } from '$lib/types';
	import TaskRow from './TaskRow.svelte';
	import TaskModal from './TaskModal.svelte';
	import DependencyArrows from './DependencyArrows.svelte';
	import { createEventDispatcher } from 'svelte';
	import { Plus } from 'lucide-svelte';
	
	export let project: Project;
	export let config: GanttChartConfig = {
		showWeekends: true,
		showDependencies: true,
		timeUnit: 'day',
		rowHeight: 40
	};

	const dispatch = createEventDispatcher<{
		projectUpdate: Project;
	}>();

	let isModalOpen = false;
	let editingTask: Task | null = null;

	// 日付の範囲を計算
	const getDateRange = (startDate: Date, endDate: Date): Date[] => {
		const dates: Date[] = [];
		const currentDate = new Date(startDate);
		
		while (currentDate <= endDate) {
			dates.push(new Date(currentDate));
			currentDate.setDate(currentDate.getDate() + 1);
		}
		
		return dates;
	};

	$: dateRange = getDateRange(project.startDate, project.endDate);
	$: totalDays = dateRange.length;

	// 日付をフォーマット
	const formatDate = (date: Date): string => {
		return date.toLocaleDateString('ja-JP', { 
			month: 'short', 
			day: 'numeric',
			weekday: 'short'
		});
	};

	// 週末かどうかをチェック
	const isWeekend = (date: Date): boolean => {
		const day = date.getDay();
		return day === 0 || day === 6; // 日曜日(0)または土曜日(6)
	};

	// タスククリックハンドラー
	const handleTaskClick = (task: Task) => {
		editingTask = task;
		isModalOpen = true;
	};

	// タスク更新ハンドラー（ドラッグで期間変更）
	const handleTaskUpdate = (event: CustomEvent<Task>) => {
		const updatedTask = event.detail;
		
		const updatedTasks = project.tasks.map(task => 
			task.id === updatedTask.id ? updatedTask : task
		);

		const updatedProject = {
			...project,
			tasks: updatedTasks
		};

		dispatch('projectUpdate', updatedProject);
	};

	// 新規タスク追加
	const handleAddTask = () => {
		editingTask = null;
		isModalOpen = true;
	};

	// タスク保存
	const handleTaskSave = (event: CustomEvent<Task>) => {
		const savedTask = event.detail;
		
		let updatedTasks: Task[];
		if (editingTask) {
			// 既存タスクの更新
			updatedTasks = project.tasks.map(task => 
				task.id === editingTask!.id ? savedTask : task
			);
		} else {
			// 新規タスクの追加
			updatedTasks = [...project.tasks, savedTask];
		}

		// プロジェクトの開始日・終了日を自動調整
		const allDates = updatedTasks.flatMap(task => [task.startDate, task.endDate]);
		const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
		const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));

		const updatedProject: Project = {
			...project,
			tasks: updatedTasks,
			startDate: minDate < project.startDate ? minDate : project.startDate,
			endDate: maxDate > project.endDate ? maxDate : project.endDate
		};

		dispatch('projectUpdate', updatedProject);
	};

	// タスク削除
	const handleTaskDelete = (event: CustomEvent<string>) => {
		const taskIdToDelete = event.detail;
		const updatedTasks = project.tasks.filter(task => task.id !== taskIdToDelete);
		
		const updatedProject: Project = {
			...project,
			tasks: updatedTasks
		};

		dispatch('projectUpdate', updatedProject);
	};

	// モーダルクローズ
	const handleModalClose = () => {
		isModalOpen = false;
		editingTask = null;
	};
</script>

<div class="gantt-chart">
	<div class="gantt-header">
		<div class="header-content">
			<h2>{project.name}</h2>
			{#if project.description}
				<p class="project-description">{project.description}</p>
			{/if}
		</div>
		<button class="add-task-btn" on:click={handleAddTask}>
			<Plus size={16} />
			新しいタスク
		</button>
	</div>

	<div class="gantt-container">
		<!-- タスク名列 -->
		<div class="task-list">
			<div class="task-header">タスク</div>
			{#each project.tasks as task}
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div 
					class="task-name" 
					style="height: {config.rowHeight}px;"
					on:click={() => handleTaskClick(task)}
				>
					<span>{task.name}</span>
					{#if task.assignee}
						<span class="assignee">({task.assignee})</span>
					{/if}
				</div>
			{/each}
		</div>

		<!-- チャート部分 -->
		<div class="chart-area">
			<!-- 日付ヘッダー -->
			<div class="date-header">
				{#each dateRange as date}
					<div 
						class="date-cell {isWeekend(date) && !config.showWeekends ? 'weekend' : ''}"
						style="min-width: 30px;"
					>
						{formatDate(date)}
					</div>
				{/each}
			</div>

			<!-- タスクバー -->
			<div class="task-bars">
				{#each project.tasks as task}
					<TaskRow 
						{task} 
						{config}
						{dateRange}
						on:taskClick={() => handleTaskClick(task)}
						on:taskUpdate={handleTaskUpdate}
					/>
				{/each}
				
				<!-- 依存関係の矢印 -->
				<DependencyArrows 
					tasks={project.tasks}
					{config}
					{dateRange}
				/>
			</div>
		</div>
	</div>
</div>

<!-- タスク編集モーダル -->
<TaskModal 
	task={editingTask}
	allTasks={project.tasks}
	bind:isOpen={isModalOpen}
	on:save={handleTaskSave}
	on:delete={handleTaskDelete}
	on:close={handleModalClose}
/>

<style>
	.gantt-chart {
		width: 100%;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		overflow: hidden;
		background: white;
	}

	.gantt-header {
		padding: 1rem;
		background: #f8fafc;
		border-bottom: 1px solid #e2e8f0;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.header-content h2 {
		margin: 0 0 0.5rem 0;
		color: #1e293b;
	}

	.project-description {
		margin: 0;
		color: #64748b;
		font-size: 0.9rem;
	}

	.add-task-btn {
		background: #22c55e;
		color: white;
		border: none;
		padding: 0.75rem 1.5rem;
		border-radius: 6px;
		font-size: 1rem;
		cursor: pointer;
		transition: background-color 0.2s ease;
		white-space: nowrap;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.add-task-btn:hover {
		background: #16a34a;
	}

	.gantt-container {
		display: flex;
		overflow-x: auto;
	}

	.task-list {
		min-width: 200px;
		background: #f8fafc;
		border-right: 1px solid #e2e8f0;
	}

	.task-header {
		padding: 0.75rem;
		font-weight: 600;
		border-bottom: 1px solid #e2e8f0;
		background: #e2e8f0;
	}

	.task-name {
		padding: 0.75rem;
		border-bottom: 1px solid #e2e8f0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		cursor: pointer;
		transition: background-color 0.2s ease;
	}

	.task-name:hover {
		background: #e2e8f0;
	}

	.assignee {
		font-size: 0.8rem;
		color: #64748b;
	}

	.chart-area {
		flex: 1;
		min-width: 0;
	}

	.date-header {
		display: flex;
		background: #e2e8f0;
		border-bottom: 1px solid #e2e8f0;
	}

	.date-cell {
		padding: 0.5rem 0.25rem;
		text-align: center;
		font-size: 0.8rem;
		border-right: 1px solid #e2e8f0;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.date-cell.weekend {
		background: #fee2e2;
	}

	.task-bars {
		position: relative;
	}
</style>