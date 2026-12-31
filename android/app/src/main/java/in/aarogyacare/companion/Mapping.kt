package `in`.aarogyacare.companion

import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

// Pure functions, no Android imports, so they can be unit tested anywhere.
// Document ids are derived from the time of the data, so syncing again overwrites instead of duplicating.

const val BUCKET_SECONDS = 300L

data class Sample(val time: Instant, val bpm: Long, val origin: String)
data class HeartPoint(val id: String, val time: Instant, val bpm: Long, val origin: String)
data class Night(val start: Instant, val end: Instant, val origin: String, val deep: Long, val rem: Long, val light: Long, val awake: Long) {
    val id get() = "hc_${start.epochSecond}"
    val minutes get() = ((end.epochSecond - start.epochSecond) / 60 - awake).coerceIn(0, 1440)
}

fun bucketStart(t: Instant): Instant = Instant.ofEpochSecond(Math.floorDiv(t.epochSecond, BUCKET_SECONDS) * BUCKET_SECONDS)

/** One average per five minutes. The same instant reported by two apps is counted once. */
fun heartPoints(samples: List<Sample>): List<HeartPoint> =
    samples.filter { it.bpm in 30..250 }
        .distinctBy { it.time }
        .groupBy { bucketStart(it.time) }
        .map { (start, group) ->
            val origins = group.map { it.origin }.distinct()
            HeartPoint("hc_${start.epochSecond}", start, Math.round(group.map { it.bpm }.average()), origins.singleOrNull() ?: "multiple")
        }
        .sortedBy { it.time }

/** A watch and a phone often both record one night. Keep the longest of any overlapping sessions. */
fun withoutOverlaps(nights: List<Night>): List<Night> {
    val kept = mutableListOf<Night>()
    nights.filter { it.minutes >= 1 && it.end.epochSecond - it.start.epochSecond <= 86_400 }
        .sortedByDescending { it.end.epochSecond - it.start.epochSecond }
        .forEach { n -> if (kept.none { n.start < it.end && it.start < n.end }) kept.add(n) }
    return kept.sortedBy { it.start }
}

/**
 * A fixed createdAt for a day's step total. It must not change between syncs (the rules refuse that)
 * and must not be in the future in any time zone, so it is 14 hours before that date begins in UTC.
 */
fun stepsCreatedAt(day: LocalDate): Instant = day.atStartOfDay().toInstant(ZoneOffset.UTC).minusSeconds(14 * 3600)
