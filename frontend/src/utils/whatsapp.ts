/**
 * Formats a phone number for WhatsApp direct chat
 * Ensures standard country code (91 for India if 10 digits) and removes non-numeric chars
 */
export const formatWhatsAppPhone = (phone?: string): string => {
  if (!phone) return "";
  let digits = String(phone).replace(/\D/g, "");
  // Remove leading zeros
  while (digits.startsWith("0")) {
    digits = digits.substring(1);
  }
  // If starts with 910 and has 13 digits, remove the 0 after 91
  if (digits.startsWith("910") && digits.length === 13) {
    digits = "91" + digits.substring(3);
  }
  // If 10 digits (standard Indian mobile number), prepend 91
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return digits;
};

/**
 * Returns direct WhatsApp chat URL that bypasses the search/landing page and opens client's chat directly
 */
export const getDirectWhatsAppUrl = (phone?: string, message?: string): string => {
  const formattedPhone = formatWhatsAppPhone(phone);
  if (!formattedPhone) return "";
  const encodedText = message ? encodeURIComponent(message) : "";

  // If user is on a mobile device (Android, iPhone), use api.whatsapp.com to launch WhatsApp app directly
  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    return `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodedText}`;
  }

  // On desktop browsers (Chrome, Edge, Windows), use web.whatsapp.com/send/?phone= directly
  // This bypasses the intermediate wa.me landing page and directly loads the client's chat in WhatsApp Web!
  return `https://web.whatsapp.com/send/?phone=${formattedPhone}&text=${encodedText}`;
};

/**
 * Native desktop protocol link (opens installed WhatsApp Desktop Windows/Mac app directly)
 */
export const getWhatsAppDesktopAppUrl = (phone?: string, message?: string): string => {
  const formattedPhone = formatWhatsAppPhone(phone);
  if (!formattedPhone) return "";
  const encodedText = message ? encodeURIComponent(message) : "";
  return `whatsapp://send?phone=${formattedPhone}&text=${encodedText}`;
};

/**
 * Universal api.whatsapp.com URL (compatible with both desktop app & web fallback)
 */
export const getWhatsAppApiUrl = (phone?: string, message?: string): string => {
  const formattedPhone = formatWhatsAppPhone(phone);
  if (!formattedPhone) return "";
  const encodedText = message ? encodeURIComponent(message) : "";
  return `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodedText}`;
};

/**
 * Opens WhatsApp directly in client's chat
 */
export const openDirectWhatsApp = (phone?: string, message?: string): Window | null => {
  const url = getDirectWhatsAppUrl(phone, message);
  if (!url) return null;
  return window.open(url, "_blank");
};

export const MEMBERSHIP_RULES_POLICY_TEXT =
  `*ONE TWO LIFESTYLE FITNESS STUDIO*\n` +
  `*MEMBERSHIP RULES & PACKAGE POLICY*\n` +
  `PALAVAKKAM, ECR, CHENNAI – 600041\n\n` +
  `*1. Membership & Payment Rules*\n` +
  `• Membership fees must be paid in advance.\n` +
  `• Membership starts from the date of activation.\n` +
  `• All packages have fixed validity periods.\n` +
  `• Membership is strictly non-transferable.\n` +
  `• No refunds or cancellations after activation.\n` +
  `• Membership cannot be shared with another person.\n\n` +
  `*2. Package Validity Rules*\n` +
  `• Monthly, quarterly and annual packages are valid only for their respective periods.\n` +
  `• Membership validity will not be extended for holidays, personal travel or absence.\n` +
  `• No extensions will be provided for unused days.\n` +
  `• Expired memberships must be renewed before entering the gym.\n` +
  `• Promotional offers are subject to their stated terms.\n\n` +
  `*3. Attendance & Gym Usage*\n` +
  `• Members must register their attendance.\n` +
  `• Follow gym timings strictly.\n` +
  `• Proper gym attire and footwear are compulsory.\n` +
  `• Bring your own workout towel.\n` +
  `• Clean equipment after use.\n` +
  `• Return weights and equipment to their proper places.\n\n` +
  `*4. Discipline & Behaviour*\n` +
  `• Respect trainers, staff and fellow members.\n` +
  `• Misbehaviour, harassment or abusive language will not be tolerated.\n` +
  `• Smoking and alcohol are strictly prohibited inside the gym.\n` +
  `• Do not damage gym equipment.\n` +
  `• Follow trainer and management instructions.\n\n` +
  `*5. Personal Training*\n` +
  `• Personal training is a separate paid service.\n` +
  `• PT fees must be paid in advance.\n` +
  `• PT sessions are subject to the agreed schedule and validity.\n` +
  `• Personal training must be arranged through management.\n\n` +
  `*6. Management Rights*\n` +
  `Management reserves the right to:\n` +
  `• Suspend membership for serious misconduct.\n` +
  `• Change gym timings when necessary, with notice.\n` +
  `• Update package prices and offers.\n` +
  `• Take appropriate action against violations of gym rules.\n\n` +
  `*THANK YOU!*\n` +
  `_YOUR FITNESS. YOUR DISCIPLINE. YOUR SUCCESS._\n` +
  `*ONE TWO LIFESTYLE FITNESS STUDIO*`;



