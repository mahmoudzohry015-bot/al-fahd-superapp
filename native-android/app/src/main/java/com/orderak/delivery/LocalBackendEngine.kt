package com.orderak.delivery

import android.content.Context
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLDecoder
import java.security.MessageDigest
import java.util.UUID
import kotlin.math.*

/**
 * Orderak Cloud-Locked Embedded Engine:
 * - Strictly READ-ONLY catalog & pricing locked to Cloud OTA (live-catalog.json)
 * - ZERO local admin/edit/mutation endpoints (403 Locked)
 * - Cryptographic SHA-256 integrity seal with automatic cloud-snapshot self-healing on tamper
 * - Per-device isolated orders, wallet, and customer session
 */
class LocalBackendEngine(private val context: Context) {

    private val prefs = context.getSharedPreferences("orderak_engine_db_v400", Context.MODE_PRIVATE)
    private val sealPrefs = context.getSharedPreferences("orderak_cloud_seal_v400", Context.MODE_PRIVATE)
    private val lock = Any()
    private val syncLock = Any()
    private var apkBundledMedia: JSONArray = JSONArray()
    private val db: JSONObject = loadOrInitDb()

    companion object {
        private const val ATOM_FEED_URL = "https://github.com/mahmoudzohry015-bot/al-fahd-superapp/commits/main.atom"
        private const val RAW_CATALOG_MAIN_URL = "https://raw.githubusercontent.com/mahmoudzohry015-bot/al-fahd-superapp/main/live-catalog.json"
        private const val SEAL_SALT = "orderak-immutable-cloud-v400-2026"
    }

    private fun compareSemver(a: String, b: String): Int {
        val pa = a.split(".").map { it.toIntOrNull() ?: 0 }
        val pb = b.split(".").map { it.toIntOrNull() ?: 0 }
        for (i in 0..2) {
            val va = pa.getOrElse(i) { 0 }
            val vb = pb.getOrElse(i) { 0 }
            if (va != vb) return va - vb
        }
        return 0
    }

    private fun computeCatalogSig(obj: JSONObject): String {
        val reels = obj.optJSONArray("reels") ?: JSONArray()
        val stores = obj.optJSONArray("stores") ?: JSONArray()
        val stories = obj.optJSONArray("stories") ?: JSONArray()
        val fbOffers = obj.optJSONArray("fbOffers") ?: JSONArray()
        val ver = obj.optJSONObject("meta")?.optString("remoteVersion")
            ?.ifBlank { obj.optJSONObject("meta")?.optString("version", "4.0.0") }
            ?: obj.optString("version", "4.0.0")
        val sb = StringBuilder()
        sb.append(ver).append("::").append(stores.length()).append("::")
            .append(stories.length()).append("::").append(fbOffers.length()).append("::")
        for (i in 0 until reels.length()) {
            val r = reels.optJSONObject(i) ?: continue
            val u = r.optString("sourceUrl", "").ifBlank { r.optString("videoUrl", "") }
            sb.append(r.optString("id", "")).append(":").append(u).append("|")
        }
        return sha256(sb.toString()).take(12)
    }

    private fun computeImmutableSeal(obj: JSONObject): String {
        val stores = obj.optJSONArray("stores")?.toString() ?: "[]"
        val zones = obj.optJSONArray("zones")?.toString() ?: "[]"
        val offers = obj.optJSONArray("offers")?.toString() ?: "[]"
        val fbOffers = obj.optJSONArray("fbOffers")?.toString() ?: "[]"
        val flashDeals = obj.optJSONArray("flashDeals")?.toString() ?: "[]"
        val stories = obj.optJSONArray("stories")?.toString() ?: "[]"
        val settings = obj.optJSONObject("settings")?.toString() ?: "{}"
        return sha256("$SEAL_SALT|$stores|$zones|$offers|$fbOffers|$flashDeals|$stories|$settings")
    }

    private fun persistCloudSnapshot(obj: JSONObject) {
        val snap = JSONObject().apply {
            put("meta", obj.optJSONObject("meta") ?: JSONObject())
            put("settings", obj.optJSONObject("settings") ?: JSONObject())
            put("stores", obj.optJSONArray("stores") ?: JSONArray())
            put("stories", obj.optJSONArray("stories") ?: JSONArray())
            put("fbOffers", obj.optJSONArray("fbOffers") ?: JSONArray())
            put("zones", obj.optJSONArray("zones") ?: JSONArray())
            put("flashDeals", obj.optJSONArray("flashDeals") ?: JSONArray())
            put("offers", obj.optJSONArray("offers") ?: JSONArray())
            put("reels", obj.optJSONArray("reels") ?: JSONArray())
        }
        val seal = computeImmutableSeal(snap)
        sealPrefs.edit()
            .putString("cloud_snapshot", snap.toString())
            .putString("cloud_seal", seal)
            .apply()
    }

