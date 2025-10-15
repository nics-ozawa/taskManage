<script lang="ts">
	import { page } from '$app/stores';
	import { projectStore } from '$lib/stores/projectStore';
	import GanttChart from '$lib/components/GanttChart.svelte';
	import CalendarView from '$lib/components/CalendarView.svelte';
	import NotificationPanel from '$lib/components/NotificationPanel.svelte';
	import type { Project } from '$lib/types';
	import { goto } from '$app/navigation';
	import { browser } from '$app/environment';
	import { ArrowLeft, Trash2, Download, Upload, FileJson, FileSpreadsheet, Calendar, BarChart3, Bell } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { exportToJSON, exportToCSV, importFromJSON, importFromCSV } from '$lib/exportUtils';
	import { addNotification, checkTaskDeadlines } from '$lib/stores/notificationStore';

	let project: Project | null = null;
	let projectId: string | undefined;
	let loading = true;
	let showExportMenu = false;
	let fileInput: HTMLInputElement;
	let viewMode: 'gantt' | 'calendar' = 'gantt';

	// URLパラメータからプロジェクトIDを取得
	$: projectId = $page.params.id;

	// プロジェクトデータを取得（クライアントサイドでのみ実行）
	onMount(() => {
		if (projectId && browser) {
			const foundProject = projectStore.getProject(projectId);
			project = foundProject || null;
			if (!foundProject) {
				// プロジェクトが見つからない場合は一覧ページに戻る
				goto('/');
			} else {
				// プロジェクト読み込み時に期限チェック
				checkTaskDeadlines(foundProject.tasks);
				addNotification({
					type: 'info',
					title: 'プロジェクト読み込み完了',
					message: `「${foundProject.name}」を読み込みました`
				});
			}
		}
		loading = false;
	});

	// プロジェクト更新ハンドラー
	const handleProjectUpdate = (event: CustomEvent<Project>) => {
		const updatedProject = event.detail;
		projectStore.updateProject(updatedProject);
		project = updatedProject;
		
		// タスク更新時に期限チェック
		checkTaskDeadlines(updatedProject.tasks);
		
		addNotification({
			type: 'info',
			title: 'プロジェクト更新',
			message: 'プロジェクトが更新されました'
		});
	};

	// プロジェクト削除
	const deleteProject = () => {
		if (project && confirm(`プロジェクト「${project.name}」を削除しますか？`)) {
			projectStore.deleteProject(project.id);
			goto('/');
		}
	};

	// エクスポート機能
	const handleExportJSON = () => {
		if (project) {
			exportToJSON(project);
			showExportMenu = false;
		}
	};

	const handleExportCSV = () => {
		if (project) {
			exportToCSV(project);
			showExportMenu = false;
		}
	};

	// インポート機能
	const handleImportFile = (event: Event) => {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const fileExtension = file.name.split('.').pop()?.toLowerCase();
		
		if (fileExtension === 'json') {
			importFromJSON(file)
				.then(importedProject => {
					// 既存プロジェクトのIDを保持してタスクのみ更新
					const updatedProject = {
						...project!,
						tasks: [...project!.tasks, ...importedProject.tasks],
						startDate: new Date(Math.min(project!.startDate.getTime(), importedProject.startDate.getTime())),
						endDate: new Date(Math.max(project!.endDate.getTime(), importedProject.endDate.getTime()))
					};
					projectStore.updateProject(updatedProject);
					project = updatedProject;
					alert('JSONファイルからタスクをインポートしました');
				})
				.catch(error => {
					alert(`インポートエラー: ${error.message}`);
				});
		} else if (fileExtension === 'csv') {
			importFromCSV(file, project?.name || 'インポートされたプロジェクト')
				.then(importedProject => {
					const updatedProject = {
						...project!,
						tasks: [...project!.tasks, ...importedProject.tasks],
						startDate: new Date(Math.min(project!.startDate.getTime(), importedProject.startDate.getTime())),
						endDate: new Date(Math.max(project!.endDate.getTime(), importedProject.endDate.getTime()))
					};
					projectStore.updateProject(updatedProject);
					project = updatedProject;
					alert('CSVファイルからタスクをインポートしました');
				})
				.catch(error => {
					alert(`インポートエラー: ${error.message}`);
				});
		} else {
			alert('サポートされていないファイル形式です（JSON、CSVのみ対応）');
		}

		// ファイル入力をリセット
		input.value = '';
	};
</script>

<svelte:head>
	<title>{project ? project.name : 'プロジェクト'} - ガントチャートアプリ</title>
</svelte:head>

