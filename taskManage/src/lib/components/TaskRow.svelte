<script lang="ts">
	import type { Task, Project, GanttChartConfig } from '$lib/types';
	import { createEventDispatcher } from 'svelte';
	
	export let task: Task;
	export let config: GanttChartConfig;
	export let dateRange: Date[];

	const dispatch = createEventDispatcher<{
		taskClick: Task;
		taskUpdate: Task;
	}>();

	let isDragging = false;
	let dragStartX = 0;
	let originalStartIndex = 0;
	let originalWidth = 0;

	// タスクの位置とサイズを計算
	const calculateTaskPosition = (task: Task, dateRange: Date[]): {
		left: number;
		width: number;
		startIndex: number;
		endIndex: number;
	} => {
		const startIndex = dateRange.findIndex(date => 
			date.toDateString() === task.startDate.toDateString()
		);
		const endIndex = dateRange.findIndex(date => 
			date.toDateString() === task.endDate.toDateString()
		);
		
		const left = startIndex >= 0 ? startIndex * 30 : 0;
		const width = endIndex >= startIndex ? (endIndex - startIndex + 1) * 30 : 30;
		
		return { left, width, startIndex, endIndex };
	};

	$: position = calculateTaskPosition(task, dateRange);

	// 進捗率に基づく色の計算
	const getProgressColor = (progress: number): string => {
		if (progress >= 100) return '#22c55e'; // 緑（完了）
		if (progress >= 75) return '#eab308'; // 黄色（ほぼ完了）
		if (progress >= 25) return '#3b82f6'; // 青（進行中）
		return '#ef4444'; // 赤（未着手/遅延）
	};

	// タスクバーの色
	$: taskColor = task.color || getProgressColor(task.progress);

	// 日付フォーマット
	const formatDateShort = (date: Date): string => {
		return date.toLocaleDateString('ja-JP', { 
			month: 'numeric', 
			day: 'numeric'
		});
	};

	// タスクバークリックハンドラー
	const handleTaskBarClick = (event: MouseEvent) => {
		if (!isDragging) {
			dispatch('taskClick', task);
		}
	};

	// ドラッグ開始
	const handleMouseDown = (event: MouseEvent) => {
		if (event.button !== 0) return; // 左クリックのみ
		
		isDragging = true;
		dragStartX = event.clientX;
		originalStartIndex = position.startIndex;
		originalWidth = position.width;
		
		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
		event.preventDefault();
	};

	// ドラッグ中
	const handleMouseMove = (event: MouseEvent) => {
		if (!isDragging) return;

		const deltaX = event.clientX - dragStartX;
		const daysDelta = Math.round(deltaX / 30);
		
		// 新しい開始日を計算
		const newStartIndex = Math.max(0, Math.min(originalStartIndex + daysDelta, dateRange.length - 1));
		const newEndIndex = Math.max(newStartIndex, Math.min(newStartIndex + Math.round(originalWidth / 30) - 1, dateRange.length - 1));
		
		if (newStartIndex >= 0 && newEndIndex < dateRange.length) {
			const newStartDate = new Date(dateRange[newStartIndex]);
			const newEndDate = new Date(dateRange[newEndIndex]);
			
			// 一時的に位置を更新（視覚的フィードバック）
			const taskBar = document.querySelector(`[data-task-id="${task.id}"]`) as HTMLElement;
			if (taskBar) {
				taskBar.style.left = `${newStartIndex * 30}px`;
				taskBar.style.width = `${(newEndIndex - newStartIndex + 1) * 30}px`;
			}
		}
	};

	// ドラッグ終了
	const handleMouseUp = (event: MouseEvent) => {
		if (!isDragging) return;

		const deltaX = event.clientX - dragStartX;
		const daysDelta = Math.round(deltaX / 30);
		
		// 新しい日付を計算
		const newStartIndex = Math.max(0, Math.min(originalStartIndex + daysDelta, dateRange.length - 1));
		const newEndIndex = Math.max(newStartIndex, Math.min(newStartIndex + Math.round(originalWidth / 30) - 1, dateRange.length - 1));
		
		if (newStartIndex >= 0 && newEndIndex < dateRange.length && daysDelta !== 0) {
			const newStartDate = new Date(dateRange[newStartIndex]);
			const newEndDate = new Date(dateRange[newEndIndex]);
			
			// タスクを更新
			const updatedTask: Task = {
				...task,
				startDate: newStartDate,
				endDate: newEndDate
			};
			
			dispatch('taskUpdate', updatedTask);
		}

		// ドラッグ状態をリセット
		isDragging = false;
		document.removeEventListener('mousemove', handleMouseMove);
		document.removeEventListener('mouseup', handleMouseUp);
		
		// 視覚的状態をリセット
		const taskBar = document.querySelector(`[data-task-id="${task.id}"]`) as HTMLElement;
		if (taskBar) {
			taskBar.style.left = '';
			taskBar.style.width = '';
		}
	};
