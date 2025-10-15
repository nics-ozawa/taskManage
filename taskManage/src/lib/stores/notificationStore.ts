import { writable } from 'svelte/store';
import type { Task } from '../types';

export interface Notification {
	id: string;
	type: 'deadline' | 'overdue' | 'completed' | 'info';
	title: string;
	message: string;
	taskId?: string;
	timestamp: Date;
	read: boolean;
}

export const notificationsStore = writable<Notification[]>([]);

// 通知を追加
export const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
	const newNotification: Notification = {
		...notification,
		id: `notification-${Date.now()}-${Math.random()}`,
		timestamp: new Date(),
		read: false
	};
	
	notificationsStore.update(notifications => [newNotification, ...notifications]);
	
	// 5秒後に自動削除（info以外）
	if (notification.type !== 'info') {
		setTimeout(() => {
			removeNotification(newNotification.id);
		}, 5000);
	}
	
	return newNotification.id;
};

// 通知を削除
export const removeNotification = (id: string) => {
	notificationsStore.update(notifications =>
		notifications.filter(notification => notification.id !== id)
	);
};

// 通知を既読にする
export const markAsRead = (id: string) => {
	notificationsStore.update(notifications =>
		notifications.map(notification =>
			notification.id === id ? { ...notification, read: true } : notification
		)
	);
};

// すべての通知をクリア
export const clearAllNotifications = () => {
	notificationsStore.set([]);
};

// タスクの期限チェック
export const checkTaskDeadlines = (tasks: Task[]) => {
	const now = new Date();
	const tomorrow = new Date(now);
	tomorrow.setDate(tomorrow.getDate() + 1);
	
	tasks.forEach(task => {
		const deadline = new Date(task.endDate);
		const timeDiff = deadline.getTime() - now.getTime();
		const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
		
		// 期限切れ
		if (daysDiff < 0 && task.progress < 100) {
			addNotification({
				type: 'overdue',
				title: '期限切れ',
				message: `タスク「${task.name}」の期限が過ぎています`,
				taskId: task.id
			});
		}
		// 期限1日前
		else if (daysDiff === 1 && task.progress < 100) {
			addNotification({
				type: 'deadline',
				title: '期限間近',
				message: `タスク「${task.name}」の期限が明日です`,
				taskId: task.id
			});
		}
		// 完了したタスク
		else if (task.progress === 100) {
			addNotification({
				type: 'completed',
				title: 'タスク完了',
				message: `タスク「${task.name}」が完了しました`,
				taskId: task.id
			});
		}
	});
};