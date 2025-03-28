export function generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
  }
  
  export async function sendOtp(mobileNumber: string, otp: string): Promise<void> {
    console.log(`Sending OTP ${otp} to ${mobileNumber}`);
    
  }
  