import { redirect } from 'next/navigation';
import { STANDART_TIL } from '@/lib/til';

/*
 * `/` marshruti — faqat yo'naltirgich. Middleware ATAYLAB
 * ishlatilmadi: u har bir so'rovda ishlaydi va statik sahifalarni
 * ham dinamik qilib qo'yardi.
 */
export default function Ildiz() {
  redirect(`/${STANDART_TIL}`);
}
