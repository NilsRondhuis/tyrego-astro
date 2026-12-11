/**
 * Google Maps review screenshots for the slider in the "Honest about what we do" block.
 * text repeats what the screenshot shows and goes into alt, because neither screen readers nor search engines read text in images.
 * Reviews are shown in their original language (Ukrainian) on both site versions. No colons.
 * To add a review, put a PNG in src/assets/images/reviews/ and add an entry here.
 */
import type { ImageMetadata } from 'astro';
import r1 from '../assets/images/reviews/1.png';
import r2 from '../assets/images/reviews/2.png';
import r3 from '../assets/images/reviews/3.png';
import r4 from '../assets/images/reviews/4.png';

export interface GoogleReview {
  img: ImageMetadata;
  author: string;
  text: string;
}

export const reviews: GoogleReview[] = [
  {
    img: r1,
    author: 'Юрий Солодилов',
    text: 'Об’їздив всі шиномонтажі в себе на районі, всюди черги на тиждень вперед, деякі взагалі кажуть приїжджайте в січні. Подзвонив сюди, навіть їхати нікуди не довелося, оперативно приїхали та швидко перевзули мою автівку. Обслуговуванням задоволений, однозначно 5 зірочок. Рекомендую)',
  },
  {
    img: r3,
    author: 'Анна Трейтьяк',
    text: 'Дуже дякую Ви найкращі. Заглохла на дорозі, закінчився бензин, а я й ще була з малою дитиною і до найближчої заправки йти було далеко. Замовила пальне, приїхали швидко, виручили у неприємній ситуації. Зберегла контакт на майбутнє, щиро дякую, всім рекомендую, це реально дуже зручно, дякую за те що ви є…',
  },
  {
    img: r4,
    author: 'Ирина',
    text: 'Вранці збиралася їхати своїм авто на роботу, а машина не заводилася, як виявилося, сів акумулятор. Зателефонувала майстру TyreGo, він дуже оперативно приїхав до мене, запустили авто і я вирушила. Дуже дякую…',
  },
  {
    img: r2,
    author: 'Lili',
    text: 'Проколола шину, майстер приїхав швидко, робота виконана якісно, сервісом задоволена, заслужені 5 зірок',
  },
];
