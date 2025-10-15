<script lang="ts">
	import type { Task, Project } from '$lib/types';
	import { ChevronLeft, ChevronRight, Calendar } from 'lucide-svelte';

	export let project: Project;

	let currentDate = new Date();
	let viewMode: 'month' | 'week' = 'month';

	// 現在の月/週の日付を取得
	const getCalendarDates = (date: Date, mode: 'month' | 'week'): Date[] => {
		const dates: Date[] = [];
		
		if (mode === 'month') {
			const year = date.getFullYear();
			const month = date.getMonth();
			const firstDay = new Date(year, month, 1);
			const lastDay = new Date(year, month + 1, 0);
			
			// 月の最初の週の月曜日から開始
			const startDate = new Date(firstDay);
			startDate.setDate(startDate.getDate() - ((firstDay.getDay() + 6) % 7));
			
			// 6週間分の日付を生成
			for (let i = 0; i < 42; i++) {
				const date = new Date(startDate);
				date.setDate(date.getDate() + i);
				dates.push(date);
			}
		} else {
			// 週表示：月曜日から日曜日
			const startOfWeek = new Date(date);
			startOfWeek.setDate(date.getDate() - ((date.getDay() + 6) % 7));
			
			for (let i = 0; i < 7; i++) {
				const date = new Date(startOfWeek);
				date.setDate(date.getDate() + i);
				dates.push(date);
			}
		}
		
		return dates;
	};

	// その日のタスクを取得
	const getTasksForDate = (date: Date): Task[] => {
		return project.tasks.filter(task => {
			const taskStart = new Date(task.startDate);
			const taskEnd = new Date(task.endDate);
			
			// 日付のみで比較（時間は無視）
			const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
			const startOnly = new Date(taskStart.getFullYear(), taskStart.getMonth(), taskStart.getDate());
			const endOnly = new Date(taskEnd.getFullYear(), taskEnd.getMonth(), taskEnd.getDate());
			
			return dateOnly >= startOnly && dateOnly <= endOnly;
		});
	};

	// 月/週を移動
	const navigatePrev = () => {
		if (viewMode === 'month') {
			currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
		} else {
			currentDate = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
		}
	};

	const navigateNext = () => {
		if (viewMode === 'month') {
			currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
		} else {
			currentDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000);
		}
	};

	// 現在の月/週のタイトル
	const getTitle = (date: Date, mode: 'month' | 'week'): string => {
		if (mode === 'month') {
			return date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' });
		} else {
			const startOfWeek = new Date(date);
			startOfWeek.setDate(date.getDate() - ((date.getDay() + 6) % 7));
			const endOfWeek = new Date(startOfWeek);
			endOfWeek.setDate(endOfWeek.getDate() + 6);
			
			return `${startOfWeek.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })}`;
		}
	};

	// 今日かどうか判定
	const isToday = (date: Date): boolean => {
		const today = new Date();
		return date.toDateString() === today.toDateString();
	};

	// 現在の月かどうか判定
	const isCurrentMonth = (date: Date): boolean => {
		return date.getMonth() === currentDate.getMonth();
	};

	$: calendarDates = getCalendarDates(currentDate, viewMode);
	$: title = getTitle(currentDate, viewMode);

	// 曜日のヘッダー
	const weekDays = ['月', '火', '水', '木', '金', '土', '日'];
</script>