{#if loading}
	<main>
		<div class="loading">
			<p>プロジェクトを読み込み中...</p>
		</div>
	</main>
{:else if project}
	<main>
		<div class="project-header">
			<div class="breadcrumb">
				<a href="/">
					<ArrowLeft size={16} />
					プロジェクト一覧に戻る
				</a>
			</div>
			
			<div class="header-actions">
				<!-- エクスポート/インポートメニュー -->
				<div class="export-import-controls">
					<div class="export-menu" class:active={showExportMenu}>
						<button class="btn btn-secondary" on:click={() => showExportMenu = !showExportMenu}>
							<Download size={16} />
							エクスポート
						</button>
						{#if showExportMenu}
							<div class="export-dropdown">
								<button class="dropdown-item" on:click={handleExportJSON}>
									<FileJson size={16} />
									JSON形式
								</button>
								<button class="dropdown-item" on:click={handleExportCSV}>
									<FileSpreadsheet size={16} />
									CSV形式
								</button>
							</div>
						{/if}
					</div>
					
					<input
						type="file"
						accept=".json,.csv"
						bind:this={fileInput}
						on:change={handleImportFile}
						style="display: none;"
					/>
					<button class="btn btn-secondary" on:click={() => fileInput?.click()}>
						<Upload size={16} />
						インポート
					</button>
				</div>

				<button class="btn btn-danger" on:click={deleteProject}>
					<Trash2 size={16} />
					プロジェクトを削除
				</button>
			</div>
		</div>

		<!-- ビュー切り替え -->
		<div class="view-selector">
			<button 
				class="view-btn"
				class:active={viewMode === 'gantt'}
				on:click={() => viewMode = 'gantt'}
			>
				<BarChart3 size={16} />
				ガントチャート
			</button>
			<button 
				class="view-btn"
				class:active={viewMode === 'calendar'}
				on:click={() => viewMode = 'calendar'}
			>
				<Calendar size={16} />
				カレンダー
			</button>
		</div>

		<!-- コンテンツ表示 -->
		<div class="content-container">
			{#if viewMode === 'gantt'}
				<GanttChart 
					{project}
					on:projectUpdate={handleProjectUpdate}
				/>
			{:else}
				<CalendarView {project} />
			{/if}
		</div>
	</main>

	<!-- 通知パネル -->
	<NotificationPanel />
{:else}
	<main>
		<div class="loading">
			<p>プロジェクトが見つかりません。</p>
			<a href="/" class="btn btn-primary">
				<ArrowLeft size={16} />
				プロジェクト一覧に戻る
			</a>
		</div>
	</main>
{/if}

<style>
	main {
		min-height: 100vh;
		padding: 2rem;
		background: #f8fafc;
	}

	.project-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.breadcrumb a {
		color: #3b82f6;
		text-decoration: none;
		font-size: 1.1rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.breadcrumb a:hover {
		text-decoration: underline;
	}

	.header-actions {
		display: flex;
		gap: 1rem;
		align-items: center;
	}

	.export-import-controls {
		display: flex;
		gap: 0.5rem;
	}

	.export-menu {
		position: relative;
	}

	.export-dropdown {
		position: absolute;
		top: 100%;
		right: 0;
		background: white;
		border: 1px solid #e2e8f0;
		border-radius: 6px;
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
		z-index: 1000;
		min-width: 150px;
		margin-top: 0.25rem;
	}

	.dropdown-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		border: none;
		background: none;
		width: 100%;
		text-align: left;
		cursor: pointer;
		font-size: 0.875rem;
		color: #374151;
		transition: background-color 0.2s ease;
	}

	.dropdown-item:hover {
		background: #f3f4f6;
	}

	.dropdown-item:first-child {
		border-radius: 6px 6px 0 0;
	}

	.dropdown-item:last-child {
		border-radius: 0 0 6px 6px;
	}

	.view-selector {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
		background: var(--bg-secondary, #f8fafc);
		padding: 0.5rem;
		border-radius: 8px;
		border: 1px solid var(--border-primary, #e2e8f0);
	}

	.view-btn {
		background: none;
		border: none;
		color: var(--text-secondary, #6b7280);
		padding: 0.75rem 1rem;
		border-radius: 6px;
		cursor: pointer;
		font-size: 0.875rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		transition: all 0.2s ease;
	}

	.view-btn.active {
		background: var(--accent-primary, #3b82f6);
		color: white;
	}

	.view-btn:hover:not(.active) {
		background: var(--bg-tertiary, #f1f5f9);
		color: var(--text-primary, #1f2937);
	}

	.content-container {
		width: 100%;
	}

	.btn {
		padding: 0.75rem 1.5rem;
		border: none;
		border-radius: 6px;
		font-size: 1rem;
		cursor: pointer;
		text-decoration: none;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		text-align: center;
		transition: all 0.2s ease;
	}

	.btn-danger {
		background: #ef4444;
		color: white;
	}

	.btn-secondary {
		background: #6b7280;
		color: white;
	}

	.btn-primary {
		background: #3b82f6;
		color: white;
	}

	.btn-danger:hover {
		background: #dc2626;
	}

	.loading {
		text-align: center;
		padding: 4rem 2rem;
		color: #64748b;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}

	@media (max-width: 768px) {
		.project-header {
			flex-direction: column;
			align-items: stretch;
		}

		.header-actions {
			justify-content: center;
		}
	}
</style>