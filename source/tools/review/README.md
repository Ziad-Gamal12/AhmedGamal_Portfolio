# أدوات المراجعة (claude/23)

كلها تعمل على الموقع وهو شغال محليًا، وتحجب خطوط Adobe فتظهر البدائل المعايرة (Vazirmatn وArchivo). شغّل سكربتات Python بـ `python3 -I`.

| الملف | ماذا يفعل | الاستخدام |
|---|---|---|
| `serve.sh` | يبني `source/dist` ويعيد تشغيل الخادم عليه | `sh tools/review/serve.sh 8013` بعد كل تعديل، و`sh tools/review/serve.sh 8014` لنسخة الأساس |
| `screen.py` | لقطات شاشة واحدة (قسم من صفحة) باللغتين، مع تقرير بالأدوار الخطية والأسطر | `python3 -I tools/review/screen.py http://localhost:8013 out S3 / .arc 1440x900,390x844` |
| `fullpage.py` | الصفحة كاملة بمقاس واحد، باللغتين | `python3 -I tools/review/fullpage.py http://localhost:8013 /work/ 1440 out/work` |
| `boards_template.py` | لوحات قبل وبعد لكل رمز: نفس الصفحة والمقاس والعنصر من خادمين. القاموس `CH` فيه رموز جولة typeset كمثال؛ استبدله برموز الجولة الحالية | `python3 -I tools/review/boards_template.py http://localhost:8014 http://localhost:8013 out/boards` |

قواعد اللوحة: المقاس مكتوب بالـ CSS، والقبل والبعد على المقاس نفسه، والرمز في العنوان.
