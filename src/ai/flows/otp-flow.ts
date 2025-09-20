'use server';
/**
 * @fileOverview An AI agent for sending and verifying OTPs via Twilio.
 * 
 * - sendOtp - Sends an OTP to a user's phone number.
 * - verifyOtp - Verifies the OTP provided by the user.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { Twilio } from 'twilio';

// Ensure environment variables are loaded
import 'dotenv/config';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

if (!accountSid || !authToken || !twilioPhoneNumber) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn("Twilio credentials not found. OTP functionality will be mocked.");
  } else {
    throw new Error('Twilio credentials must be set in production environment.');
  }
}

const twilioClient = accountSid && authToken ? new Twilio(accountSid, authToken) : null;

// In-memory store for OTPs for this simulation. In production, use a more persistent store like a database.
const otpStore: Record<string, { otp: string; timestamp: number }> = {};
const OTP_EXPIRY_TIME = 5 * 60 * 1000; // 5 minutes

const SendOtpSchema = z.object({
  phone: z.string().length(10, "Phone number must be 10 digits."),
});
export type SendOtpInput = z.infer<typeof SendOtpSchema>;

const sendOtpFlow = ai.defineFlow(
  {
    name: 'sendOtpFlow',
    inputSchema: SendOtpSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ phone }) => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const fullPhoneNumber = `+91${phone}`;

    otpStore[fullPhoneNumber] = { otp, timestamp: Date.now() };

    if (!twilioClient) {
        console.log(`Mock OTP for ${fullPhoneNumber}: ${otp}`);
        return { success: true, message: 'OTP sent successfully (mocked).' };
    }

    try {
      await twilioClient.messages.create({
        body: `Your SecureVote verification code is: ${otp}`,
        from: twilioPhoneNumber,
        to: fullPhoneNumber,
      });
      return { success: true, message: 'OTP sent successfully.' };
    } catch (error) {
      console.error('Twilio Error:', error);
      return { success: false, message: 'Failed to send OTP.' };
    }
  }
);
export const sendOtp = sendOtpFlow;


const VerifyOtpSchema = z.object({
  phone: z.string().length(10, "Phone number must be 10 digits."),
  otp: z.string().length(6, "OTP must be 6 digits."),
});
export type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;

const verifyOtpFlow = ai.defineFlow(
  {
    name: 'verifyOtpFlow',
    inputSchema: VerifyOtpSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ phone, otp }) => {
    const fullPhoneNumber = `+91${phone}`;
    const storedOtpData = otpStore[fullPhoneNumber];

    if (!storedOtpData) {
      return { success: false, message: 'OTP not found or expired. Please try again.' };
    }
    
    const isExpired = (Date.now() - storedOtpData.timestamp) > OTP_EXPIRY_TIME;
    if(isExpired) {
        delete otpStore[fullPhoneNumber];
        return { success: false, message: 'OTP has expired. Please request a new one.' };
    }

    if (storedOtpData.otp === otp) {
      delete otpStore[fullPhoneNumber]; // OTP is single-use
      return { success: true, message: 'OTP verified successfully.' };
    } else {
      return { success: false, message: 'Invalid OTP.' };
    }
  }
);
export const verifyOtp = verifyOtpFlow;
