# المشروع 01 | مصفوفة المتطلبات والأدلة

المراجعة في 14 ديسمبر 2026 مقابل AIAutomationStackEngineeringAssignments.pdf الصادر في 10 ديسمبر، الصفحات 1–4 و9–10. الصفحات الخاصة بالمشروعين الآخرين خارج نطاق هذا المجلد. الحالة تصف الدليل المتاح ولا تمثل درجة من المشرف.

## طريقة التحقق

الأسماء التي تبدأ بـ test_ موجودة في [backend/tests/test_research.py](../backend/tests/test_research.py). من backend شغّل `.\.venv\Scripts\python.exe -m pytest -q -k test_evidence_and_snapshots` واستبدل اسم الاختبار بأي اسم أدناه. اختبارات React في [frontend/dashboard.test.mjs](../frontend/dashboard.test.mjs) بالترتيب 1–3 وتعمل عبر npm test من frontend. الحالات المرقمة تخص [evaluate.py](../backend/evaluate.py) و[نتائج التشغيل](VALIDATION.md). مسارات التنفيذ المختصرة تشير إلى [core.py](../backend/app/core.py) و[main.py](../backend/app/main.py) و[main.jsx](../frontend/src/main.jsx).

## متطلبات المشروع واختبارات القبول | ص 3–4

| البند | موضع التنفيذ | دليل التحقق | الحالة والحدود |
|---|---|---|---|
| فهم العربية والإنجليزية وإرجاع JSON للفئة والميزانية والعملة والمواصفات | core.py / Request, parse_demo, extract_ollama | test_full_message_model_extraction، test_model_cannot_invent_or_skip_evidence، test_strict_specs_schema، test_bilingual، الحالات 1–14 | منفّذ لفئات محددة وUSD. تحويل العملات غير مطلوب وغير مدعوم |
| التخطيط واستدعاء أداتين على الأقل | core.py / build_server_plan, research, seeded_search, compare | test_evidence_and_snapshots، test_brand_and_plan، test_server_policy_overrides_scope | خطة شرطية يبنيها الخادم بعد الاستخراج، من أداتين إلى أربع للطلب الصالح |
| مصدر خارجي مصرح به وكتالوج مساعد | core.py / external_search و[الكتالوج](../backend/app/catalog.json) | تشغيل حي منفصل في VALIDATION، test_brand_and_plan يحاكي المصدر | تكامل حي مع DummyJSON. يلزم تأكيد قبوله وصلاحية استخدامه للتكليف |
| توحيد الاسم والسعر والعملة والتوفر والمصدر والتاريخ والمواصفات | core.py / seeded_search, external_search | test_evidence_and_snapshots، test_source_dates_end_to_end، test_known_fields_only | منفّذ. رابط المصدر الخارجي HTTPS والداخلي معرّف URN |
| إزالة التكرار ومعالجة التضارب | core.py / reconcile, compare | test_duplicates_and_currency، test_conflicting | تطابق الاسم الموحّد قاعدة تقريبية. يستبعد التعارض مع تحذير |
| السعر والمواصفات والتوفر والتوصية المبررة | core.py / matches, compare, research | test_availability_and_ceiling، test_mixed_arabic_minimums، test_evidence_and_snapshots | السقف شامل، السعات حدود دنيا، الترتيب بالسعر ثم الاسم |
| مقارنة ثلاثة بدائل ومصدر وسبب لكل منها | main.jsx / table، core.py / ranking_reason | الحالة 1، test_evidence_and_snapshots، React 1 | ثلاثة لابتوبات تجريبية بقيم 550 و700 و850 دولارًا |
| غياب البيانات وتقادمها دون اختلاق | core.py / source_time_status, reconcile, external_search | test_source_age_at_retrieval، test_no_retrieval_clock_fallback، test_known_fields_only، test_malformed_catalog | المجهول لا يعني قديمًا. مواصفات تجريبية موثّقة للمنتجات الخيالية فقط |
| لوحة البحث والسجل والمقارنة والفلتر والخطوات | main.jsx / App, openSearch, priceLimit, trace | React 1–3، test_history_exports | اختبارات عرض ثابت. فحص النقر ومقاسات الشاشة مستقل ومعلّق |
| تصدير CSV وJSON | main.py / export وmain.jsx | test_history_exports، test_source_dates_end_to_end، test_evidence_and_snapshots، React 1 | منفّذ. JSON يحفظ الدليل الكامل وCSV للصفوف المصنفة |
| مخرجات مهيكلة وتقييد الأدوات والتحقق من المدخلات | core.py / LocalIntent, Request, research وmain.py / SearchInput | test_invalid_inputs، test_invalid_blank، test_reject_model_tool_injection | لا يحدد النموذج روابط أو أدوات |
| مهلة وحد إعادة المحاولة وحد الخطوات | core.py / extract_ollama, external_search, MAX_TOOL_STEPS | test_model_clarification_metrics، test_api_failure، test_tool_limits، test_brand_and_plan | محاولة نموذج واحدة، محاولتان للمصدر، استخراج ثم أربع أدوات كحد أقصى |
| حفظ الطلب ومخرجات الأدوات والتوصية | core.py / save, history, get_search, tool_results | test_evidence_and_snapshots، test_known_fields_only، test_history_exports | SQLite وقراءة السجل السابق دون ترحيل |
| ميزانية ملتبسة أو ناقصة | core.py / Clarification | test_uncertain، الحالتان 9 و10 | توقف قبل البحث |
| لا مطابقة | core.py / research | الحالة 6 وtest_edge_cases | قائمة فارغة دون توصية |
| تعطل API أو النموذج أو التخزين | core.py / external_search وmain.py / search, storage_error | test_api_failure، test_malformed_catalog، test_model_failure، test_safe_log_and_storage_error | أعطال محاكاة. تحذير ونتائج محلية عند فشل المصدر، دون تبديل النموذج |
| عشرة طلبات ثنائية اللغة ودقة الاسترجاع وملاءمة التوصية | evaluate.py / CASES | VALIDATION، وضعا demo وollama | 10 حالات demo و14 حالة Ollama، راجع نتائج v3 في VALIDATION. لا يوجد تقييم بشري للجودة |
| ميزة التميز الاختيارية | لا توجد | لا يوجد | مراقبة تغير الأسعار أو الاسترجاع الدلالي أو التقارير المجدولة خارج النطاق الإلزامي |

