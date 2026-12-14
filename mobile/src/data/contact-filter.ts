//hides phone numbers and email address in chat messages until a booking is confirmed
//first contacts and payments stay in careB (insurance, refunds, reviews)

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE = /\(?\+?\d[\d\s().-]{6,}\d/g; //digits with optional +, spaces, parentheses, dots, and dashes
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HIDDEN = '[hidden until booking is confirmed]';

export const hideContactInfo = (text: string) => {
    let hidden = false;
    const result = text.replace(EMAIL, () => {
        hidden = true;
        return HIDDEN;
    })
    .replace(PHONE, () => {
        hidden = true;
        return HIDDEN;
    }).replace(PHONE, (m) => {
    //keep dates, times and prices: a phone number has at least 8 digits
    if (ISO_DATE.test(m.trim()) || m.replace(/\D/g, '').length < 8) return m;
    hidden = true;
    return HIDDEN;
});
return { text: result, hidden };
};