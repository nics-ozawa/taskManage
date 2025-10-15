<script lang="ts">
	import { projectStore } from '$lib/stores/projectStore';
	import { sampleProject, smallProject } from '$lib/data/sampleData';
	import type { Project } from '$lib/types';
	import { goto } from '$app/navigation';
	import { Plus, Calendar, Users, Trash2, Database } from 'lucide-svelte';

	let projects: Project[] = [];
	let showCreateForm = false;
	let newProjectName = '';
	let newProjectDescription = '';

	// ストアの購読
	projectStore.subscribe(value => {
		projects = value;
	});

	// 新しいプロジェクトを作成
	const createProject = () => {
		if (newProjectName.trim() === '') {
			alert('プロジェクト名を入力してください');
			return;
		}

		const now = new Date();
		const oneMonthLater = new Date(now);
		oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);

		const newProject: Project = {
			id: `project-${Date.now()}`,
			name: newProjectName.trim(),
			description: newProjectDescription.trim(),
			startDate: now,
			endDate: oneMonthLater,
			tasks: []
		};

		projectStore.addProject(newProject);
		
		// フォームをリセット
		newProjectName = '';
		newProjectDescription = '';
		showCreateForm = false;

		// 新しいプロジェクトのページに移動
		goto(`/project/${newProject.id}`);
	};

	// プロジェクトを削除
	const deleteProject = (project: Project) => {
		if (confirm(`プロジェクト「${project.name}」を削除しますか？`)) {
			projectStore.deleteProject(project.id);
		}
	};

	// サンプルデータをインポート
	const importSampleData = () => {
		if (confirm('サンプルプロジェクトを追加しますか？')) {
			projectStore.addProject(smallProject);
			projectStore.addProject(sampleProject);
		}
	};

	// 日付をフォーマット
	const formatDate = (date: Date): string => {
		return date.toLocaleDateString('ja-JP');
	};
</script>

<svelte:head>
	<title>プロジェクト一覧 - ガントチャートアプリ</title>
</svelte:head>

<main>
	<div class="header">
		<h1>📊 プロジェクト一覧</h1>
		<div class="header-actions">
			<button class="btn btn-secondary" on:click={importSampleData}>
				<Database size={16} />
				サンプルデータを追加
			</button>
			<button class="btn btn-primary" on:click={() => showCreateForm = true}>
				<Plus size={16} />
				新しいプロジェクト
			</button>
		</div>
	</div>

	{#if showCreateForm}
		<div class="create-form">
			<h3>新しいプロジェクトを作成</h3>
			<div class="form-group">
				<label for="project-name">プロジェクト名 *</label>
				<input
					id="project-name"
					type="text"
					bind:value={newProjectName}
					placeholder="プロジェクト名を入力"
					required
				/>
			</div>
			<div class="form-group">
				<label for="project-description">説明</label>
				<textarea
					id="project-description"
					bind:value={newProjectDescription}
					placeholder="プロジェクトの説明（任意）"
					rows="3"
				></textarea>
			</div>
			<div class="form-actions">
				<button class="btn btn-secondary" on:click={() => showCreateForm = false}>
					キャンセル
				</button>
				<button class="btn btn-primary" on:click={createProject}>
					作成
				</button>
			</div>
		</div>
	{/if}

	<div class="projects-container">
		{#if projects.length === 0}
			<div class="empty-state">
				<h3>プロジェクトがありません</h3>
				<p>新しいプロジェクトを作成するか、サンプルデータを追加してください。</p>
			</div>
		{:else}
			<div class="projects-grid">
				{#each projects as project}
					<div class="project-card">
						<div class="project-header">
							<h3>
								<a href="/project/{project.id}">{project.name}</a>
							</h3>
							<button 
								class="delete-btn"
								on:click={() => deleteProject(project)}
								title="プロジェクトを削除"
							>
								<Trash2 size={16} />
							</button>
						</div>
						
						{#if project.description}
							<p class="project-description">{project.description}</p>
						{/if}

						<div class="project-meta">
							<div class="meta-item">
								<span class="label">
									<Calendar size={14} />
									期間:
								</span>
								<span>{formatDate(project.startDate)} - {formatDate(project.endDate)}</span>
							</div>
							<div class="meta-item">
								<span class="label">
									<Users size={14} />
									タスク数:
								</span>
								<span>{project.tasks.length}個</span>
							</div>
						</div>

						<div class="project-actions">
							<a href="/project/{project.id}" class="btn btn-primary">
								ガントチャートを開く
							</a>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</main>

<style>
	main {
		max-width: 1200px;
		margin: 0 auto;
		padding: 2rem;
		min-height: 100vh;
		background: #f8fafc;
	}

	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.header h1 {
		margin: 0;
		color: #1e293b;
		font-size: 2.5rem;
	}

	.header-actions {
		display: flex;
		gap: 1rem;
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

	.btn-primary {
		background: #3b82f6;
		color: white;
	}

	.btn-primary:hover {
		background: #2563eb;
	}

	.btn-secondary {
		background: #6b7280;
		color: white;
	}

	.btn-secondary:hover {
		background: #4b5563;
	}

	.create-form {
		background: white;
		padding: 2rem;
		border-radius: 8px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		margin-bottom: 2rem;
	}

	.create-form h3 {
		margin: 0 0 1.5rem 0;
		color: #1e293b;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-group label {
		display: block;
		margin-bottom: 0.5rem;
		font-weight: 500;
		color: #374151;
	}

	.form-group input,
	.form-group textarea {
		width: 100%;
		padding: 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 4px;
		font-size: 1rem;
		box-sizing: border-box;
	}

	.form-group input:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.form-actions {
		display: flex;
		gap: 1rem;
		justify-content: flex-end;
	}

	.projects-container {
		min-height: 400px;
	}

	.empty-state {
		text-align: center;
		padding: 4rem 2rem;
		color: #64748b;
	}

	.empty-state h3 {
		margin: 0 0 1rem 0;
		color: #374151;
	}

	.projects-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: 1.5rem;
	}

	.project-card {
		background: white;
		border-radius: 8px;
		padding: 1.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		transition: transform 0.2s ease, box-shadow 0.2s ease;
	}

	.project-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
	}

	.project-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1rem;
	}

	.project-header h3 {
		margin: 0;
		flex: 1;
	}

	.project-header a {
		color: #1e293b;
		text-decoration: none;
	}

	.project-header a:hover {
		color: #3b82f6;
	}

	.delete-btn {
		background: none;
		border: none;
		color: #ef4444;
		cursor: pointer;
		padding: 0.5rem;
		width: 36px;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 6px;
		transition: all 0.2s ease;
	}

	.delete-btn:hover {
		background: #fee2e2;
	}

	.project-description {
		color: #64748b;
		margin-bottom: 1rem;
		line-height: 1.5;
	}

	.project-meta {
		margin-bottom: 1.5rem;
	}

	.meta-item {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
		font-size: 0.9rem;
	}

	.meta-item .label {
		font-weight: 500;
		color: #374151;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.meta-item span:last-child {
		color: #64748b;
	}

	.project-actions {
		text-align: center;
	}

	@media (max-width: 768px) {
		.header {
			flex-direction: column;
			align-items: stretch;
		}

		.header-actions {
			justify-content: center;
		}

		.projects-grid {
			grid-template-columns: 1fr;
		}

		.form-actions {
			flex-direction: column;
		}
	}
</style>
