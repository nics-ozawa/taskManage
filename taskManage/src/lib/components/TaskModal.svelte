<script lang="ts">
	import type { Task } from '$lib/types';
	import { createEventDispatcher } from 'svelte';
	import { X, Save, Trash2 } from 'lucide-svelte';

	export let task: Task | null = null;
	export let isOpen = false;
	export let allTasks: Task[] = []; // 依存関係選択用

	const dispatch = createEventDispatcher<{
		save: Task;
		delete: string;
		close: void;
	}>();

	let editingTask: Task = {
		id: '',
		name: '',
		startDate: new Date(),
		endDate: new Date(),
		progress: 0,
		assignee: '',
		color: '#3b82f6',
		dependencies: []
	};

	// モーダルが開かれた時にタスクデータを設定
	$: if (isOpen && task) {
		editingTask = {
			...task,
			startDate: new Date(task.startDate),
			endDate: new Date(task.endDate),
			dependencies: task.dependencies || []
		};
	} else if (isOpen && !task) {
		// 新規タスクの場合
		const now = new Date();
		const tomorrow = new Date(now);
		tomorrow.setDate(tomorrow.getDate() + 1);
		
		editingTask = {
			id: `task-${Date.now()}`,
			name: '',
			startDate: now,
			endDate: tomorrow,
			progress: 0,
			assignee: '',
			color: '#3b82f6',
			dependencies: []
		};
	}

	// 依存関係選択可能なタスク（自分自身は除外）
	$: availableTasks = allTasks.filter(t => t.id !== editingTask.id);

	const handleSave = () => {
		if (editingTask.name.trim() === '') {
			alert('タスク名を入力してください');
			return;
		}
		
		if (editingTask.startDate > editingTask.endDate) {
			alert('開始日は終了日より前に設定してください');
			return;
		}

		dispatch('save', editingTask);
		handleClose();
	};

	const handleDelete = () => {
		if (task && confirm('このタスクを削除しますか？')) {
			dispatch('delete', task.id);
			handleClose();
		}
	};

	const handleClose = () => {
		dispatch('close');
	};

	// 日付をHTMLの日付入力形式に変換
	const formatDateForInput = (date: Date): string => {
		return date.toISOString().split('T')[0];
	};

	// HTMLの日付入力から日付オブジェクトに変換
	const parseDateFromInput = (dateString: string): Date => {
		return new Date(dateString + 'T00:00:00');
	};

	// 進捗に応じた色の候補
	const colorOptions = [
		{ value: '#ef4444', label: '赤（未着手/遅延）' },
		{ value: '#3b82f6', label: '青（進行中）' },
		{ value: '#eab308', label: '黄（ほぼ完了）' },
		{ value: '#22c55e', label: '緑（完了）' },
		{ value: '#8b5cf6', label: '紫（レビュー中）' },
		{ value: '#f97316', label: 'オレンジ（優先度高）' }
	];
</script>

