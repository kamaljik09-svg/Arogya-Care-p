package `in`.aarogyacare.companion

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.Period
import kotlin.reflect.KClass

val STEPS_PERMISSION = HealthPermission.getReadPermission(StepsRecord::class)
val HEART_PERMISSION = HealthPermission.getReadPermission(HeartRateRecord::class)
val SLEEP_PERMISSION = HealthPermission.getReadPermission(SleepSessionRecord::class)
val PERMISSIONS = setOf(STEPS_PERMISSION, HEART_PERMISSION, SLEEP_PERMISSION)

data class DaySteps(val day: LocalDate, val count: Long, val start: Instant, val end: Instant)

class HealthReader(private val client: HealthConnectClient) {
    suspend fun granted(): Set<String> = client.permissionController.getGrantedPermissions()

    /** Health Connect's own aggregation removes double counting between apps. */
    suspend fun steps(from: LocalDate, to: LocalDateTime): List<DaySteps> {
        val zone = java.time.ZoneId.systemDefault()
        return client.aggregateGroupByPeriod(
            AggregateGroupByPeriodRequest(
                metrics = setOf(StepsRecord.COUNT_TOTAL),
                timeRangeFilter = TimeRangeFilter.between(from.atStartOfDay(), to),
                timeRangeSlicer = Period.ofDays(1),
            ),
        ).mapNotNull { row ->
            val count = row.result[StepsRecord.COUNT_TOTAL] ?: return@mapNotNull null
            DaySteps(row.startTime.toLocalDate(), count, row.startTime.atZone(zone).toInstant(), (if (row.endTime.isBefore(to)) row.endTime else to).atZone(zone).toInstant())
        }
    }

    private suspend fun <T : Record> all(type: KClass<T>, from: Instant, to: Instant): List<T> {
        val out = mutableListOf<T>()
        var token: String? = null
        do {
            val page = client.readRecords(ReadRecordsRequest(type, TimeRangeFilter.between(from, to), pageToken = token))
            out += page.records
            token = page.pageToken
        } while (!token.isNullOrEmpty())
        return out
    }

    suspend fun heartRate(from: Instant, to: Instant): List<HeartPoint> = heartPoints(
        all(HeartRateRecord::class, from, to).flatMap { record ->
            record.samples.filter { it.time >= from && it.time <= to }.map { Sample(it.time, it.beatsPerMinute, record.metadata.dataOrigin.packageName) }
        },
    )

    suspend fun sleep(from: Instant, to: Instant): List<Night> = withoutOverlaps(
        all(SleepSessionRecord::class, from, to).map { record ->
            fun minutes(vararg stage: Int) = record.stages.filter { it.stage in stage }.sumOf { it.endTime.epochSecond - it.startTime.epochSecond } / 60
            Night(
                record.startTime, record.endTime, record.metadata.dataOrigin.packageName,
                deep = minutes(SleepSessionRecord.STAGE_TYPE_DEEP),
                rem = minutes(SleepSessionRecord.STAGE_TYPE_REM),
                light = minutes(SleepSessionRecord.STAGE_TYPE_LIGHT),
                awake = minutes(SleepSessionRecord.STAGE_TYPE_AWAKE, SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED, SleepSessionRecord.STAGE_TYPE_OUT_OF_BED),
            )
        },
    )
}
