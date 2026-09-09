# Surat manbalari

Loyihadagi har bir tashqi surat shu yerda qayd etiladi. Manba va
litsenziyasi yozilmagan surat loyihaga kirmaydi.

| Fayl | Manba | Muallif | Litsenziya | Sana |
|---|---|---|---|---|
| `public/maydon.webp` | [Unsplash](https://unsplash.com/photos/soccer-field-under-stadium-lights-ARU18GpF6QQ) | Jonathan Petersson (@grizzlybear) | Unsplash License | 09.09.2026 |

Litsenziya matni: https://unsplash.com/license — tijorat uchun ochiq,
atribut talab qilinmaydi. Shunga qaramay muallif shu yerda qayd
etiladi.

## Tayyorlash

Asl surat 2000px yuklandi, keyin:

```bash
npx -y sharp-cli -i tanlangan.jpg -o public/maydon.webp \
  resize 1600 -f webp -q 72
```

**Nega 1600px va q=72:** spec `docs/specs/2026-09-09-harakat-va-sport-dizayn.md`
§5.1 hajmni 200KB bilan cheklaydi. O'lchangan variantlar:

| Kenglik | Sifat | Hajm |
|---|---|---|
| 2000px | 72 | 247 KB |
| 2000px | 55 | 205 KB |
| 1800px | 72 | 199 KB |
| **1600px** | **72** | **164 KB** |

1800px/q72 chegaraga 1KB qolib sig'ardi — juda tor. Sifatni
tushirgandan ko'ra kenglikni kamaytirish tanlandi: surat baribir
duotone qilinib, gradient ostida qoladi, ya'ni detal emas, umumiy
rang muhim. Kengroq variantda osmonda buzilish paydo bo'lishi
mumkin edi, 1600px/q72 da esa yo'q — ko'z bilan tekshirildi.

## Chetlab o'tilganlar

Qidiruvda `plus.unsplash.com` bilan boshlanadigan bir nechta mos
surat chiqdi. Ular **Unsplash+** — pullik obuna litsenziyasi, va
ro'yxatga kiritilmadi.
