
"use client";

import { LocalNotifications, type Notification } from '@capacitor/local-notifications';
import type { Notification as AppNotification } from '@/types'; // Import our app's Notification type

const DAILY_REMINDER_ID = 101;
const WEEKLY_SUMMARY_ID = 102;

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
                    hour: 20, // 8 PM
                    minute: 0,
                },
                repeats: true,
            },
            sound: undefined,
            smallIcon: 'ic_stat_icon_config_sample',
            iconColor: '#67C7A3'
        };

        const result = await LocalNotifications.schedule({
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
                    hour: 10,   // 10 AM
                    minute: 0,
                },
                repeats: true,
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

export const cancelNotification = async (id: number) => {
    try {
        const pending = await LocalNotifications.getPending();
        const notificationExists = pending.notifications.some(n => n.id === id);
        if (notificationExists) {
            await LocalNotifications.cancel({ notifications: [{ id }] });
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
