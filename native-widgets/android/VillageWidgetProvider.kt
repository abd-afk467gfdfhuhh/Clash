package com.molookclash.app.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import com.molookclash.app.R
import org.json.JSONObject
import kotlin.math.max

/**
 * Android Home Screen AppWidget showing live Clash village upgrades.
 * Reads JSON snapshot saved by WidgetBridge Capacitor plugin into SharedPreferences
 * under key: "coc_native_widget_payload_v1".
 */
class VillageWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val prefs = context.getSharedPreferences("MolookClashWidget", Context.MODE_PRIVATE)
        val raw = prefs.getString("coc_native_widget_payload_v1", null)
        val summary = formatSummary(raw)

        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.village_widget)
            views.setTextViewText(R.id.widget_title, "تطويرات القرية الجارية")
            views.setTextViewText(R.id.widget_body, summary)
            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }

    private fun formatSummary(rawJson: String?): String {
        if (rawJson.isNullOrBlank()) return "افتح التطبيق لاستيراد JSON القرية."
        return try {
            val obj = JSONObject(rawJson)
            val upgrades = obj.optJSONArray("upgrades") ?: return "لا توجد ترقيات جارية"
            if (upgrades.length() == 0) return "لا توجد ترقيات جارية"

            val nowMs = System.currentTimeMillis()
            val lines = mutableListOf<String>()
            val limit = minOf(4, upgrades.length())
            for (i in 0 until limit) {
                val u = upgrades.getJSONObject(i)
                val name = u.optString("nameAr")
                val endMs = u.optLong("endTimeMs", nowMs)
                val remSec = max(0L, (endMs - nowMs) / 1000L)
                lines.add("$name  •  ${formatClashDuration(remSec)}")
            }
            lines.joinToString("\n")
        } catch (_: Exception) {
            "افتح التطبيق لتحديث البيانات."
        }
    }

    private fun formatClashDuration(totalSec: Long): String {
        if (totalSec <= 0L) return "منتهي"
        val d = totalSec / 86400
        val h = (totalSec % 86400) / 3600
        val m = (totalSec % 3600) / 60
        return when {
            d > 0 -> "${d}ي ${h}س ${m}د"
            h > 0 -> "${h}س ${m}د"
            else -> "${max(1L, m)}د"
        }
    }
}
