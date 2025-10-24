import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

export function configureDayjs(): void {
    dayjs.extend(utc);
    dayjs.extend(timezone);
    dayjs.tz.setDefault('America/Caracas'); // TODO: 確認是否需要，因為後端時間已經有帶入時間戳
}