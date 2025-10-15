<script lang="ts">
	import { notificationsStore, removeNotification, markAsRead } from '$lib/stores/notificationStore';
	import type { Notification } from '$lib/stores/notificationStore';
	import { X, AlertTriangle, Clock, CheckCircle, Info } from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';

	// 通知タイプに対応するアイコンと色
	const getNotificationStyle = (type: Notification['type']) => {
		switch (type) {
			case 'deadline':
				return { icon: Clock, color: '#eab308', bg: '#fef3c7' };
			case 'overdue':
				return { icon: AlertTriangle, color: '#ef4444', bg: '#fee2e2' };
			case 'completed':
				return { icon: CheckCircle, color: '#22c55e', bg: '#d1fae5' };
			case 'info':
			default:
				return { icon: Info, color: '#3b82f6', bg: '#dbeafe' };
		}
	};

	const handleNotificationClick = (notification: Notification) => {
		markAsRead(notification.id);
	};

	const handleClose = (id: string) => {
		removeNotification(id);
	};
</script>

<div class="notifications-container">
	{#each $notificationsStore as notification (notification.id)}
		{@const style = getNotificationStyle(notification.type)}
		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div 
			class="notification"
			class:read={notification.read}
			style="border-left-color: {style.color}; background-color: {style.bg};"
			in:fly={{ x: 300, duration: 300 }}
			out:fade={{ duration: 200 }}
			on:click={() => handleNotificationClick(notification)}
		>
			<div class="notification-icon" style="color: {style.color};">
				<svelte:component this={style.icon} size={20} />
			</div>
			
			<div class="notification-content">
				<h4 class="notification-title">{notification.title}</h4>
				<p class="notification-message">{notification.message}</p>
				<span class="notification-time">
					{notification.timestamp.toLocaleTimeString('ja-JP', { 
						hour: '2-digit', 
						minute: '2-digit' 
					})}
				</span>
			</div>
			
			<button 
				class="notification-close"
				on:click|stopPropagation={() => handleClose(notification.id)}
				title="通知を閉じる"
			>
				<X size={16} />
			</button>
		</div>
	{/each}
</div>

<style>
	.notifications-container {
		position: fixed;
		top: 80px;
		right: 20px;
		z-index: 1000;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		max-width: 350px;
	}

	.notification {
		background: white;
		border: 1px solid #e2e8f0;
		border-left: 4px solid;
		border-radius: 8px;
		padding: 1rem;
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.notification:hover {
		transform: translateX(-5px);
		box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
	}

	.notification.read {
		opacity: 0.7;
	}

	.notification-icon {
		flex-shrink: 0;
		margin-top: 0.125rem;
	}

	.notification-content {
		flex: 1;
		min-width: 0;
	}

	.notification-title {
		margin: 0 0 0.25rem 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
	}

	.notification-message {
		margin: 0 0 0.5rem 0;
		font-size: 0.8rem;
		color: #6b7280;
		line-height: 1.4;
	}

	.notification-time {
		font-size: 0.75rem;
		color: #9ca3af;
	}

	.notification-close {
		background: none;
		border: none;
		color: #9ca3af;
		cursor: pointer;
		padding: 0.25rem;
		border-radius: 4px;
		flex-shrink: 0;
		transition: all 0.2s ease;
	}

	.notification-close:hover {
		background: rgba(0, 0, 0, 0.1);
		color: #6b7280;
	}

	/* ダークモード対応 */
	:global(.dark) .notification {
		background: var(--surface);
		border-color: var(--border-primary);
		color: var(--text-primary);
	}

	:global(.dark) .notification-title {
		color: var(--text-primary);
	}

	:global(.dark) .notification-message {
		color: var(--text-secondary);
	}

	:global(.dark) .notification-time {
		color: var(--text-tertiary);
	}

	:global(.dark) .notification-close {
		color: var(--text-tertiary);
	}

	:global(.dark) .notification-close:hover {
		background: var(--bg-tertiary);
		color: var(--text-secondary);
	}

	/* モバイル対応 */
	@media (max-width: 640px) {
		.notifications-container {
			left: 20px;
			right: 20px;
			max-width: none;
		}
	}
</style>