package `in`.aarogyacare.companion

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Instant
import java.time.LocalDate

class MappingTest {
    private val t = Instant.parse("2026-12-01T10:00:00Z")

    @Test fun `heart rate is averaged per five minutes and duplicates count once`() {
        val points = heartPoints(listOf(
            Sample(t, 60, "a"), Sample(t, 60, "b"), Sample(t.plusSeconds(60), 80, "a"),
            Sample(t.plusSeconds(300), 90, "a"), Sample(t.plusSeconds(301), 999, "a"),
        ))
        assertEquals(listOf(70L, 90L), points.map { it.bpm })
        assertEquals("hc_${t.epochSecond}", points[0].id)
    }

    @Test fun `the same data gives the same ids`() {
        val samples = listOf(Sample(t.plusSeconds(7), 70, "a"))
        assertEquals(heartPoints(samples).map { it.id }, heartPoints(samples + samples).map { it.id })
    }

    @Test fun `overlapping sleep keeps the longest session`() {
        val long = Night(t, t.plusSeconds(8 * 3600), "watch", 60, 60, 300, 30)
        val short = Night(t.plusSeconds(600), t.plusSeconds(7 * 3600), "phone", 0, 0, 0, 0)
        val nap = Night(t.plusSeconds(12 * 3600), t.plusSeconds(13 * 3600), "watch", 0, 0, 0, 0)
        assertEquals(listOf(long, nap), withoutOverlaps(listOf(short, nap, long)))
        assertEquals(450L, long.minutes)
    }

    @Test fun `a day total has a fixed createdAt that is never in the future`() {
        val day = LocalDate.parse("2026-12-24")
        assertEquals(Instant.parse("2026-12-23T10:00:00Z"), stepsCreatedAt(day))
        // The earliest moment this date exists anywhere is UTC+14.
        assertTrue(!stepsCreatedAt(day).isAfter(Instant.parse("2026-12-23T10:00:00Z")))
    }
}