{#if isOpen}
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div class="modal-overlay" on:click={handleClose}>
		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div class="modal" on:click|stopPropagation>
			<div class="modal-header">
				<h3>{task ? 'タスクを編集' : '新しいタスクを追加'}</h3>
				<button class="close-btn" on:click={handleClose}>
					<X size={18} />
				</button>
			</div>

			<div class="modal-body">
				<div class="form-group">
					<label for="task-name">タスク名 *</label>
					<input
						id="task-name"
						type="text"
						bind:value={editingTask.name}
						placeholder="タスク名を入力"
						required
					/>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="start-date">開始日 *</label>
						<input
							id="start-date"
							type="date"
							value={formatDateForInput(editingTask.startDate)}
							on:change={(e) => editingTask.startDate = parseDateFromInput(e.currentTarget.value)}
							required
						/>
					</div>

					<div class="form-group">
						<label for="end-date">終了日 *</label>
						<input
							id="end-date"
							type="date"
							value={formatDateForInput(editingTask.endDate)}
							on:change={(e) => editingTask.endDate = parseDateFromInput(e.currentTarget.value)}
							required
						/>
					</div>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="assignee">担当者</label>
						<input
							id="assignee"
							type="text"
							bind:value={editingTask.assignee}
							placeholder="担当者名"
						/>
					</div>

					<div class="form-group">
						<label for="progress">進捗 (%)</label>
						<input
							id="progress"
							type="number"
							min="0"
							max="100"
							bind:value={editingTask.progress}
						/>
					</div>
				</div>

				<div class="form-group">
					<label for="color">色</label>
					<div class="color-options">
						{#each colorOptions as option}
							<label class="color-option">
								<input
									type="radio"
									bind:group={editingTask.color}
									value={option.value}
								/>
								<span 
									class="color-preview" 
									style="background-color: {option.value};"
								></span>
								<span class="color-label">{option.label}</span>
							</label>
						{/each}
					</div>
				</div>

				<!-- 依存関係選択 -->
				{#if availableTasks.length > 0}
					<div class="form-group">
						<label for="dependencies">依存関係</label>
						<div class="dependencies-container">
							<div class="dependencies-list">
								{#each availableTasks as availableTask (availableTask.id)}
									<label class="dependency-option">
										<input
											type="checkbox"
											bind:group={editingTask.dependencies}
											value={availableTask.id}
										/>
										<span class="dependency-task-name">{availableTask.name}</span>
										<span class="dependency-task-dates">
											({availableTask.startDate.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })} - 
											{availableTask.endDate.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })})
										</span>
									</label>
								{/each}
							</div>
							<div class="dependencies-help">
								<small>選択したタスクが完了してからこのタスクを開始できます</small>
							</div>
						</div>
					</div>
				{/if}
			</div>

			<div class="modal-footer">
				<div class="button-group">
					{#if task}
						<button class="delete-btn" on:click={handleDelete}>
							<Trash2 size={16} />
							削除
						</button>
					{/if}
					<button class="cancel-btn" on:click={handleClose}>キャンセル</button>
					<button class="save-btn" on:click={handleSave}>
						<Save size={16} />
						保存
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
	}

	.modal {
		background: white;
		border-radius: 8px;
		width: 90%;
		max-width: 600px;
		max-height: 90vh;
		overflow-y: auto;
		box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem;
		border-bottom: 1px solid #e2e8f0;
	}

	.modal-header h3 {
		margin: 0;
		color: #1e293b;
	}

	.close-btn {
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: #64748b;
		padding: 0;
		width: 30px;
		height: 30px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
	}

	.close-btn:hover {
		background: #f1f5f9;
	}

	.modal-body {
		padding: 1.5rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	label {
		display: block;
		margin-bottom: 0.5rem;
		font-weight: 500;
		color: #374151;
	}

	input[type="text"],
	input[type="date"],
	input[type="number"] {
		width: 100%;
		padding: 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 4px;
		font-size: 1rem;
		box-sizing: border-box;
	}

	input[type="text"]:focus,
	input[type="date"]:focus,
	input[type="number"]:focus {
		outline: none;
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.color-options {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.5rem;
	}

	.color-option {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		padding: 0.5rem;
		border-radius: 4px;
		transition: background-color 0.2s;
	}

	.color-option:hover {
		background: #f8fafc;
	}

	.color-preview {
		width: 20px;
		height: 20px;
		border-radius: 50%;
		border: 2px solid #e2e8f0;
	}

	.color-label {
		font-size: 0.9rem;
	}

	.modal-footer {
		padding: 1.5rem;
		border-top: 1px solid #e2e8f0;
		background: #f8fafc;
	}

	.button-group {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	.delete-btn {
		background: #ef4444;
		color: white;
		border: none;
		padding: 0.75rem 1.5rem;
		border-radius: 4px;
		cursor: pointer;
		font-size: 1rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.delete-btn:hover {
		background: #dc2626;
	}

	.cancel-btn {
		background: #6b7280;
		color: white;
		border: none;
		padding: 0.75rem 1.5rem;
		border-radius: 4px;
		cursor: pointer;
		font-size: 1rem;
	}

	.cancel-btn:hover {
		background: #4b5563;
	}

	.save-btn {
		background: #3b82f6;
		color: white;
		border: none;
		padding: 0.75rem 1.5rem;
		border-radius: 4px;
		cursor: pointer;
		font-size: 1rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.save-btn:hover {
		background: #2563eb;
	}

	/* 依存関係選択のスタイル */
	.dependencies-container {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.dependencies-list {
		max-height: 200px;
		overflow-y: auto;
		border: 1px solid #e2e8f0;
		border-radius: 4px;
		padding: 0.5rem;
	}

	.dependency-option {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem;
		border-radius: 4px;
		cursor: pointer;
		transition: background-color 0.2s ease;
	}

	.dependency-option:hover {
		background: #f8fafc;
	}

	.dependency-task-name {
		font-weight: 500;
	}

	.dependency-task-dates {
		color: #6b7280;
		font-size: 0.875rem;
	}

	.dependencies-help {
		color: #6b7280;
		font-size: 0.875rem;
	}

	@media (max-width: 640px) {
		.form-row {
			grid-template-columns: 1fr;
		}

		.color-options {
			grid-template-columns: 1fr;
		}

		.button-group {
			flex-direction: column;
		}
	}
</style>