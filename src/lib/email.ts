import { Resend } from 'resend';

// Initializing Resend with the provided API key
const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailData {
    to_email: string;
    to_name: string;
    subject: string;
    message?: string;
    html?: string;
}

export const EmailService = {
    send: async (data: EmailData) => {
        try {
            console.log("--------------- SENDING EMAIL VIA RESEND ---------------");
            console.log("To:", data.to_email);
            console.log("Subject:", data.subject);

            const result = await resend.emails.send({
                from: 'Dunya+ <onboarding@resend.dev>', // You should verify your domain in Resend to change this
                to: data.to_email,
                subject: data.subject,
                html: data.html || `<p>${data.message}</p>`,
            });

            console.log("Resend Result:", result);
            console.log("------------------------------------------------------");
            return result;
        } catch (error) {
            console.error("Error sending email via Resend:", error);
            throw error;
        }
    },

    sendWelcomeEmail: async (toEmail: string, toName: string) => {
        const logoUrl = `${process.env.NEXTAUTH_URL || ''}/assets/brand/logo.png`;

        const html = `
            <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; text-align: right;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #16a34a; font-size: 28px; margin: 0;">دُنيا بلس | Dunya+</h1>
                </div>
                <h2 style="color: #1e293b; font-size: 24px;">أهلاً بك يا ${toName}! 🌟</h2>
                <p style="color: #475569; font-size: 16px; line-height: 1.8;">
                    نحن سعيدون جداً بانضمامك لعائلة **دُنيا بلس**. هذا التطبيق صُمم ليكون رفيقك في رحلة التطوير الذاتي والالتزام الديني والمالي.
                </p>
                
                <div style="background-color: #f8fafc; padding: 20px; border-radius: 12px; margin: 25px 0; border-right: 4px solid #16a34a;">
                    <h3 style="color: #1e293b; font-size: 18px; margin-top: 0;">ماذا ينتظرك في دُنيا بلس؟</h3>
                    <ul style="color: #475569; font-size: 15px; padding-right: 20px; line-height: 1.6;">
                        <li><strong>نظام الالتزام الديني:</strong> تتبع صلواتك، أذكارك وقراءتك للقرآن.</li>
                        <li><strong>الإدارة المالية:</strong> راقب دخلك ومصاريفك وحقق أهدافك المالية.</li>
                        <li><strong>الصحة والرياضة:</strong> تابع وزنك ووجباتك اليومية ونشاطك.</li>
                        <li><strong>تطوير الذات:</strong> نظم كتبك، دوراتك التدريبية ومهامك اليومية.</li>
                    </ul>
                </div>

                <div style="text-align: center; margin-top: 35px;">
                    <a href="${process.env.NEXTAUTH_URL || '#'}" style="background-color: #16a34a; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px;">ابدأ رحلة التغيير الآن</a>
                </div>

                <p style="color: #64748b; font-size: 14px; margin-top: 40px; text-align: center;">
                    إذا كان لديك أي استفسار، نحن هنا لمساعدتك دائماً.
                </p>
                <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;" />
                <p style="color: #94a3b8; font-size: 12px; text-align: center;">
                    هذا البريد مرسل من نظام دُنيا بلس التلقائي.
                </p>
            </div>
        `;

        return EmailService.send({
            to_email: toEmail,
            to_name: toName,
            subject: "مرحباً بك في دُنيا بلس - رحلة التميز تبدأ الآن",
            html: html
        });
    }
};