</script>

<div class="task-row" style="height: {config.rowHeight}px;">
	<div class="task-timeline">
		{#each dateRange as date, index}
			<div class="timeline-cell" style="width: 30px;"></div>
		{/each}
	</div>
	
	{#if position.startIndex >= 0 && position.endIndex >= 0}
		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div 
			class="task-bar"
			class:dragging={isDragging}
			data-task-id={task.id}
			style="
				left: {position.left}px;
				width: {position.width}px;
				background-color: {taskColor};
				height: {config.rowHeight - 8}px;
				top: 4px;
			"
			title="{task.name} ({formatDateShort(task.startDate)} - {formatDateShort(task.endDate)}) - {task.progress}%"
			on:click={handleTaskBarClick}
			on:mousedown={handleMouseDown}
		>
			<div 
				class="task-progress"
				style="width: {task.progress}%; background-color: {taskColor}bb;"
			></div>
			<span class="task-label">{task.name}</span>
			<span class="task-percentage">{task.progress}%</span>
			
			<!-- ドラッグハンドル -->
			<div class="drag-handle left" title="タスクを移動"></div>
			<div class="drag-handle right" title="タスクを移動"></div>
		</div>
	{/if}
</div>

<style>
	.task-row {
		position: relative;
		border-bottom: 1px solid #e2e8f0;
	}

	.task-timeline {
		display: flex;
		height: 100%;
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
	}

	.timeline-cell {
		border-right: 1px solid #f1f5f9;
		flex-shrink: 0;
	}

	.task-bar {
		position: absolute;
		border-radius: 4px;
		display: flex;
		align-items: center;
		padding: 0 8px;
		color: white;
		font-size: 0.8rem;
		font-weight: 500;
		cursor: move;
		transition: all 0.2s ease;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
		overflow: hidden;
		user-select: none;
	}

	.task-bar:hover {
		transform: translateY(-1px);
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
	}

	.task-bar.dragging {
		z-index: 1000;
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
		opacity: 0.9;
	}

	.task-progress {
		position: absolute;
		top: 0;
		left: 0;
		height: 100%;
		border-radius: 4px 0 0 4px;
		transition: width 0.3s ease;
	}

	.task-label {
		flex: 1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		z-index: 1;
		text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
	}

	.task-percentage {
		margin-left: 8px;
		font-size: 0.7rem;
		z-index: 1;
		opacity: 0.9;
	}

	.drag-handle {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 8px;
		cursor: col-resize;
		opacity: 0;
		transition: opacity 0.2s ease;
		background: rgba(255, 255, 255, 0.3);
	}

	.drag-handle.left {
		left: 0;
		border-radius: 4px 0 0 4px;
	}

	.drag-handle.right {
		right: 0;
		border-radius: 0 4px 4px 0;
	}

	.task-bar:hover .drag-handle {
		opacity: 1;
	}

	.task-bar:hover .drag-handle:hover {
		background: rgba(255, 255, 255, 0.5);
	}
</style>