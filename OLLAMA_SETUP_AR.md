# تشغيل النموذج المحلي

ثبّت [Ollama لويندوز](https://ollama.com/download/windows) وشغّله، ثم نفّذ `ollama pull qwen3:1.7b` مرة واحدة. اضبط `AI_MODE=ollama` في backend/.env وأعد تشغيل الخادم من backend كما في [README](README.md). النموذج ثابت في الكود. تحقق من ظهور ollama-local مع نتيجة بحث صحيحة. لا يحتاج الاستدلال إلى خدمة مدفوعة. خيار DummyJSON مستقل ويحتاج اتصالًا بالإنترنت.
