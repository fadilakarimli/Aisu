# Aitheria

Aysu Veysovanın React və Vite ilə hazırlanmış ikidilli portfoliosu. Express API əlaqə mesajlarını MongoDB-də saxlayır və Resend vasitəsilə e-poçt bildirişi göndərir.

## Lokal işə salmaq

Node.js 24 ilə `npm ci` işlət. Bir terminalda `npm run dev:api`, digərində `npm run dev` işlət və [localhost:5173](http://127.0.0.1:5173/) ünvanını aç. Production build üçün `npm run build` işlət.

`.env` faylı yoxdursa, `.env.example` faylının surətini bu adla saxla. Dəyişənləri yenilədikdən sonra API-ni yenidən başlat. Lokal rejimdə `MONGODB_URI` boş olduqda ilk açılışda MongoDB endirilir və məlumatlar `.local/data` qovluğunda saxlanır. Atlas ayrıca bazadır. Lokal dəyişiklikləri saxlamaq üçün ilk yayımdan əvvəl `site` və `projectImages` kolleksiyalarını Atlas-a köçür.

## Admin paneli

Saytın `/admin` ünvanında `ADMIN_PASSWORD` ilə daxil ol. Portfolio bölməsində layihənin adını, keçidini, üz qabığını və sırasını dəyiş. İlk üç layihə ana səhifəyə çıxır. JPG, PNG və WebP faylları brauzerdə kiçildilir və MongoDB-də saxlanır. Bacarıqlar bölməsində ad, kateqoriya, ikon və keçid seç. Əlavə bacarıqlar orbit dolduqda onun altında görünür.

“Saxla və yayımla” düyməsi, sıra oxları və silmə təsdiqi dəyişiklikləri dərhal bazaya yazır. Açıq səhifələr yenilikləri hər 5 saniyədən bir və brauzerə qayıdanda yoxlayır. Panel sessiyası 8 saat qüvvədədir.

| Dəyişən | Dəyər |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas bağlantı sətri |
| `MONGODB_DB` | Verilənlər bazasının adı. Standart dəyər `aisu` |
| `ADMIN_PASSWORD` | Scrypt ilə yaradılmış `scrypt:saltHex:keyHex` dəyəri (16 bayt salt, 64 bayt açar) və ya ən azı 16 simvolluq əvvəlki parol |
| `RESEND_API_KEY` | Resend göndəriş açarı |
| `CONTACT_FROM` | Resend-də təsdiqlənmiş göndərici ünvanı |
| `CONTACT_TO` | Bildirişləri alan e-poçt ünvanı |

## Vercel

[GitHub reposunu](https://github.com/fadilakarimli/Aisu) Vercel-də Vite layihəsi kimi import et. Kök qovluqdan həm sayt, həm də `/api/contact` server funksiyası yayımlanır. Yuxarıdakı dəyişənləri Vercel layihəsinin **Settings → Environment Variables** bölməsinə əlavə et və deploy et. MongoDB Atlas bağlantıya Vercel-dən icazə verməlidir.

Yayımdan sonra `/portfolio` və `/contact` səhifələrini birbaşa aç. Test mesajının MongoDB-də `inquiries` kolleksiyasında göründüyünü və e-poçt bildirişinin çatdığını yoxla. Bildiriş göndərişi uğursuz olduqda mesaj bazada saxlanır və həmin sənəddə `notifiedAt` sahəsi boş qalır.
