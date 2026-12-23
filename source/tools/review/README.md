# أدوات المراجعة (claude/23)

كلها تعمل على الموقع وهو شغال محليًا، وتحجب خطوط Adobe فتظهر البدائل المعايرة (Vazirmatn وArchivo). شغّل سكربتات Python بـ `python3 -I`.

| الملف | ماذا يفعل | الاستخدام |
|---|---|---|
| `serve.sh` | يبني `source/dist` ويعيد تشغيل الخادم عليه | `sh tools/review/serve.sh 8013` بعد كل تعديل، و`sh tools/review/serve.sh 8014` لنسخة الأساس |
| `screen.py` | لقطات شاشة واحدة (قسم من صفحة) باللغتين، مع تقرير بالأدوار الخطية والأسطر | `python3 -I tools/review/screen.py http://localhost:8013 out S3 / .arc 1440x900,390x844` |
| `fullpage.py` | الصفحة كاملة بمقاس واحد، باللغتين | `python3 -I tools/review/fullpage.py http://localhost:8013 /work/ 1440 out/work` |
| `boards.py` | الصفحات الـ 24 كاملة على الهاتف والتابلت والديسكتوب، في لوحات بأسماء الصفحات (claude/33) | `python3 tools/review/boards.py dist out phone tablet desktop` |
| `compare.py` | يقارن كل عنصر بين نسختين مبنيتين على 16 مقاسًا باللغتين، ويطبع المختلف فقط (claude/33) | `python3 tools/review/compare.py before/dist after/dist 393x722 1440x900` |
| `pair.py` | صورة قبل وبعد عليها الرمز، لأي صفحة ومقاس وقسم (claude/33) | `python3 tools/review/pair.py before/dist after/dist L03.jpg L03 work/bright-future/ 834x1112 ".arc5"` |
| `form.js` | نموذج الموجز بكل حالاته باللغتين، بخدمة إرسال مُحاكاة: لا تخرج رسالة حقيقية. ينتهي بعدد الناجح والفاشل | `node tools/review/form.js http://localhost:8013` |
| `links.js` | يضغط كل رابط داخلي ظاهر في الصفحات الـ 24 ويتأكد من الوصول | `node tools/review/links.js http://localhost:8013 393x722` |
| `boards_template.py` | لوحات قبل وبعد لكل رمز: نفس الصفحة والمقاس والعنصر من خادمين. القاموس `CH` فيه رموز جولة typeset كمثال؛ استبدله برموز الجولة الحالية | `python3 -I tools/review/boards_template.py http://localhost:8014 http://localhost:8013 out/boards` |

قواعد اللوحة: المقاس مكتوب بالـ CSS، والقبل والبعد على المقاس نفسه، والرمز في العنوان.

**خط الأساس:** `baseline_v0.21.1/` نتيجة `tools/test.js` كاملة على v0.21.1 (`b16dff6`)، 23 ديسمبر 2026، شُغّلت جزءًا جزءًا: صفر أخطاء في الأجزاء السبعة. لوحات الأساس لا تُحفظ هنا لحجمها: `boards.py` على `dist` من `b16dff6` يعيد إنتاجها.