## المعايير المشتركة والمراجعات | ص 1–2 و9–10

| البند | الملف أو المسؤول | الاختبار أو الدليل | الحالة |
|---|---|---|---|
| واجهة React وFastAPI وSQLite | frontend/src/main.jsx، backend/app/main.py وcore.py | npm test، npm run build، test_history_exports | منفّذ محليًا |
| استدلال حقيقي ومعلومات الاستخدام والتكلفة | core.py / extract_ollama، evaluate.py | test_model_clarification_metrics، VALIDATION | يصل كل طلب في وضع Ollama إلى النموذج، بما فيه طلب التوضيح. الإصدار والزمن والتوكنات مسجلة. تكلفة التشغيل المحلية غير مقاسة |
| توثيق الواجهات | [openapi.json](openapi.json)، [PLAN](PLAN.md)، /docs | test_local_access، test_evidence_and_snapshots | خمس عمليات HTTP موثقة |
| الإعدادات والأسرار وحدود الوصول والسجلات | backend/.env.example، .gitignore، main.py / local_access | test_local_access، test_safe_log_and_storage_error، قائمة الحزمة | تشغيل محلي فردي فقط. لا عزل بين مستخدمي الجهاز |
| حقن التعليمات وفشل النموذج ومدخلات غير صالحة | core.py وmain.py | test_prompt_injection_no_tool_escape، test_reject_model_tool_injection، test_model_failure، test_invalid_inputs | اختبارات معزولة |
| المعمارية والنطاق والمصادر وخطة العمل | [PLAN](PLAN.md)، [README](../README.md)، [DELIVERY](DELIVERY.md) | مراجعة المخطط ودليل التشغيل والبيانات | وثائق جاهزة، لم يُتحقق من تسليم المرحلة سابقًا |
| الاستقلالية وفصل المشاريع واستخدام مساعد برمجي | صاحب المشروع | شرح الكود وتعديله عمليًا | مجلد منفصل. إثبات الملكية شخصي |
| Git وتقرير أسبوعي وعرض شهري | صاحب المشروع وDELIVERY | المجلد الحالي لا يحتوي مستودع Git. مسودة تقرير جاهزة | يلزم تاريخ حقيقي وإرسال التقرير وتقديم العرض |
| تسليم نهاية التدريب | DELIVERY و[DEMO](DEMO.md) | قائمة الملفات وسيناريو 4:15 | يلزم التسجيل والرابط والتسليم والمراجعة الحية. المشروعان الآخران منفصلان |
| الموعد ووزن التقييم والخدمات المدفوعة | الإدارة | التحقق من المشرف | الموعد والوزن العام غير محسومين. لا اعتماد على خدمة مدفوعة |

## توزيع التقييم دون تقدير درجة ذاتية

| المحور | الوزن | ما يُعرض للمراجع |
|---|---:|---|
| اكتمال الوظيفة والقيمة | 25 | مقارنة الحالة 1 وتصفية الحالة 7 |
| الذكاء الاصطناعي والتدفق والجودة | 25 | استخراج Ollama وخطة الخادم والتقييم الموسّع |
| جودة الكود والمعمارية والتكامل | 15 | PLAN وOpenAPI وتجربة DummyJSON |
| الاختبارات والموثوقية والأمان والمسؤولية | 15 | الاختبارات وعزل المصادر وسلوك البيانات المفقودة |
| تجربة المستخدم والتوثيق وإعادة التشغيل | 10 | README والواجهة والتصدير واختبارات React |
| الفهم الفردي والعرض وحل المشكلات | 10 | عرض المتدرب وتعديل مباشر يطلبه المراجع |

