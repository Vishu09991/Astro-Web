import {z} from 'zod';
import {services} from '@/data/services';
const optionalText = (limit: number) => z.string().trim().max(limit).optional()
  .transform(value => value || undefined);

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  phone: z.string().trim().max(25)
    .regex(/^\+[\d\s()-]+$/, 'Enter a mobile number with its country code.')
    .transform(value => value.replace(/[\s()-]/g, ''))
    .pipe(z.string().regex(/^\+[1-9]\d{6,14}$/, 'Enter a mobile number with its country code.')),
  email: z.string().trim().pipe(z.union([z.email(), z.literal('')])).optional(),
  service: z.string().refine(value => value === 'general' || services.some(item => item.id === value), 'Please select a valid service.'),
  preferredDate: z.union([z.iso.date(), z.literal('')]).optional().transform(value => value || undefined),
  preferredTime: z.union([z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/), z.literal('')])
    .optional().transform(value => value || undefined),
  address: optionalText(500),
  message: optionalText(3000),
  website: z.string().max(0).optional(),
});

export type ContactEnquiry = z.output<typeof contactSchema>;
export const contactReceipt = 'Your enquiry has been accepted. A consultation is not confirmed until you receive a reply.';
export function whatsappUrl(phone:string,service:string,message='',language:'en'|'hi'='en'){const digits=phone.replace(/\D/g,'');if(digits.length<8||digits.length>15)return null;return `https://wa.me/${digits}?text=${encodeURIComponent(`${language==='hi'?`नमस्ते गुरुजी, कृपया ${service || 'परामर्श'} के बारे में जानकारी दें।`:`Namaste Guruji, I would like to enquire about ${service || 'a consultation'}.`}${message.trim()?`\n\n${message.trim()}`:''}`)}`;}
