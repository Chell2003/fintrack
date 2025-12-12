

"use client";

import { LocalNotifications, type Notification, type Schedule, type ScheduleOn } from '@capacitor/local-notifications';
import type { Notification as AppNotification, SavingGoal, Transaction } from '@/types'; // Import our app's Notification type
import { formatCurrency } from './utils';

const DAILY_REMINDER_ID = 101;
const WEEKLY_SUMMARY_ID = 102;
const TRANSACTION_NOTIFICATION_ID_OFFSET = 20000;


// We'll use a high number range for goal IDs to avoid conflicts.
// This assumes we won't have more than 9000 goals, which is a safe bet.
const GOAL_NOTIFICATION_ID_OFFSET = 10000;

export const checkPermissions = async () => {
    return await LocalNotifications.checkPermissions();
};

export const requestPermissions = async () => {
    return await LocalNotifications.requestPermissions();
};

export const scheduleDailyReminder = async (): Promise<AppNotification | null> => {
    try {
        await cancelNotification(DAILY_REMINDER_ID); // Cancel any existing one first
        
        const dailyNotif: Omit<Notification, 'id'> = {
            title: "👋 Daily Check-in!",
            body: "Don't forget to log your income and expenses for today to stay on track.",
            schedule: {
                on: {
                    hour: 20,
                    minute: 0,
                },
                repeats: true,
                every: 'day'
            },
            sound: undefined,
            smallIcon: 'ic_stat_icon_config_sample',
            iconColor: '#67C7A3'
        };

        await LocalNotifications.schedule({
            notifications: [{ ...dailyNotif, id: DAILY_REMINDER_ID }],
        });

        console.log("Daily reminder scheduled successfully.");
        // Return a storable version of the notification
        return {
            id: String(DAILY_REMINDER_ID),
            title: dailyNotif.title,
            body: dailyNotif.body,
            createdAt: new Date(),
            read: false,
        };

    } catch (e) {
        console.error("Error scheduling daily reminder:", e);
        return null;
    }
};

export const scheduleWeeklySummary = async (): Promise<AppNotification | null> => {
    try {
        await cancelNotification(WEEKLY_SUMMARY_ID); // Cancel any existing one first
        
        const weeklyNotif: Omit<Notification, 'id'> = {
            title: "📊 Your Weekly Summary is Ready!",
            body: "Check your financial insights to see how you did this week.",
            schedule: {
                on: {
                    weekday: 1, // Monday
                    hour: 12,   // 12 PM Noon
                    minute: 0,
                },
                repeats: true,
                every: 'week'
            },
            sound: undefined,
            smallIcon: 'ic_stat_icon_config_sample',
            iconColor: '#67C7A3'
        };

        await LocalNotifications.schedule({
            notifications: [{ ...weeklyNotif, id: WEEKLY_SUMMARY_ID }],
        });

        console.log("Weekly summary scheduled successfully.");
        return {
            id: String(WEEKLY_SUMMARY_ID),
            title: weeklyNotif.title,
            body: weeklyNotif.body,
            createdAt: new Date(),
            read: false,
        };

    } catch (e) {
        console.error("Error scheduling weekly summary:", e);
        return null;
    }
};

// New function to schedule goal reminders
export const scheduleGoalReminder = async (goal: SavingGoal): Promise<AppNotification | null> => {
    if (!goal.savingMode) {
        console.log(`Goal "${goal.name}" has no saving mode. Skipping reminder.`);
        return null;
    }

    // Create a unique ID for the goal notification that is deterministic
    const notificationId = GOAL_NOTIFICATION_ID_OFFSET + parseInt(goal.id.replace(/[^0-9]/g, '').slice(-4));

    try {
        // Always cancel the previous reminder for this goal before setting a new one
        await cancelNotification(notificationId);

        const schedule: Schedule = {
            repeats: true,
            every: goal.savingMode, // 'day', 'week', or 'month'
            on: {
                hour: 12, // 12 PM Noon
                minute: 0,
            }
        };

        const goalNotif: Omit<Notification, 'id'> = {
            title: `🎯 Time to Save for "${goal.name}"!`,
            body: `It's time for your ${goal.savingMode} contribution. Keep up the great work!`,
            schedule: schedule,
            sound: undefined,
            smallIcon: 'ic_stat_icon_config_sample',
            iconColor: '#E6B86A', // Accent color for goals
        };

        await LocalNotifications.schedule({
            notifications: [{ ...goalNotif, id: notificationId }],
        });
        
        console.log(`Successfully scheduled ${goal.savingMode} reminder for goal "${goal.name}".`);

        return {
            id: String(notificationId),
            title: goalNotif.title,
            body: goalNotif.body,
            createdAt: new Date(),
            read: false,
        };

    } catch (e) {
        console.error(`Error scheduling reminder for goal "${goal.name}":`, e);
        return null;
    }
};

