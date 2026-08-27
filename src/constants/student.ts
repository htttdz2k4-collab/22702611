export const STUDENT = {
  mssv: '22702611',
  hoTen: 'HUYNH THE THIEN TRUONG',
};

const STUDENT_SEED = 22702611;
const LAST_DIGIT = STUDENT_SEED % 10; // 1

export const BANNER_IMAGE_ID = 20 + (STUDENT_SEED % 50); // 20 + 11 = 31
export const FLASH_SECONDS = 300 + (STUDENT_SEED % 50); // ~332s (05:32)
export const PRICE_MULTIPLIER = 20000 + (STUDENT_SEED % 50) * 100;

export const VARIANT = {
  watermarkAtTop: LAST_DIGIT % 2 === 0, // false (dưới)
  themeControl: LAST_DIGIT % 3 === 0 ? 'switch' : 'pressable', // pressable
  modalAnimation: LAST_DIGIT >= 5 ? 'slide' : 'fade', // fade
  chipsReversed: LAST_DIGIT % 2 === 1, // true
} as const;

export function examStamp(): string {
  return `${STUDENT.mssv}_${LAST_DIGIT}`;
}
