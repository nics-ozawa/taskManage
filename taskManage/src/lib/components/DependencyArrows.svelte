<script lang="ts">
	import type { Task, GanttChartConfig } from '$lib/types';
	
	export let tasks: Task[];
	export let config: GanttChartConfig;
	export let dateRange: Date[];
	
	// タスクの位置を計算する関数
	const getTaskPosition = (task: Task): { left: number; width: number; centerX: number; taskIndex: number } => {
		const startIndex = dateRange.findIndex(date => 
			date.toDateString() === task.startDate.toDateString()
		);
		const endIndex = dateRange.findIndex(date => 
			date.toDateString() === task.endDate.toDateString()
		);
		
		const left = startIndex >= 0 ? startIndex * 30 : 0;
		const width = endIndex >= startIndex ? (endIndex - startIndex + 1) * 30 : 30;
		const centerX = left + width / 2;
		const taskIndex = tasks.findIndex(t => t.id === task.id);
		
		return { left, width, centerX, taskIndex };
	};
	
	// 依存関係の矢印データを生成
	$: dependencies = tasks.flatMap(task => {
		if (!task.dependencies || task.dependencies.length === 0) return [];
		
		return task.dependencies.map(depId => {
			const dependentTask = tasks.find(t => t.id === depId);
			if (!dependentTask) return null;
			
			const fromPos = getTaskPosition(dependentTask);
			const toPos = getTaskPosition(task);
			
			// タスクの垂直位置を計算
			const fromY = (fromPos.taskIndex + 0.5) * config.rowHeight;
			const toY = (toPos.taskIndex + 0.5) * config.rowHeight;
			
			return {
				id: `${depId}-${task.id}`,
				fromX: fromPos.left + fromPos.width, // 依存元タスクの終端
				fromY,
				toX: toPos.left, // 依存先タスクの開始
				toY,
				fromTask: dependentTask,
				toTask: task
			};
		}).filter((arrow): arrow is NonNullable<typeof arrow> => arrow !== null);
	});
	
	// SVGパスを生成
	const createArrowPath = (arrow: any): string => {
		const { fromX, fromY, toX, toY } = arrow;
		
		// 矢印の形状を計算
		const dx = toX - fromX;
		const dy = toY - fromY;
		
		// ベジェ曲線制御点
		const midX = fromX + dx * 0.5;
		const controlX1 = fromX + Math.min(dx * 0.5, 50);
		const controlX2 = toX - Math.min(dx * 0.5, 50);
		
		return `M ${fromX} ${fromY} C ${controlX1} ${fromY}, ${controlX2} ${toY}, ${toX - 8} ${toY}`;
	};
	
	// 矢印の頭を生成
	const createArrowHead = (arrow: any): string => {
		const { toX, toY } = arrow;
		return `M ${toX} ${toY} L ${toX - 8} ${toY - 4} L ${toX - 8} ${toY + 4} Z`;
	};
</script>

{#if config.showDependencies && dependencies.length > 0}
	<svg class="dependency-arrows" xmlns="http://www.w3.org/2000/svg">
		<defs>
			<marker id="arrowhead" markerWidth="10" markerHeight="7" 
					refX="9" refY="3.5" orient="auto" markerUnits="strokeWidth">
				<polygon points="0 0, 10 3.5, 0 7" fill="#64748b" />
			</marker>
		</defs>
		
		{#each dependencies as arrow (arrow.id)}
			<g class="dependency-arrow" data-from="{arrow.fromTask.id}" data-to="{arrow.toTask.id}">
				<!-- 矢印の線 -->
				<path 
					d={createArrowPath(arrow)}
					stroke="#64748b"
					stroke-width="2"
					fill="none"
					marker-end="url(#arrowhead)"
					class="arrow-line"
				/>
				
				<!-- ホバー時の太い線（当たり判定用） -->
				<path 
					d={createArrowPath(arrow)}
					stroke="transparent"
					stroke-width="8"
					fill="none"
					class="arrow-hitbox"
				/>
				
				<!-- 依存関係情報のツールチップ用 -->
				<title>
					{arrow.fromTask.name} → {arrow.toTask.name}
				</title>
			</g>
		{/each}
	</svg>
{/if}

<style>
	.dependency-arrows {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 10;
	}
	
	.dependency-arrow {
		pointer-events: all;
	}
	
	.arrow-line {
		transition: stroke-width 0.2s ease, stroke 0.2s ease;
	}
	
	.dependency-arrow:hover .arrow-line {
		stroke: #3b82f6;
		stroke-width: 3;
	}
	
	.arrow-hitbox:hover {
		cursor: pointer;
	}
</style>