export const triggerTestNotification = async (type: 'daily' | 'weekly' | 'goal'): Promise<AppNotification | null> => {
    let notifOptions: Omit<Notification, 'id'>;
    const notificationId = Math.floor(Math.random() * 1000) + 200; // Random ID for test

    const schedule = {
        at: new Date(Date.now() + 1000), // Fire 1 second from now
    };

    switch (type) {
        case 'weekly':
            notifOptions = {
                title: "📊 DEMO: Weekly Summary",
                body: "This is a test of your weekly summary notification.",
                iconColor: '#67C7A3',
                schedule,
            };
            break;
        case 'goal':
            notifOptions = {
                title: "🎯 DEMO: Goal Reminder",
                body: "This is a test of a saving goal reminder.",
                iconColor: '#E6B86A',
                schedule,
            };
            break;
        case 'daily':
        default:
            notifOptions = {
                title: "👋 DEMO: Daily Check-in",
                body: "This is a test of your daily check-in notification.",
                iconColor: '#67C7A3',
                schedule,
            };
            break;
    }

    try {
        await LocalNotifications.schedule({
            notifications: [{ ...notifOptions, id: notificationId, smallIcon: 'ic_stat_icon_config_sample' }],
        });

        console.log(`Triggered test notification: ${type}`);

        return {
            id: String(notificationId),
            title: notifOptions.title,
            body: notifOptions.body,
            createdAt: new Date(),
            read: false,
        };
    } catch (e) {
        console.error(`Error triggering test notification for ${type}:`, e);
        return null;
    }
};

export const triggerTransactionNotification = async (transaction: Transaction, categoryLabel: string): Promise<AppNotification | null> => {
    try {
        const title = transaction.type === 'income' ? 'Income Logged' : 'Expense Logged';
        const body = `${categoryLabel}: ${formatCurrency(transaction.amount)}`;
        const notificationId = TRANSACTION_NOTIFICATION_ID_OFFSET + Math.floor(Math.random() * 9999);

        await LocalNotifications.schedule({
            notifications: [{
                id: notificationId,
                title,
                body,
                schedule: { at: new Date(Date.now() + 500) }, // Schedule 0.5s in the future
                smallIcon: 'ic_stat_icon_config_sample',
                iconColor: transaction.type === 'income' ? '#E6B86A' : '#67C7A3'
            }]
        });

         return {
            id: String(notificationId),
            title: title,
            body: body,
            createdAt: new Date(),
            read: false,
        };
    } catch (e) {
        console.error("Error triggering transaction notification:", e);
        return null;
    }
};


// New function to cancel a specific goal reminder
export const cancelGoalReminder = async (goalId: string) => {
    const notificationId = GOAL_NOTIFICATION_ID_OFFSET + parseInt(goalId.replace(/[^0-9]/g, '').slice(-4));
    await cancelNotification(notificationId);
    console.log(`Cancelled reminder for goal ID ${goalId}.`);
};

export const cancelNotification = async (id: number) => {
    try {
        const pending = await LocalNotifications.getPending();
        const notificationExists = pending.notifications.some(n => n.id === id);
        if (notificationExists) {
            await LocalNotifications.cancel({ notifications: [{ id: String(id) }] });
            console.log(`Notification with ID ${id} cancelled.`);
        }
    } catch (e) {
        console.error(`Error cancelling notification with ID ${id}:`, e);
    }
};

export const cancelAllNotifications = async () => {
    try {
        const pending = await LocalNotifications.getPending();
        if (pending.notifications.length > 0) {
            await LocalNotifications.cancel(pending);
            console.log("All pending notifications cancelled.");
        }
    } catch (e) {
        console.error("Error cancelling all notifications:", e);
    }
};

    
