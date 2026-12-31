package `in`.aarogyacare.companion

import android.content.Context
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentReference
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Source
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withTimeout
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

private const val SOURCE = "healthConnect"
private const val DAYS = 7L

private fun Instant.stamp() = Timestamp(epochSecond, 0)

class NoConsent : Exception()

/** Copies the last seven days into users/{uid}/steps, heartRate and sleep. */
class Uploader(private val context: Context, private val db: FirebaseFirestore, private val reader: HealthReader) {

    suspend fun sync(uid: String): String {
        val user = db.collection("users").document(uid)
        // Ask the server, so a withdrawn consent is noticed. Nothing is read from Health Connect before this.
        val consent = withTimeout(30_000) { user.collection("consents").document("current").get(Source.SERVER).await() }
        if (consent.getBoolean("healthData") != true) throw NoConsent()

        val granted = reader.granted()
        val now = Instant.now()
        val from = now.minus(Duration.ofDays(DAYS))
        val writes = mutableListOf<Pair<DocumentReference, Map<String, Any>>>()
        val deletes = mutableListOf<DocumentReference>()
        val done = mutableListOf<String>()
        val zone = ZoneId.systemDefault()

        if (STEPS_PERMISSION in granted) {
            val days = reader.steps(LocalDate.now().minusDays(DAYS - 1), LocalDateTime.now())
            days.forEach { d ->
                writes += user.collection("steps").document("hc_${d.day}") to mapOf(
                    "count" to d.count.coerceIn(0, 200_000), "date" to d.day.toString(), "source" to SOURCE,
                    "startAt" to d.start.stamp(), "endAt" to d.end.stamp(), "createdAt" to stepsCreatedAt(d.day).stamp(),
                )
            }
            done += "${days.size} days of steps"
        }

        // Remember how far heart rate was copied, to avoid rewriting a whole week each time.
        val prefs = context.getSharedPreferences("sync", Context.MODE_PRIVATE)
        var heartSynced = false
        if (HEART_PERMISSION in granted) {
            // Two days of overlap, because watches often deliver late.
            val last = Instant.ofEpochSecond(prefs.getLong("heart_$uid", 0))
            val since = bucketStart(maxOf(from, last.minus(Duration.ofDays(2))))
            val points = reader.heartRate(since, now)
            points.forEach { p ->
                writes += user.collection("heartRate").document(p.id) to mapOf(
                    "bpm" to p.bpm, "measuredAt" to p.time.stamp(), "source" to SOURCE, "origin" to p.origin.take(200), "createdAt" to p.time.stamp(),
                )
            }
            heartSynced = true
            done += "${points.size} heart rate readings"
        }

        if (SLEEP_PERMISSION in granted) {
            val nights = reader.sleep(from, now)
            val ids = nights.map { it.id }.toSet()
            // Remove an earlier upload that a newer, different session now covers.
            val old = withTimeout(30_000) {
                user.collection("sleep").whereGreaterThanOrEqualTo("createdAt", from.minus(Duration.ofDays(1)).stamp()).get(Source.SERVER).await()
            }
            old.documents.filter { doc ->
                val start = doc.getTimestamp("startAt")?.seconds
                val end = doc.getTimestamp("endAt")?.seconds
                doc.getString("source") == SOURCE && doc.id !in ids && start != null && end != null &&
                    nights.any { start < it.end.epochSecond && it.start.epochSecond < end }
            }.forEach { deletes += it.reference }
            nights.forEach { n ->
                writes += user.collection("sleep").document(n.id) to mapOf(
                    "minutes" to n.minutes, "date" to n.end.atZone(zone).toLocalDate().toString(), "source" to SOURCE,
                    "startAt" to n.start.stamp(), "endAt" to n.end.stamp(), "createdAt" to n.start.stamp(), "origin" to n.origin.take(200),
                    "deepMinutes" to n.deep, "remMinutes" to n.rem, "lightMinutes" to n.light, "awakeMinutes" to n.awake,
                )
            }
            done += "${nights.size} sleep sessions"
        }

        deletes.chunked(400).forEach { part ->
            val batch = db.batch()
            part.forEach { batch.delete(it) }
            withTimeout(60_000) { batch.commit().await() }
        }
        writes.chunked(400).forEach { part ->
            val batch = db.batch()
            part.forEach { (ref, data) -> batch.set(ref, data) }
            withTimeout(60_000) { batch.commit().await() }
        }
        if (heartSynced) prefs.edit().putLong("heart_$uid", now.epochSecond).apply()
        return if (done.isEmpty()) "No Health Connect permission is granted, so nothing was copied." else "Copied ${done.joinToString()}."
    }
}