    private fun verifyAndHealCloudIntegrity() {
        val expectedSeal = sealPrefs.getString("cloud_seal", "") ?: ""
        val currentSeal = computeImmutableSeal(db)
        if (expectedSeal.isNotBlank() && expectedSeal == currentSeal) return

        val snapStr = sealPrefs.getString("cloud_snapshot", null)
        val fallbackStr = if (!snapStr.isNullOrBlank()) snapStr else {
            try {
                context.assets.open("seed_bootstrap.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
            } catch (_: Exception) { null }
        }
        if (!fallbackStr.isNullOrBlank()) {
            try {
                val clean = JSONObject(fallbackStr)
                clean.optJSONObject("meta")?.let {
                    it.put("apkBundledMedia", apkBundledMedia)
                    it.put("cloudLocked", true)
                    db.put("meta", it)
                }
                clean.optJSONObject("settings")?.let { db.put("settings", it) }
                clean.optJSONArray("stores")?.let { db.put("stores", it) }
                clean.optJSONArray("stories")?.let { db.put("stories", it) }
                clean.optJSONArray("fbOffers")?.let { db.put("fbOffers", it) }
                clean.optJSONArray("zones")?.let { db.put("zones", it) }
                clean.optJSONArray("flashDeals")?.let { db.put("flashDeals", it) }
                clean.optJSONArray("offers")?.let { db.put("offers", it) }
                clean.optJSONArray("reels")?.let { db.put("reels", it) }
                persistCloudSnapshot(db)
                saveDb()
            } catch (_: Exception) {}
        }
    }

    private fun sha256(s: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(s.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    private fun uid(prefix: String): String = prefix + UUID.randomUUID().toString().replace("-", "").take(12)

    private fun buildSecretCodes(now: Long): JSONArray {
        val day = 86_400_000L
        val secretSpecs = listOf(
            listOf("BR7K9X2M", 20, 90, 120, "mx3ychntkag5o1", "", "all", "كود سري VIP: خصم 20% بروستاكي كفر شكر"),
            listOf("BK4W8Q5N", 15, 70, 90, "mx3ychntkag5o1", "", "all", "كود سري VIP: خصم 15% بروستاكي"),
            listOf("FS9M3P6V", 18, 85, 110, "forsanalsham", "", "all", "كود سري VIP: خصم 18% فرسان الشام"),
            listOf("SH2R7T9C", 12, 60, 80, "mx3ye4xmwks01r", "", "all", "كود سري VIP: خصم 12% حضرموت المعز"),
            listOf("HT6Z4Y8L", 15, 75, 100, "mx3ye4slukam1t", "", "all", "كود سري VIP: خصم 15% حاتي أبو الخير"),
            listOf("PZ8N5J3D", 25, 110, 140, "mx3ye56vt7lc8u", "", "all", "كود سري VIP: خصم 25% بيتزا هاوس"),
            listOf("CR3V9H4F", 12, 55, 85, "mxgrinta0001", "", "all", "كود سري VIP: خصم 12% جرينتا كفر شكر"),
            listOf("QR5B2G7X", 18, 95, 150, "mx3ye5u6xwvxbz", "", "all", "كود سري VIP: خصم 18% أسماك القرش"),
            listOf("GS4K6M9W", 15, 65, 80, "mx3ye5pghclo6h", "", "all", "كود سري VIP: خصم 15% جوستو بنها"),
            listOf("SN8P2D5R", 15, 65, 95, "mx3ye5ks9il2z7", "", "all", "كود سري VIP: خصم 15% مطعم السنوسي"),
            listOf("CF7T3N9Q", 15, 45, 60, "", "كافيه", "all", "كود سري VIP: خصم 15% للكافيهات"),
            listOf("DR2M8X4K", 10, 35, 50, "mx3ye6awq2hkzj", "كافيه", "all", "كود سري VIP: خصم 10% ماسايا كافيه"),
            listOf("MK9Q4V6B", 12, 80, 150, "", "ماركت", "all", "كود سري VIP: خصم 12% للماركت"),
            listOf("SV5L7W3Z", 10, 40, 40, "", "خدمات", "all", "كود سري VIP: خصم 10% للخدمات"),
            listOf("WN4J8C2P", 18, 80, 110, "", "", "weekend_night", "كود سري VIP: خصم 18% ويك إند"),
            listOf("VP6X9R4M", 25, 150, 160, "", "", "vip_only", "كود سري VIP: خصم 25% خاص بالعملاء المميزين"),
            listOf("FD3K5Z8T", 15, 100, 200, "", "مطاعم", "all", "كود سري VIP: خصم 15% طلبات فوق 200 ج")
        )
        val allCodes = JSONArray()
        for (sp in secretSpecs) {
            allCodes.put(JSONObject().apply {
                put("code", sp[0] as String)
                put("pct", sp[1] as Int)
                put("maxDiscount", sp[2] as Int)
                put("minOrder", sp[3] as Int)
                put("targetStoreId", sp[4] as String)
                put("targetCategory", sp[5] as String)
                put("rule", sp[6] as String)
                put("label", sp[7] as String)
                put("note", sp[7] as String)
                put("usageLimit", 2)
                put("usedCount", 0)
                put("usedBy", JSONArray())
                put("isPublicFirstOrder", false)
                put("isSecret", true)
                put("active", true)
                put("expiresAt", now + 30 * day)
                put("createdAt", now)
            })
        }
        return allCodes
    }

    private fun loadOrInitDb(): JSONObject {
        val seedStr = context.assets.open("seed_bootstrap.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
        val seed = JSONObject(seedStr)
        apkBundledMedia = seed.optJSONObject("meta")?.optJSONArray("bundledMedia") ?: JSONArray()
        val seedVer = seed.optJSONObject("meta")?.optString("version", "4.0.0") ?: seed.optString("version", "4.0.0")
        val saved = prefs.getString("db_json", null)
        if (!saved.isNullOrBlank()) {
            try {
                val obj = JSONObject(saved)
                if (obj.has("stores") && obj.has("codes")) {
                    val savedVer = obj.optJSONObject("meta")?.optString("version", "0.0.0") ?: "0.0.0"
                    val expectedSeal = sealPrefs.getString("cloud_seal", "") ?: ""
                    val tampered = expectedSeal.isNotBlank() && expectedSeal != computeImmutableSeal(obj)
                    if (tampered || compareSemver(seedVer, savedVer) > 0) {
                        val source = if (tampered && !sealPrefs.getString("cloud_snapshot", null).isNullOrBlank()) {
                            JSONObject(sealPrefs.getString("cloud_snapshot", seedStr)!!)
                        } else seed
                        source.optJSONObject("meta")?.let { obj.put("meta", it) }
                        source.optJSONObject("settings")?.let { obj.put("settings", it) }
                        source.optJSONArray("stores")?.let { if (it.length() > 0) obj.put("stores", it) }
                        source.optJSONArray("stories")?.let { if (it.length() > 0) obj.put("stories", it) }
                        source.optJSONArray("fbOffers")?.let { obj.put("fbOffers", it) }
                        source.optJSONArray("zones")?.let { if (it.length() > 0) obj.put("zones", it) }
                        source.optJSONArray("flashDeals")?.let { obj.put("flashDeals", it) }
                        source.optJSONArray("reels")?.let { if (it.length() > 0) obj.put("reels", it) }
                        source.optJSONArray("offers")?.let { obj.put("offers", it) }
                        obj.optJSONObject("meta")?.put("apkBundledMedia", apkBundledMedia)
                        obj.optJSONObject("meta")?.put("cloudLocked", true)
                        persistCloudSnapshot(obj)
                        prefs.edit().putString("db_json", obj.toString()).apply()
                    } else {
                        obj.optJSONObject("meta")?.put("apkBundledMedia", apkBundledMedia)
                        obj.optJSONObject("meta")?.put("cloudLocked", true)
                        if (expectedSeal.isBlank()) persistCloudSnapshot(obj)
                    }
                    return obj
                }
            } catch (_: Exception) {}
        }

        val now = System.currentTimeMillis()
        val initDb = JSONObject().apply {
            val initMeta = seed.optJSONObject("meta") ?: JSONObject().put("theme", "classic").put("banners", JSONArray())
            initMeta.put("apkBundledMedia", apkBundledMedia)
            initMeta.put("cloudLocked", true)
            put("meta", initMeta)
            put("settings", seed.optJSONObject("settings") ?: JSONObject().put("baseDeliveryFee", 15).put("perKmFee", 3).put("freeDeliveryThreshold", 300).put("officeWhatsapp", "201024713976"))
            put("stores", seed.optJSONArray("stores") ?: JSONArray())
            put("stories", seed.optJSONArray("stories") ?: JSONArray())
            put("fbOffers", seed.optJSONArray("fbOffers") ?: JSONArray())
            put("zones", seed.optJSONArray("zones") ?: JSONArray())
            put("flashDeals", seed.optJSONArray("flashDeals") ?: JSONArray())
            put("reels", seed.optJSONArray("reels") ?: JSONArray())
            put("offers", seed.optJSONArray("offers") ?: JSONArray())
            put("codes", buildSecretCodes(now))
            put("reviews", seed.optJSONArray("reviews") ?: JSONArray())
            put("orders", JSONArray())
            put("wallets", JSONObject())
            put("customers", JSONObject())
            put("tokens", JSONObject())
            put("idempotency", JSONObject())
            put("securityLogs", JSONArray())
            put("groupCarts", JSONObject())
        }
        persistCloudSnapshot(initDb)
        prefs.edit().putString("db_json", initDb.toString()).apply()
        return initDb
    }

    private fun saveDb() {
        prefs.edit().putString("db_json", db.toString()).apply()
    }

    @JavascriptInterface
    fun handle(rawPath: String, rawMethod: String, rawBody: String, rawHeaders: String): String {
        synchronized(lock) {
            return try {
                dispatch(rawPath, rawMethod.uppercase(), rawBody, rawHeaders)
            } catch (e: Exception) {
                resp(500, JSONObject().put("error", e.message ?: "خطأ داخلي"))
            }
        }
    }

    private fun resp(status: Int, data: JSONObject): String {
        return JSONObject().put("status", status).put("data", data).toString()
    }

    private fun parseQuery(qs: String): Map<String, String> {
        val map = mutableMapOf<String, String>()
        if (qs.isBlank()) return map
        for (part in qs.split("&")) {
            val idx = part.indexOf('=')
            if (idx > 0) {
                val k = URLDecoder.decode(part.substring(0, idx), "UTF-8")
                val v = URLDecoder.decode(part.substring(idx + 1), "UTF-8")
                map[k] = v
            }
        }
        return map
    }

    private fun headerVal(headers: JSONObject, key: String): String {
        val keys = headers.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            if (k.equals(key, ignoreCase = true)) return headers.optString(k, "")
        }
        return ""
    }

    private fun getCidFromHeaders(headers: JSONObject, fallback: String): String {
        val ct = headerVal(headers, "X-Customer-Token")
        if (ct.isNotBlank()) {
            val tokenObj = db.optJSONObject("tokens")?.optJSONObject(ct)
            if (tokenObj != null && tokenObj.optString("cid").isNotBlank()) {
                return tokenObj.optString("cid")
            }
        }
        return fallback.trim()
    }

    private fun publicCodesArray(): JSONArray = JSONArray()

    private fun ensureWallet(cid: String): JSONObject {
        val wallets = db.getJSONObject("wallets")
        if (!wallets.has(cid)) {
            wallets.put(cid, JSONObject().apply {
                put("balance", 0.0)
                put("totalCashback", 0.0)
                put("totalSaved", 0.0)
                put("totalOrders", 0)
                put("totalSpent", 0.0)
                put("tier", "Bronze")
                put("referralCode", "ORD" + cid.takeLast(4).uppercase())
            })
        }
        return wallets.getJSONObject(cid)
    }

    private fun findStore(sid: String): JSONObject? {
        val stores = db.getJSONArray("stores")
        for (i in 0 until stores.length()) {
            val s = stores.getJSONObject(i)
            if (s.getString("id") == sid) return s
        }
        return null
    }

    private fun findItem(store: JSONObject, itemId: String): JSONObject? {
        val items = store.optJSONArray("items") ?: return null
        for (i in 0 until items.length()) {
            val it = items.getJSONObject(i)
            if (it.getString("id") == itemId) return it
        }
        return null
    }

    private fun haversineKm(lat1: Double, lng1: Double, lat2: Double, lng2: Double): Double {
        val r = 6371.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLng = Math.toRadians(lng2 - lng1)
        val a = sin(dLat / 2).pow(2) + cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLng / 2).pow(2)
        return r * 2 * atan2(sqrt(a), sqrt(1 - a))
    }

    private fun resolveZone(lat: Double, lng: Double, zoneId: String, addrText: String): JSONObject {
        val zones = db.getJSONArray("zones")
        if (zoneId.isNotBlank()) {
            for (i in 0 until zones.length()) {
                val z = zones.getJSONObject(i)
                if (z.getString("id") == zoneId) return z
            }
        }
        val t = addrText.trim()
        if (t.isNotBlank()) {
            val hitId = when {
                t.contains("تصفا") -> "ks_tasfa"
                t.contains("اسنيت") || t.contains("أسنيت") -> "ks_esneet"
                t.contains("بقاشين") -> "ks_baqashin"
                t.contains("شقر") -> "ks_shaqr"
                t.contains("منشية") || t.contains("شرقي") -> "ks_mansheya"
                t.contains("فلل") -> "bn_velal"
                t.contains("أهرام") || t.contains("اهرام") || t.contains("استاد") -> "bn_ahram"
                t.contains("تجارة") || t.contains("أمل") -> "bn_tegara"
                t.contains("أتريب") || t.contains("اتريب") -> "bn_atrib"
                t.contains("بنها") -> "bn_velal"
                t.contains("كفر شكر") -> "ks_nasser"
                else -> ""
            }
            if (hitId.isNotBlank()) {
                for (i in 0 until zones.length()) {
                    val z = zones.getJSONObject(i)
                    if (z.getString("id") == hitId) return z
                }
            }
            val customLabel = t.split("-", "،", ",", "(")[0].trim().ifBlank { "منطقتك" }
            return JSONObject().put("id", "custom_area").put("city", "مخصص").put("name", customLabel).put("deliveryFee", 0.0).put("deliveryFeeKnown", false).put("lat", lat).put("lng", lng)
        }
        return JSONObject().put("id", "custom_area").put("city", "مخصص").put("name", "تحديد المنطقة").put("deliveryFee", 0.0).put("deliveryFeeKnown", false).put("lat", lat).put("lng", lng)
    }

    private fun buildQuote(lines: JSONObject, promoCodeRaw: String, cid: String, phone: String, lat: Double, lng: Double, useWallet: Boolean, zoneId: String = "", addrText: String = ""): Pair<JSONObject?, String?> {
        verifyAndHealCloudIntegrity()
        var subtotal = 0.0
        val storeIds = mutableListOf<String>()
        val storeObjs = mutableListOf<Pair<JSONObject, Double>>()
        val itemDescs = mutableListOf<String>()

        val sKeys = lines.keys()
        while (sKeys.hasNext()) {
            val sid = sKeys.next()
            val store = findStore(sid) ?: continue
            storeIds.add(sid)
            val sLines = lines.getJSONObject(sid)
            val iKeys = sLines.keys()
            var storeSub = 0.0
            while (iKeys.hasNext()) {
                val ik = iKeys.next()
                val ln = sLines.getJSONObject(ik)
                val qty = max(1, ln.optInt("qty", 1))
                val itemId = ln.optString("itemId", ik.substringBefore("__"))
                val item = findItem(store, itemId) ?: continue
                var unitPrice = item.optDouble("price", 0.0)
                val addonsText = ln.optString("addonsText", "")
                if (addonsText.isNotBlank()) {
                    val sizesArr = item.optJSONArray("sizes")
                    if (sizesArr != null && sizesArr.length() > 0) {
                        for (sIdx in 0 until sizesArr.length()) {
                            val sz = sizesArr.getJSONObject(sIdx)
                            val lbl = sz.optString("label", "")
                            if (lbl.isNotBlank() && addonsText.contains(lbl)) {
                                unitPrice += sz.optDouble("extra", 0.0)
                                break
                            }
                        }
                    } else {
                        if (addonsText.contains("وسط")) unitPrice += 15.0
                        else if (addonsText.contains("عائلي / جامبو")) unitPrice += 30.0
                    }
                    val addonsArr = item.optJSONArray("addons")
                    if (addonsArr != null) {
                        for (aIdx in 0 until addonsArr.length()) {
                            val ao = addonsArr.getJSONObject(aIdx)
                            val an = ao.optString("name", "")
                            if (an.isNotBlank() && addonsText.contains(an)) unitPrice += ao.optDouble("price", 0.0)
                        }
                    }
                }
                val name = item.optString("name", "صنف")
                val descr = item.optString("descr", "").trim()
                val shouldExplain = descr.isNotBlank() && (item.optBoolean("isRealOffer", false) || name.contains("عرض") || name.contains("بوكس") || name.contains("كومبو") || name.length <= 28)
                val explainPart = if (shouldExplain) " [$descr]" else ""
                storeSub += unitPrice * qty
                itemDescs.add("$name$explainPart${if (addonsText.isNotBlank()) " ($addonsText)" else ""} ×$qty")
            }
            if (storeSub > 0.0) {
                subtotal += storeSub
                storeObjs.add(store to storeSub)
            }
        }
        if (storeObjs.isEmpty() || subtotal <= 0.0) return null to "السلة فارغة"

        var promoCode = ""
        var promoPct = 0
        var promoDiscount = 0.0
        val cleanCode = promoCodeRaw.trim().uppercase()
        if (cleanCode.isNotBlank()) {
            val codes = db.getJSONArray("codes")
            var matched: JSONObject? = null
            for (i in 0 until codes.length()) {
                val c = codes.getJSONObject(i)
                if (c.getString("code").equals(cleanCode, ignoreCase = true)) { matched = c; break }
            }
            if (matched == null) return null to "كود الخصم غير صحيح"
            if (!matched.optBoolean("active", true)) return null to "هذا الكود متوقف حالياً"
            val isSecret = matched.optBoolean("isSecret", false)
            val maxUses = if (isSecret) min(2, matched.optInt("usageLimit", 2)) else matched.optInt("usageLimit", 100000)
            if (matched.optInt("usedCount", 0) >= maxUses) {
                return null to if (isSecret) "انتهى هذا الكود السري (استُهلك الحد الأقصى: مرتين)" else "تم استهلاك الحد الأقصى للكود"
            }
            val minOrder = matched.optDouble("minOrder", 0.0)
            if (subtotal < minOrder) return null to "الحد الأدنى لتفعيل هذا الكود هو ${minOrder.toInt()} ج"

            if (matched.optBoolean("isPublicFirstOrder", false) || matched.optString("rule") == "first_order") {
                val orders = db.getJSONArray("orders")
                val cleanPh = phone.trim()
                for (i in 0 until orders.length()) {
                    val o = orders.getJSONObject(i)
                    if (o.optString("cid") == cid || (cleanPh.isNotBlank() && o.optString("phone") == cleanPh)) {
                        return null to "هذا الكود مخصص لأول طلب فقط (تم استخدامه أو لديك طلب سابق)"
                    }
                }
            }

            var eligible = subtotal
            val targetSid = matched.optString("targetStoreId", "")
            val targetCat = matched.optString("targetCategory", "")
            if (targetSid.isNotBlank()) {
                val hit = storeObjs.firstOrNull { it.first.getString("id") == targetSid }
                    ?: return null to "هذا الكود مخصص لمتجر محدد غير موجود في السلة"
                eligible = hit.second
            } else if (targetCat.isNotBlank()) {
                val catSum = storeObjs.filter { it.first.optString("category") == targetCat }.sumOf { it.second }
                if (catSum <= 0.0) return null to "هذا الكود مخصص لقسم $targetCat"
                eligible = catSum
            }
            promoPct = matched.getInt("pct")
            val rawDisc = eligible * (promoPct / 100.0)
            val maxDisc = matched.optDouble("maxDiscount", 1000.0)
            promoDiscount = ((min(rawDisc, maxDisc)) * 100.0).roundToInt() / 100.0
            promoCode = matched.getString("code")
        }

        val firstStore = storeObjs.first().first
        val zone = resolveZone(lat, lng, zoneId, addrText)
        val feeKnown = false
        val fee = 0.0
        val reason = "يُحدّد حسب المسافة عند التأكيد (${zone.optString("name")})"

        val wallet = ensureWallet(cid)
        val wBal = wallet.optDouble("balance", 0.0)
        val afterPromo = max(0.0, subtotal - promoDiscount) + fee
        val walletUsed = if (useWallet && wBal > 0) min(wBal, afterPromo) else 0.0
        val finalTotal = max(0.0, ((afterPromo - walletUsed) * 100.0).roundToInt() / 100.0)

        val summary = JSONObject().apply {
            put("originalSubtotal", subtotal)
            put("appSubtotal", subtotal)
            put("deliveryFee", fee)
            put("deliveryFeeKnown", feeKnown)
            put("deliveryReason", reason)
            put("promoCode", promoCode)
            put("promoPct", promoPct)
            put("promoDiscount", promoDiscount)
            put("walletUsed", walletUsed)
            put("finalTotal", finalTotal)
            put("itemsSummary", itemDescs.joinToString(" + "))
            put("primaryStore", firstStore)
            put("sig", sha256("$cid:$subtotal:$promoCode:$finalTotal").take(20))
        }
        return summary to null
    }

    fun syncRemoteCatalog(forceFetch: Boolean = false): JSONObject {
        synchronized(syncLock) {
            return try {
                var latestSha = ""
                try {
                    val atomConn = (URL(ATOM_FEED_URL).openConnection() as HttpURLConnection).apply {
                        connectTimeout = 4000
                        readTimeout = 5000
                        setRequestProperty("Cache-Control", "no-cache")
                    }
                    if (atomConn.responseCode in 200..299) {
                        val xml = atomConn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                        val m = Regex("Grit::Commit/([0-9a-f]{40})", RegexOption.IGNORE_CASE).find(xml)
                        if (m != null) latestSha = m.groupValues[1]
                    }
                } catch (_: Exception) {}

                val lastSha = prefs.getString("last_remote_sha", "") ?: ""
                if (!forceFetch && latestSha.isNotBlank() && latestSha == lastSha) {
                    val verNow = synchronized(lock) {
                        verifyAndHealCloudIntegrity()
                        db.optJSONObject("meta")?.optString("version", "4.0.0") ?: "4.0.0"
                    }
                    return JSONObject().put("ok", true).put("updated", false).put("version", verNow)
                }

                val targetUrl = if (latestSha.isNotBlank()) {
                    "https://raw.githubusercontent.com/mahmoudzohry015-bot/al-fahd-superapp/$latestSha/live-catalog.json"
                } else RAW_CATALOG_MAIN_URL

                val conn = (URL(targetUrl).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 5000
                    readTimeout = 7000
                    setRequestProperty("Cache-Control", "no-cache")
                }
                if (conn.responseCode !in 200..299) {
                    return JSONObject().put("ok", false).put("updated", false)
                }
                val raw = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                val remote = JSONObject(raw)
                val remVer = remote.optString("version", remote.optJSONObject("meta")?.optString("version", "4.0.0") ?: "4.0.0")
                val remSig = remote.optString("feedSig", "").ifBlank { computeCatalogSig(remote) }

                var updated = false
                synchronized(lock) {
                    val meta = db.optJSONObject("meta") ?: JSONObject()
                    val localVer = meta.optString("remoteVersion", meta.optString("version", "4.0.0"))
                    val localSig = meta.optString("remoteFeedSig", computeCatalogSig(db))
                    val rStores = remote.optJSONArray("stores")
                    val changed = compareSemver(remVer, localVer) > 0 || (remSig.isNotBlank() && remSig != localSig)

                    if (changed && rStores != null && rStores.length() >= 1) {
                        db.put("stores", rStores)
                        remote.optJSONArray("stories")?.let { if (it.length() > 0) db.put("stories", it) }
                        remote.optJSONArray("fbOffers")?.let { db.put("fbOffers", it) }
                        remote.optJSONArray("flashDeals")?.let { db.put("flashDeals", it) }
                        remote.optJSONArray("zones")?.let { if (it.length() > 0) db.put("zones", it) }
                        remote.optJSONArray("offers")?.let { db.put("offers", it) }
                        remote.optJSONObject("settings")?.let { db.put("settings", it) }

                        val rReels = remote.optJSONArray("reels")
                        if (rReels != null && rReels.length() > 0) {
                            val localByKey = mutableMapOf<String, JSONObject>()
                            val curReels = db.optJSONArray("reels") ?: JSONArray()
                            for (i in 0 until curReels.length()) {
                                val cr = curReels.getJSONObject(i)
                                cr.optString("id").takeIf { it.isNotBlank() }?.let { localByKey[it] = cr }
                                val cu = cr.optString("sourceUrl").ifBlank { cr.optString("videoUrl") }
                                if (cu.isNotBlank()) localByKey[cu] = cr
                            }
                            val mergedReels = JSONArray()
                            for (i in 0 until rReels.length()) {
                                val rr = JSONObject(rReels.getJSONObject(i).toString())
                                val src = rr.optString("sourceUrl", "").ifBlank { rr.optString("videoUrl", "") }.trim()
                                val prev = localByKey[rr.optString("id")] ?: localByKey[src]
                                if (src.isNotBlank()) {
                                    rr.put("sourceUrl", src)
                                    if (rr.optString("embedType").isBlank()) rr.put("embedType", "video")
                                }
                                if (prev != null) {
                                    rr.put("likes", max(prev.optInt("likes", 0), rr.optInt("likes", 0)))
                                    prev.optJSONArray("likedBy")?.let { rr.put("likedBy", it) }
                                    prev.optJSONArray("comments")?.let { if (it.length() > 0) rr.put("comments", it) }
                                }
                                mergedReels.put(rr)
                            }
                            db.put("reels", mergedReels)
                        }

                        remote.optJSONObject("meta")?.let { rm ->
                            rm.optJSONArray("banners")?.let { if (it.length() > 0) meta.put("banners", it) }
                            rm.optString("theme", "").takeIf { it.isNotBlank() }?.let { meta.put("theme", it) }
                            rm.optString("latestApkVersion", "").takeIf { it.isNotBlank() }?.let { meta.put("latestApkVersion", it) }
                            rm.optString("latestApkUrl", "").takeIf { it.isNotBlank() }?.let { meta.put("latestApkUrl", it) }
                        }
                        remote.optString("mediaBaseUrl", "").takeIf { it.isNotBlank() }?.let { meta.put("mediaBaseUrl", it) }
                        meta.put("remoteVersion", remVer)
                        meta.put("remoteFeedSig", remSig)
                        meta.put("cloudLocked", true)
                        if (latestSha.isNotBlank()) meta.put("lastSyncSha", latestSha)
                        meta.put("lastSyncAt", System.currentTimeMillis())
                        meta.put("apkBundledMedia", apkBundledMedia)
                        db.put("meta", meta)
                        persistCloudSnapshot(db)
                        prefs.edit().putString("db_json", db.toString()).putString("last_remote_sha", latestSha).commit()
                        updated = true
                    } else if (latestSha.isNotBlank()) {
                        prefs.edit().putString("last_remote_sha", latestSha).apply()
                    }
                }
                JSONObject().put("ok", true).put("updated", updated).put("version", remVer)
            } catch (_: Exception) {
                JSONObject().put("ok", false).put("updated", false)
            }
        }
    }

    private fun dispatch(rawPath: String, method: String, rawBody: String, rawHeaders: String): String {
        val parts = rawPath.split("?", limit = 2)
        val path = parts[0]
        val query = if (parts.size > 1) parseQuery(parts[1]) else emptyMap()
        val body = if (rawBody.isNotBlank()) try { JSONObject(rawBody) } catch (_: Exception) { JSONObject() } else JSONObject()
        val headers = if (rawHeaders.isNotBlank()) try { JSONObject(rawHeaders) } catch (_: Exception) { JSONObject() } else JSONObject()

        // Hard-lock: reject ALL local admin/staff/catalog/store/code mutation endpoints unconditionally
        if (path == "/api/auth/login" ||
            path.startsWith("/api/admin/") ||
            path == "/api/codes/toggle" ||
            path == "/api/codes/generate" ||
            (path == "/api/codes" && method != "GET") ||
            (path == "/api/stores" && method != "GET") ||
            path.matches(Regex("^/api/stores/[^/]+/(status|discount|items/[^/]+/toggle)$")) ||
            path.matches(Regex("^/api/orders/[^/]+$")) ||
            (path == "/api/orders" && method == "GET") ||
            path == "/api/complaints"
        ) {
            return resp(403, JSONObject().put("error", "التطبيق محمي سحابياً للقراءة والطلب فقط — لا يمكن التعديل محلياً 🔒"))
        }

        if (path == "/api/customer/session" && method == "POST") {
            val cid = body.optString("cid", "").ifBlank { uid("dev_") }
            val tok = uid("ctok_")
            db.getJSONObject("tokens").put(tok, JSONObject().put("type", "customer").put("cid", cid))
            ensureWallet(cid)
            saveDb()
            return resp(200, JSONObject().put("cid", cid).put("token", tok))
        }

        if (path == "/api/bootstrap" && method == "GET") {
            verifyAndHealCloudIntegrity()
            return resp(200, JSONObject().apply {
                put("meta", db.getJSONObject("meta"))
                put("settings", db.getJSONObject("settings"))
                put("stores", db.getJSONArray("stores"))
                put("stories", db.getJSONArray("stories"))
                put("fbOffers", db.getJSONArray("fbOffers"))
                put("zones", db.getJSONArray("zones"))
                put("flashDeals", db.getJSONArray("flashDeals"))
                put("reels", db.getJSONArray("reels"))
                put("offers", db.getJSONArray("offers"))
                put("reviews", db.getJSONArray("reviews"))
                put("codes", publicCodesArray())
                put("notifications", JSONArray())
            })
        }

        if (path == "/api/wallet" && method == "GET") {
            val cid = getCidFromHeaders(headers, query["cid"] ?: "")
            val w = ensureWallet(cid.ifBlank { "guest" })
            saveDb()
            return resp(200, JSONObject().put("wallet", w))
        }

        if (path == "/api/search" && method == "GET") {
            verifyAndHealCloudIntegrity()
            val q = (query["q"] ?: "").trim()
            val stores = db.getJSONArray("stores")
            val resArr = JSONArray()
            for (i in 0 until stores.length()) {
                val s = stores.getJSONObject(i)
                val hay = "${s.optString("name")} ${s.optString("category")} ${s.optString("address")}"
                var hit = q.isBlank() || hay.contains(q, ignoreCase = true)
                if (!hit) {
                    val items = s.optJSONArray("items") ?: JSONArray()
                    for (j in 0 until items.length()) {
                        val it = items.getJSONObject(j)
                        if (it.optString("name").contains(q, ignoreCase = true) || it.optString("cat").contains(q, ignoreCase = true)) {
                            hit = true; break
                        }
                    }
                }
                if (hit) resArr.put(JSONObject().put("store", s).put("score", 1))
            }
            return resp(200, JSONObject().put("query", q).put("results", resArr))
        }

        if (path == "/api/recommendations" && method == "GET") {
            verifyAndHealCloudIntegrity()
            val stores = db.getJSONArray("stores")
            val picks = JSONArray()
            for (i in 0 until min(5, stores.length())) {
                val s = stores.getJSONObject(i)
                val items = s.optJSONArray("items") ?: continue
                if (items.length() > 0) {
                    val it = items.getJSONObject(0)
                    picks.put(JSONObject().apply {
                        put("storeId", s.getString("id"))
                        put("storeName", s.getString("name"))
                        put("storeLogo", s.optString("logo", "logo.jpg"))
                        put("item", it)
                    })
                }
            }
            return resp(200, JSONObject().put("mealTime", "ترشيحات أوردرك لك ✨").put("picks", picks))
        }

        if (path == "/api/live-feed" && method == "GET") {
            val reels = db.optJSONArray("reels") ?: JSONArray()
            val stores = db.optJSONArray("stores") ?: JSONArray()
            val meta = db.optJSONObject("meta") ?: JSONObject()
            val sig = meta.optString("remoteFeedSig", computeCatalogSig(db))
            val ver = meta.optString("remoteVersion", meta.optString("version", "4.0.0"))
            return resp(200, JSONObject().apply {
                put("ok", true)
                put("otaSupported", true)
                put("cloudLocked", true)
                put("feedSig", sig)
                put("version", ver)
                put("reelsCount", reels.length())
                put("storesCount", stores.length())
                put("checkedAt", System.currentTimeMillis())
            })
        }

        if (path == "/api/sync-remote" && method == "POST") {
            return resp(200, syncRemoteCatalog(forceFetch = true))
        }

        if ((path == "/api/ask" || path == "/api/voice-assistant") && method == "POST") {
            val qRaw = body.optString(if (path == "/api/ask") "q" else "query", "").trim()
            if (qRaw.isBlank()) return resp(400, JSONObject().put("error", "قل أو اكتب طلبك أولاً"))
            val cid = getCidFromHeaders(headers, body.optString("cid", ""))
            val normQ = qRaw.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي").lowercase().trim()

            val lang = body.optString("lang", "ar")
            val isEn = lang == "en" || (Regex("^[a-zA-Z0-9\\s.,?!'\"-]+$").containsMatchIn(qRaw) && Regex("[a-zA-Z]{2,}").containsMatchIn(qRaw))
            if (isEn) {
                val low = qRaw.lowercase()
                val enReply = when {
                    Regex("^(hi|hello|hey|good morning|good evening|how are you)").containsMatchIn(low) ->
                        "Hello! Welcome to Orderak (Kafr Shukr & Banha). What are you craving today — Shawarma, Broasted Chicken, Burgers, or Groceries?"
                    Regex("(cash|pay|payment|delivery|whatsapp|tasfa|fee)").containsMatchIn(low) ->
                        "Payment is Cash on Delivery (COD) directly to the courier! Delivery starts at 15 EGP in Kafr Shukr / New Extension, 20 EGP Banha, 30 EGP Tasfa."
                    else -> "Welcome to Orderak! Tell me a dish or restaurant like Shawarma, Brostaky, Fawaz, Forsan, Pizza, or Yaqoot!"
                }
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", enReply)
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }

            if (Regex("^(السلام عليكم|سلام عليكم)").containsMatchIn(normQ) || (normQ.length <= 26 && normQ.contains("سلام عليكم"))) {
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "وعليكم السلام ورحمة الله وبركاته يا فندم! أهلاً بيك في أوردرك — تطلب إيه النهاردة؟ عندنا شاورما فراخ ولحمة، كريب، بروستد، كشري وطواجن، وأسماك!")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }
            if (normQ.length <= 25 && Regex("^(صباح الخير|صباح الفل|صباح النور)").containsMatchIn(normQ)) {
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "صباح الفل والجمال يا فندم! تحب تفطر إيه النهاردة؟ عندنا كشري وطواجن، شاورما، فطائر، كافيهات، وسوبر ماركت!")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }
            if (normQ.length <= 25 && Regex("^(مساء الخير|مساء الفل|مساء النور)").containsMatchIn(normQ)) {
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "مساء الفل والسعادة يا فندم! تحب تتعشى إيه النهاردة؟ قولي نوع الأكل أو اسم المطعم اللي في بالك!")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }
            if (Regex("^(عامل ايه|ازيك|اخبارك|اخبارك ايه|اهلا|مرحبا|هاي|هلو|عامله ايه|ايه الاخبار|كيف حالك)").containsMatchIn(normQ) ||
                (normQ.length <= 22 && Regex("(عامل ايه|ازيك|اخبارك)").containsMatchIn(normQ))) {
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "الحمد لله بخير يا فندم، يومك سعيد! أنا مساعد أوردرك الذكي — تحب أساعدك في إيه النهاردة؟ تسأل عن منيو مطعم، ترشيح أكلة، ولا تتأكد من التوصيل؟")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }
            if (normQ.length <= 26 && Regex("^(شكرا|تسلم|حبيبي|ممتاز|تمام|كتر خيرك|يعطيك العافيه|ماشي|حلو جدا|جزاك الله خيرا)").containsMatchIn(normQ)) {
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "العفو يا فندم، تحت أمرك في أي وقت! نورت أوردرك ❤️ لو احتجت أي وجبة قولي فوراً.")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }
            if (Regex("(مين انت|انت مين|اسمك ايه|بتعمل ايه|بتساعدني ازاي)").containsMatchIn(normQ)) {
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "أنا مساعد أوردرك الذكي! بساعدك تبحث في منيوهات كفر شكر وبنها بالأسعار الرسمية، تضيف وجباتك للسلة، وتبعت طلبك مباشرة لواتساب المطعم والدفع عند الاستلام.")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }

            if (Regex("(توصيل|دليفري|بكام|تصفا|بيوصل|هيرد|واتساب|الدفع|كاش|فيزا|المنطقه الجديده|الممشي|الكورنيش)").containsMatchIn(normQ) &&
                !Regex("(كشري|شاورما|بيتزا|بروست|فواز|فرسان|سمك|كريب|ماركت|ياقوت)").containsMatchIn(normQ)) {
                val delivReply = when {
                    normQ.contains("كاش") || normQ.contains("الدفع") || normQ.contains("فيزا") -> "الدفع الأساسي في أوردرك هو الدفع عند الاستلام (كاش للمندوب)، وكمان متاح فودافون كاش عند الرغبة."
                    else -> "التوصيل متاح لكل قرى ومناطق كفر شكر وتصفا وكفر تصفا وبنها، وثمن التوصيل بيتحدد مع المطعم أو المندوب مباشرة على واتساب حسب المسافة وأسعار المواصلات الحالية!"
                }
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", delivReply)
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }

            val wantsInfo = Regex("(رقم|تليفون|موبايل|هاتف|عنوان|مكان|فين|فروع|شغال)").containsMatchIn(normQ)
            if (wantsInfo && !Regex("(توصيل|سعر التوصيل)").containsMatchIn(normQ)) {
                val normSearchInfo = normQ.replace("فوزي", "فواز").replace("ياكوت", "ياقوت").replace("بورستاكي", "بروستاكي").replace("كازينو", "كازيون")
                val storesInfo = db.getJSONArray("stores")
                for (i in 0 until storesInfo.length()) {
                    val st = storesInfo.getJSONObject(i)
                    val sN = st.optString("name", "").replace("أ", "ا").replace("إ", "ا").replace("ة", "ه").replace("ى", "ي").lowercase()
                    val kToks = normSearchInfo.split(" ").filter { it.length >= 4 }
                    if (kToks.any { sN.contains(it) }) {
                        val ph = st.optString("phone", "")
                        val wa = st.optString("whatsappPhone", ph)
                        return resp(200, JSONObject().apply {
                            put("ok", true)
                            put("reply", "📍 ${st.optString("name")}: ${st.optString("address")}. 📞 تقدر تتصل على $ph${if (st.optBoolean("browseOnly")) "" else " أو تطلب واتساب على $wa"}!")
                            put("matchedStore", JSONObject().put("id", st.getString("id")).put("name", st.optString("name")))
                            put("suggestedItems", JSONArray())
                            put("stores", JSONArray())
                        })
                    }
                }
            }

            if (Regex("(طلبي فين|اوردر|حاله الطلب|اخر طلب|متابعه|اتاكد|وصل فين)").containsMatchIn(normQ) &&
                !Regex("(اطلب|عايز|عاوز)").containsMatchIn(normQ)) {
                val orders = db.getJSONArray("orders")
                var latest: JSONObject? = null
                for (i in 0 until orders.length()) {
                    val o = orders.getJSONObject(i)
                    if (o.optString("cid") == cid) { latest = o; break }
                }
                val rTxt = if (latest != null) {
                    val stLbl = when (latest.optString("status")) {
                        "done" -> "تم التوصيل"
                        "accepted" -> "المطعم أكد الطلب وجاري التجهيز والتوصيل"
                        else -> "في انتظار تأكيد المطعم على واتساب"
                    }
                    "آخر طلب ليك من ${latest.optString("restaurant")} قيمته ${latest.optDouble("totalDue").toInt()} جنيه وحالته الآن: $stLbl. تقدر تكلم المطعم أو تفتح الواتساب من تبويب طلباتي!"
                } else {
                    "مفيش طلبات مسجلة حالياً على جهازك. اختار مطعمك المفضل واطلب عبر واتساب وهتتابع كل خطوة من تبويب طلباتي!"
                }
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", rTxt)
                    put("action", if (latest != null) "track" else "")
                    put("suggestedItems", JSONArray())
                    put("stores", JSONArray())
                })
            }

            val budgetMatch = Regex("(?:معايا|ميزانيه|بحدود|حوالي|تحت|اقل من)\\s*(\\d{2,4})").find(normQ)
            val stores = db.getJSONArray("stores")
            if (budgetMatch != null) {
                val budget = budgetMatch.groupValues[1].toDoubleOrNull() ?: 100.0
                val picks = mutableListOf<Pair<Double, JSONObject>>()
                for (i in 0 until stores.length()) {
                    val s = stores.getJSONObject(i)
                    val sCat = s.optString("category", "")
                    if (sCat == "ماركت" || sCat == "خدمات") continue
                    val items = s.optJSONArray("items") ?: continue
                    for (j in 0 until items.length()) {
                        val it = items.getJSONObject(j)
                        val p = it.optDouble("price", 0.0)
                        if (p >= max(25.0, budget * 0.45) && p <= budget) {
                            picks.add(p to JSONObject().apply {
                                put("storeId", s.getString("id"))
                                put("storeName", s.optString("name"))
                                put("itemId", it.getString("id"))
                                put("name", it.optString("name"))
                                put("price", p)
                                put("img", it.optString("img", s.optString("logo", "logo.jpg")))
                            })
                        }
                    }
                }
                picks.sortByDescending { it.first }
                val topArr = JSONArray()
                for (k in 0 until min(5, picks.size)) topArr.put(picks[k].second)
                val bReply = if (topArr.length() > 0) {
                    val top = topArr.getJSONObject(0)
                    "في حدود ${budget.toInt()} جنيه أنصحك بـ ${top.getString("name")} من ${top.getString("storeName")} بسعر ${top.getDouble("price").toInt()} جنيه! شوف باقي الاختيارات تحت."
                } else {
                    "عندنا سندوتشات وأكلات تبدأ من 30 جنيه في كشري وصاية وفواز السوري وفرسان الشام، جرب تطلب أي صنف يناسبك!"
                }
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", bReply)
                    put("suggestedItems", topArr)
                    put("stores", JSONArray())
                })
            }

            if (Regex("(عرض|عروض|تخفيض|رشحلي|جوعان|جعان|اكل ايه|اقترح)").containsMatchIn(normQ) &&
                !Regex("(فواز|فوزي|فرسان|وصايه|بروستاكي|جوستو|بيتزا|سمك|القرش|كشري|شاورما|كريب)").containsMatchIn(normQ)) {
                val promoArr = JSONArray()
                val fb = db.optJSONArray("fbOffers") ?: JSONArray()
                for (i in 0 until min(4, fb.length())) {
                    val f = fb.getJSONObject(i)
                    val st = findStore(f.optString("storeId")) ?: continue
                    val items = st.optJSONArray("items") ?: continue
                    if (items.length() > 0) {
                        val it = items.getJSONObject(0)
                        promoArr.put(JSONObject().apply {
                            put("storeId", st.getString("id"))
                            put("storeName", st.optString("name"))
                            put("itemId", it.getString("id"))
                            put("name", it.optString("name"))
                            put("price", it.optDouble("price", 0.0))
                            put("img", it.optString("img", st.optString("logo", "logo.jpg")))
                        })
                    }
                }
                return resp(200, JSONObject().apply {
                    put("ok", true)
                    put("reply", "أشهر المنيوهات والعروض الرسمية المتاحة اليوم: عروض بروستاكي من 130 ج، وشاورما فرسان الشام وفواز السوري من 70 ج، وكشري وطواجن وصاية! تقدر تضيف أي وجبة تحت.")
                    put("suggestedItems", promoArr)
                    put("stores", JSONArray())
                })
            }

            val wantsCheapest = Regex("(ارخص|اقل سعر|اوفر|توفير|اقتصادي)").containsMatchIn(normQ)
            val wantsPriciest = Regex("(اغلي|اعلي سعر|اكبر صينيه|اكبر وجبه)").containsMatchIn(normQ)
            if (Regex("(كيدز ايريا|العاب اطفال|سمايل)").containsMatchIn(normQ) && !wantsCheapest) {
                val smile = findStore("smile_cafe_ks")
                if (smile != null) {
                    return resp(200, JSONObject().apply {
                        put("ok", true)
                        put("reply", "🎈 متاح في ${smile.optString("name")}: تذكرة دخول الكيدز إيريا بـ 30 جنيه فقط + باقة أم وطفل 105 ج + مشروبات ووافل وبيتزا!")
                        put("matchedStore", JSONObject().put("id", "smile_cafe_ks").put("name", smile.optString("name")))
                        put("suggestedItems", JSONArray())
                        put("stores", JSONArray())
                    })
                }
            }

            val normExp = normQ.replace("فوزي", "فواز").replace("بروستاجي", "بروستاكي").replace("بورستاكي", "بروستاكي").replace("بروستاتو", "بروستاكي").replace("بروساتو", "بروستاكي").replace("ياكوت", "ياقوت").replace("كازينو", "كازيون")
            val stopWords = setOf("عايز", "اطلب", "من", "في", "علي", "الى", "ايه", "موجود", "الموجوده", "النهارده", "لو", "سمحت", "ممكن", "عندي", "عاوز", "اريد", "ابعت", "ارخص", "اغلي", "وجبه", "اكله", "عندك", "عن")
            val toks = normExp.split(" ").filter { it.length >= 2 && it !in stopWords }
            val suggestedList = mutableListOf<Pair<Double, JSONObject>>()
            val matchedStoresArr = JSONArray()
            var bestStore: JSONObject? = null

            for (i in 0 until stores.length()) {
                val s = stores.getJSONObject(i)
                val sName = s.optString("name", "").replace("أ", "ا").replace("إ", "ا").replace("ة", "ه").replace("ى", "ي").lowercase()
                val storeHit = toks.any { tok -> sName.contains(tok) }
                if (storeHit) {
                    if (bestStore == null) bestStore = s
                    if (matchedStoresArr.length() < 4) matchedStoresArr.put(JSONObject().put("id", s.getString("id")).put("name", s.optString("name")))
                }
                val items = s.optJSONArray("items") ?: continue
                for (j in 0 until items.length()) {
                    val it = items.getJSONObject(j)
                    val iName = it.optString("name", "").replace("أ", "ا").replace("إ", "ا").replace("ة", "ه").replace("ى", "ي").lowercase()
                    val itemHit = toks.any { tok -> iName.contains(tok) }
                    if (storeHit || itemHit) {
                        val p = it.optDouble("price", 0.0)
                        suggestedList.add(p to JSONObject().apply {
                            put("storeId", s.getString("id"))
                            put("storeName", s.optString("name"))
                            put("itemId", it.getString("id"))
                            put("name", it.optString("name"))
                            put("price", p)
                            put("img", it.optString("img", s.optString("logo", "logo.jpg")))
                        })
                    }
                }
            }
            if (wantsCheapest) suggestedList.sortBy { it.first }
            else if (wantsPriciest) suggestedList.sortByDescending { it.first }
            val suggested = JSONArray()
            for (k in 0 until min(6, suggestedList.size)) suggested.put(suggestedList[k].second)

            val finalReply = if (suggested.length() > 0) {
                val top = suggested.getJSONObject(0)
                val second = if (suggested.length() > 1) suggested.getJSONObject(1) else null
                val prefix = when {
                    wantsCheapest -> "أرخص وأوفر اختيار متاح: "
                    wantsPriciest -> "أكبر اختيار متاح: "
                    else -> "من عيوني يا فندم! "
                }
                "${prefix}في ${top.getString("storeName")} هتلاقي ${top.getString("name")} بسعر ${top.getDouble("price").toInt()} جنيه" +
                    (if (second != null) " وكمان ${second.getString("name")} بـ ${second.getDouble("price").toInt()} جنيه" else "") +
                    ". تقدر تضيف للسلة فوراً من تحت!"
            } else {
                "أنا معاك يا فندم في أوردرك! أقدر أجبلك أي منيو أو أرخص وجبة في فواز السوري، فرسان الشام، بروستاكي، ماكدونالدز، كنتاكي، أو سمايل كافيه وكيدز إيريا!"
            }

            return resp(200, JSONObject().apply {
                put("ok", true)
                put("reply", finalReply)
                if (bestStore != null) {
                    put("matchedStore", JSONObject().put("id", bestStore.getString("id")).put("name", bestStore.optString("name")))
                }
                put("stores", matchedStoresArr)
                put("suggestedItems", suggested)
            })
        }

        if (path == "/api/geo/reverse" && method == "GET") {
            val lat = query["lat"]?.toDoubleOrNull() ?: 30.5471
            val lng = query["lng"]?.toDoubleOrNull() ?: 31.2673
            val zones = db.getJSONArray("zones")
            var best: JSONObject? = null
            var bestD = Double.MAX_VALUE
            for (i in 0 until zones.length()) {
                val z = zones.getJSONObject(i)
                val d = haversineKm(lat, lng, z.optDouble("lat", 30.5471), z.optDouble("lng", 31.2673))
                if (d < bestD) { bestD = d; best = z }
            }
            return resp(200, JSONObject().put("zone", best ?: JSONObject().put("city", "كفر شكر").put("name", "مركز كفر شكر").put("landmark", "شارع جمال عبد الناصر")))
        }

        if ((path == "/api/checkout/quote" || path == "/api/codes/validate") && method == "POST") {
            val cid = getCidFromHeaders(headers, body.optString("cid", ""))
            val promo = if (path.endsWith("validate")) body.optString("code", "") else body.optString("promoCode", "")
            val (sum, err) = buildQuote(
                body.optJSONObject("lines") ?: JSONObject(),
                promo, cid, body.optString("phone", ""),
                body.optDouble("lat", 30.5471), body.optDouble("lng", 31.2673),
                body.optBoolean("useWallet", false),
                body.optString("zoneId", ""), body.optString("addr", "")
            )
            if (err != null || sum == null) return resp(400, JSONObject().put("error", err ?: "خطأ في السلة"))
            sum.remove("primaryStore")
            return resp(200, JSONObject().put("ok", true).put("summary", sum))
        }

        if (path == "/api/orders" && method == "POST") {
            val cid = getCidFromHeaders(headers, body.optString("cid", ""))
            val idemKey = body.optString("idempotencyKey", "").trim()
            val idemMap = db.getJSONObject("idempotency")
            if (idemKey.isNotBlank() && idemMap.has(idemKey)) {
                val oldId = idemMap.getString(idemKey)
                val orders = db.getJSONArray("orders")
                for (i in 0 until orders.length()) {
                    val o = orders.getJSONObject(i)
                    if (o.getString("id") == oldId) return resp(200, JSONObject().put("ok", true).put("order", o).put("deduplicated", true))
                }
            }
            val phone = body.optString("phone", "").trim()
            val (sum, err) = buildQuote(
                body.optJSONObject("lines") ?: JSONObject(),
                body.optString("promoCode", ""), cid, phone,
                body.optDouble("lat", 30.5471), body.optDouble("lng", 31.2673),
                body.optBoolean("useWallet", false),
                body.optString("zoneId", ""), body.optString("addr", "")
            )
            if (err != null || sum == null) return resp(400, JSONObject().put("error", err ?: "خطأ في الطلب"))

            val pCode = sum.optString("promoCode", "")
            if (pCode.isNotBlank()) {
                val codes = db.getJSONArray("codes")
                for (i in 0 until codes.length()) {
                    val c = codes.getJSONObject(i)
                    if (c.getString("code") == pCode) {
                        c.put("usedCount", c.optInt("usedCount", 0) + 1)
                        break
                    }
                }
            }

            val st = sum.getJSONObject("primaryStore")
            val now = System.currentTimeMillis()
            val order = JSONObject().apply {
                put("id", uid("ord_"))
                put("cid", cid)
                put("customer", body.optString("customer", "عميل"))
                put("phone", phone)
                put("addr", body.optString("addr", ""))
                put("lat", body.optDouble("lat", 30.5471))
                put("lng", body.optDouble("lng", 31.2673))
                put("storeId", st.getString("id"))
                put("storePhone", st.optString("phone", "01024713976"))
                put("restaurant", st.getString("name"))
                put("items", sum.getString("itemsSummary"))
                put("originalPrice", sum.getDouble("originalSubtotal"))
                put("price", sum.getDouble("finalTotal") - sum.getDouble("deliveryFee"))
                put("promoCode", pCode)
                put("promoDiscount", sum.getDouble("promoDiscount"))
                put("fee", sum.getDouble("deliveryFee"))
                put("deliveryFeeKnown", sum.optBoolean("deliveryFeeKnown", true))
                put("walletUsed", sum.getDouble("walletUsed"))
                put("totalDue", sum.getDouble("finalTotal"))
                put("integritySig", sum.getString("sig"))
                put("paymentMethod", body.optString("paymentMethod", "cash"))
                put("notes", body.optString("notes", ""))
                put("status", "new")
                put("courier", "")
                put("etaMinutes", 25)
                put("chat", JSONArray().put(JSONObject().apply {
                    put("id", uid("ch_"))
                    put("sender", "system")
                    put("name", "نظام أوردرك الآمن")
                    put("text", "تم تأكيد طلبك بنجاح ✅")
                    put("createdAt", now)
                }))
                put("created_at", now)
            }
            val orders = db.getJSONArray("orders")
            val newArr = JSONArray().put(order)
            for (i in 0 until orders.length()) newArr.put(orders.getJSONObject(i))
            db.put("orders", newArr)
            if (idemKey.isNotBlank()) idemMap.put(idemKey, order.getString("id"))

            val w = ensureWallet(cid)
            w.put("totalOrders", w.optInt("totalOrders", 0) + 1)
            w.put("totalSpent", w.optDouble("totalSpent", 0.0) + sum.getDouble("finalTotal"))
            if (sum.getDouble("walletUsed") > 0) w.put("balance", max(0.0, w.optDouble("balance", 0.0) - sum.getDouble("walletUsed")))
            saveDb()

            NativeHardware.showOrderNotification(context, "تم تأكيد طلبك في أوردرك", "${st.getString("name")} — الإجمالي ${sum.getDouble("finalTotal")} ج 🛵")
            return resp(200, JSONObject().put("ok", true).put("order", order))
        }

        if (path == "/api/my" && method == "GET") {
            val cid = getCidFromHeaders(headers, query["cid"] ?: "")
            val orders = db.getJSONArray("orders")
            val mine = JSONArray()
            for (i in 0 until orders.length()) {
                val o = orders.getJSONObject(i)
                if (cid.isNotBlank() && o.optString("cid") == cid) mine.put(o)
            }
            return resp(200, JSONObject().put("orders", mine))
        }

        val chatMatch = Regex("^/api/orders/([^/]+)/chat$").find(path)
        if (chatMatch != null && method == "POST") {
            val oid = chatMatch.groupValues[1]
            val cid = getCidFromHeaders(headers, body.optString("cid", ""))
            val orders = db.getJSONArray("orders")
            for (i in 0 until orders.length()) {
                val o = orders.getJSONObject(i)
                if (o.getString("id") == oid) {
                    if (o.optString("cid") != cid) return resp(403, JSONObject().put("error", "ممنوع الوصول لهذا الطلب"))
                    val msg = JSONObject().put("id", uid("ch_")).put("sender", "customer").put("name", body.optString("name", "العميل")).put("text", body.optString("text", "")).put("createdAt", System.currentTimeMillis())
                    o.getJSONArray("chat").put(msg)
                    saveDb()
                    return resp(200, JSONObject().put("ok", true).put("msg", msg))
                }
            }
            return resp(404, JSONObject().put("error", "الطلب غير موجود"))
        }

        val ordCustMatch = Regex("^/api/orders/([^/]+)/customer-status$").find(path)
        if (ordCustMatch != null && (method == "POST" || method == "PATCH")) {
            val oid = ordCustMatch.groupValues[1]
            val cid = getCidFromHeaders(headers, body.optString("cid", ""))
            val target = body.optString("status", "").trim()
            if (target !in listOf("new", "accepted", "done", "cancel")) return resp(400, JSONObject().put("error", "حالة غير صالحة"))
            val orders = db.getJSONArray("orders")
            for (i in 0 until orders.length()) {
                val o = orders.getJSONObject(i)
                if (o.getString("id") == oid) {
                    if (o.optString("cid") != cid) return resp(403, JSONObject().put("error", "غير مصرح لتعديل هذا الطلب"))
                    o.put("status", target)
                    if (target == "accepted") {
                        o.put("courier", body.optString("note", "تواصل مباشر مع المطعم"))
                        o.put("etaMinutes", o.optInt("etaMinutes", 25))
                    } else if (target == "done") {
                        o.put("etaMinutes", 0)
                    }
                    saveDb()
                    return resp(200, JSONObject().put("ok", true).put("order", o))
                }
            }
            return resp(404, JSONObject().put("error", "الطلب غير موجود"))
        }

        if (path == "/api/reels" && method == "GET") {
            return resp(200, JSONObject().put("reels", db.getJSONArray("reels")))
        }
        val reelLikeMatch = Regex("^/api/reels/([^/]+)/like$").find(path)
        if (reelLikeMatch != null && method == "POST") {
            val rid = reelLikeMatch.groupValues[1]
            val reels = db.getJSONArray("reels")
            for (i in 0 until reels.length()) {
                val r = reels.getJSONObject(i)
                if (r.getString("id") == rid) {
                    r.put("likes", r.optInt("likes", 0) + 1)
                    saveDb()
                    return resp(200, JSONObject().put("ok", true).put("liked", true).put("likes", r.getInt("likes")))
                }
            }
        }
        val reelCommentMatch = Regex("^/api/reels/([^/]+)/comments$").find(path)
        if (reelCommentMatch != null && method == "POST") {
            val rid = reelCommentMatch.groupValues[1]
            val reels = db.getJSONArray("reels")
            for (i in 0 until reels.length()) {
                val r = reels.getJSONObject(i)
                if (r.getString("id") == rid) {
                    val cm = JSONObject().put("id", uid("rc_")).put("author", body.optString("author", "عميل")).put("text", body.optString("text", "")).put("createdAt", System.currentTimeMillis())
                    r.optJSONArray("comments")?.put(cm)
                    saveDb()
                    return resp(200, JSONObject().put("ok", true).put("comment", cm))
                }
            }
        }

        if (path == "/api/reviews" && method == "POST") {
            val rev = JSONObject().put("id", uid("rv_")).put("storeId", body.optString("storeId")).put("author", body.optString("author", "عميل")).put("foodRating", body.optInt("foodRating", 5)).put("driverRating", body.optInt("driverRating", 5)).put("comment", body.optString("comment", "")).put("createdAt", System.currentTimeMillis())
            db.getJSONArray("reviews").put(rev)
            saveDb()
            return resp(200, JSONObject().put("ok", true).put("review", rev))
        }

        if (path == "/api/live-ticker" && method == "GET") {
            return resp(200, JSONObject().put("feed", JSONArray().put("🐆 أسعار المطاعم الرسمية 100% في كفر شكر وتصفا وبنها").put("🛵 اطلب مباشرة للمطعم عبر واتساب — الدفع عند الاستلام")))
        }

        if (path == "/api/missions" && method == "GET") {
            return resp(200, JSONObject().put("streak", 1).put("missions", JSONArray().put(JSONObject().put("id", "m1").put("title", "أكمل أول طلب لك").put("reward", 10).put("done", false).put("claimed", false))))
        }

        if (path == "/api/codes" && method == "GET") {
            return resp(200, JSONObject().put("codes", publicCodesArray()))
        }

        return resp(200, JSONObject().put("ok", true))
    }
}
