export const NotificationService = {
    // Request permission for notifications
    requestPermission: async () => {
        if (typeof window === "undefined" || !("Notification" in window)) {
            console.log("This browser does not support desktop notifications");
            return false;
        }

        try {
            if (Notification.permission === "granted") {
                return true;
            }

            if (Notification.permission !== "denied") {
                const permission = await Notification.requestPermission();
                return permission === "granted";
            }
        } catch (error) {
            console.error("Error requesting notification permission:", error);
        }

        return false;
    },

    // Show a notification
    show: (title: string, options?: NotificationOptions) => {
        if (typeof window === "undefined" || !("Notification" in window)) return;

        if (Notification.permission === "granted") {
            try {
                // Enhance options with default icon if not provided
                const notificationOptions: NotificationOptions = {
                    icon: "/assets/brand/icon.png",
                    badge: "/assets/brand/icon.png",
                    dir: "rtl",
                    lang: "ar",
                    ...options
                };

                return new Notification(title, notificationOptions);
            } catch (e) {
                console.error("Error showing system notification:", e);
            }
        }
    },

    // Schedule a local notification
    schedule: (title: string, options: NotificationOptions, delayMs: number) => {
        return setTimeout(() => {
            NotificationService.show(title, options);
        }, delayMs);
    }
};
