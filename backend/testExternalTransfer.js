import dotenv from "dotenv";
import SibApiV3Sdk from "sib-api-v3-sdk";

dotenv.config();

// Debug
console.log("BREVO API KEY:", process.env.BREVO_API_KEY);
console.log("SENDER EMAIL:", process.env.BREVO_SENDER_EMAIL);
console.log("SENDER NAME:", process.env.BREVO_SENDER_NAME);

const client = SibApiV3Sdk.ApiClient.instance;
client.authentications["api-key"].apiKey = process.env.BREVO_API_KEY;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

const sendTestEmail = async () => {
  try {
    const result = await apiInstance.sendTransacEmail({
      sender: {
        email: process.env.BREVO_SENDER_EMAIL,
        name: process.env.BREVO_SENDER_NAME,
      },
      to: [
        {
          email: "magajimujittapha5@gmail.com", // canza idan kana so
          name: "Test User",
        },
      ],
      subject: "Fintetch Email Test",
      textContent: "Wannan test email ne daga Brevo.",
    });

    console.log("✅ Email sent successfully:");
    console.log(result);
  } catch (error) {
    console.error("❌ Error sending email:");
    console.log(error.response?.text || error.message);
  }
};

sendTestEmail();