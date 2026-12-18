# Aitheria

Aysu Veysovanın React və Vite ilə hazırlanmış ikidilli portfoliosu. Express API əlaqə mesajlarını MongoDB-də saxlayır və Resend vasitəsilə e-poçt bildirişi göndərir.

## Lokal işə salmaq

Node.js 24 ilə `npm ci` işlət. Bir terminalda `npm run dev:api`, digərində `npm run dev` işlət və [localhost:5173](http://127.0.0.1:5173/) ünvanını aç. Production build üçün `npm run build` işlət.

Əlaqə formasını tam yoxlamaq üçün `.env.example` faylının surətini `.env` adı ilə saxla və server dəyişənlərini əlavə et.

| Dəyişən | Dəyər |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas bağlantı sətri |
| `MONGODB_DB` | Verilənlər bazasının adı. Standart dəyər `aisu` |
| `RESEND_API_KEY` | Resend göndəriş açarı |
| `CONTACT_FROM` | Resend-də təsdiqlənmiş göndərici ünvanı |
| `CONTACT_TO` | Bildirişləri alan e-poçt ünvanı |

## Vercel

[GitHub reposunu](https://github.com/fadilakarimli/Aisu) Vercel-də Vite layihəsi kimi import et. Kök qovluqdan həm sayt, həm də `/api/contact` server funksiyası yayımlanır. Yuxarıdakı dəyişənləri Vercel layihəsinin **Settings → Environment Variables** bölməsinə əlavə et və deploy et. MongoDB Atlas bağlantıya Vercel-dən icazə verməlidir.

Yayımdan sonra `/portfolio` və `/contact` səhifələrini birbaşa aç. Test mesajının MongoDB-də `inquiries` kolleksiyasında göründüyünü və e-poçt bildirişinin çatdığını yoxla. Bildiriş göndərişi uğursuz olduqda mesaj bazada saxlanır və həmin sənəddə `notifiedAt` sahəsi boş qalır.