<div class="calendar-view">
	<div class="calendar-header">
		<div class="calendar-navigation">
			<button class="nav-btn" on:click={navigatePrev}>
				<ChevronLeft size={20} />
			</button>
			<h2 class="calendar-title">{title}</h2>
			<button class="nav-btn" on:click={navigateNext}>
				<ChevronRight size={20} />
			</button>
		</div>
		
		<div class="view-controls">
			<button 
				class="view-btn" 
				class:active={viewMode === 'month'}
				on:click={() => viewMode = 'month'}
			>
				月
			</button>
			<button 
				class="view-btn" 
				class:active={viewMode === 'week'}
				on:click={() => viewMode = 'week'}
			>
				週
			</button>
		</div>
	</div>

	<div class="calendar-grid" class:week-view={viewMode === 'week'}>
		<!-- 曜日ヘッダー -->
		{#each weekDays as day}
			<div class="day-header">{day}</div>
		{/each}

		<!-- カレンダーの日付 -->
		{#each calendarDates as date (date.toISOString())}
			{@const tasksForDate = getTasksForDate(date)}
			<div 
				class="calendar-day"
				class:today={isToday(date)}
				class:other-month={viewMode === 'month' && !isCurrentMonth(date)}
				class:has-tasks={tasksForDate.length > 0}
			>
				<div class="day-number">
					{date.getDate()}
				</div>
				
				{#if tasksForDate.length > 0}
					<div class="day-tasks">
						{#each tasksForDate.slice(0, 3) as task (task.id)}
							<div 
								class="task-item"
								style="background-color: {task.color || '#3b82f6'};"
								title="{task.name} ({task.progress}%)"
							>
								<span class="task-name">{task.name}</span>
								<span class="task-progress">{task.progress}%</span>
							</div>
						{/each}
						
						{#if tasksForDate.length > 3}
							<div class="more-tasks">
								+{tasksForDate.length - 3}個のタスク
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.calendar-view {
		background: var(--surface, white);
		border: 1px solid var(--border-primary, #e2e8f0);
		border-radius: 8px;
		overflow: hidden;
	}

	.calendar-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		background: var(--bg-secondary, #f8fafc);
		border-bottom: 1px solid var(--border-primary, #e2e8f0);
	}

	.calendar-navigation {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.nav-btn {
		background: none;
		border: 1px solid var(--border-primary, #e2e8f0);
		color: var(--text-primary, #1f2937);
		padding: 0.5rem;
		border-radius: 4px;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s ease;
	}

	.nav-btn:hover {
		background: var(--bg-tertiary, #f1f5f9);
	}

	.calendar-title {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--text-primary, #1f2937);
	}

	.view-controls {
		display: flex;
		gap: 0.25rem;
		background: var(--bg-tertiary, #f1f5f9);
		border-radius: 6px;
		padding: 0.25rem;
	}

	.view-btn {
		background: none;
		border: none;
		color: var(--text-secondary, #6b7280);
		padding: 0.5rem 1rem;
		border-radius: 4px;
		cursor: pointer;
		font-size: 0.875rem;
		transition: all 0.2s ease;
	}

	.view-btn.active {
		background: var(--accent-primary, #3b82f6);
		color: white;
	}

	.calendar-grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
	}

	.week-view {
		grid-template-rows: auto 1fr;
	}

	.day-header {
		background: var(--bg-secondary, #f8fafc);
		padding: 0.75rem;
		text-align: center;
		font-weight: 600;
		font-size: 0.875rem;
		color: var(--text-secondary, #6b7280);
		border-right: 1px solid var(--border-primary, #e2e8f0);
		border-bottom: 1px solid var(--border-primary, #e2e8f0);
	}

	.day-header:last-child {
		border-right: none;
	}

	.calendar-day {
		min-height: 120px;
		padding: 0.5rem;
		border-right: 1px solid var(--border-primary, #e2e8f0);
		border-bottom: 1px solid var(--border-primary, #e2e8f0);
		position: relative;
		cursor: pointer;
		transition: background-color 0.2s ease;
	}

	.calendar-day:hover {
		background: var(--bg-tertiary, #f1f5f9);
	}

	.calendar-day:last-child {
		border-right: none;
	}

	.calendar-day.today {
		background: rgba(59, 130, 246, 0.1);
	}

	.calendar-day.other-month {
		opacity: 0.5;
	}

	.calendar-day.has-tasks {
		background: rgba(59, 130, 246, 0.05);
	}

	.week-view .calendar-day {
		min-height: 200px;
	}

	.day-number {
		font-weight: 600;
		font-size: 0.875rem;
		color: var(--text-primary, #1f2937);
		margin-bottom: 0.5rem;
	}

	.today .day-number {
		background: var(--accent-primary, #3b82f6);
		color: white;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.75rem;
	}

	.day-tasks {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.task-item {
		background: var(--accent-primary, #3b82f6);
		color: white;
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
		font-size: 0.75rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.25rem;
	}

	.task-name {
		flex: 1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.task-progress {
		font-size: 0.625rem;
		opacity: 0.9;
	}

	.more-tasks {
		font-size: 0.625rem;
		color: var(--text-tertiary, #9ca3af);
		text-align: center;
		padding: 0.25rem;
		font-style: italic;
	}

	/* モバイル対応 */
	@media (max-width: 640px) {
		.calendar-header {
			flex-direction: column;
			gap: 1rem;
		}

		.calendar-day {
			min-height: 80px;
		}

		.task-item {
			font-size: 0.625rem;
			padding: 0.125rem 0.25rem;
		}
	}
</style>