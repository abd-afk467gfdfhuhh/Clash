package com.molookclash.app.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.widget.RemoteViews;

import com.molookclash.app.MainActivity;
import com.molookclash.app.R;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Android Home Screen AppWidget showing live Clash village upgrades.
 * Reads JSON snapshot saved by WidgetBridgePlugin into SharedPreferences
 * under key: "coc_native_widget_payload_v1".
 */
public class VillageWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "MolookClashWidget";
    public static final String PAYLOAD_KEY = "coc_native_widget_payload_v1";

    @Override
    public void onUpdate(
            Context context,
            AppWidgetManager appWidgetManager,
            int[] appWidgetIds
    ) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName provider = new ComponentName(context, VillageWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(provider);
        if (ids == null || ids.length == 0) return;
        for (int id : ids) {
            updateSingleWidget(context, manager, id);
        }
    }

    private static void updateSingleWidget(
            Context context,
            AppWidgetManager appWidgetManager,
            int appWidgetId
    ) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(PAYLOAD_KEY, null);
        String summary = formatSummary(raw);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.village_widget);
        views.setTextViewText(R.id.widget_title, "ملوك كلاش — التطويرات الجارية");
        views.setTextViewText(R.id.widget_body, summary);

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, flags);
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static String formatSummary(String rawJson) {
        if (rawJson == null || rawJson.trim().isEmpty()) {
            return "افتح التطبيق لاستيراد JSON القرية.";
        }
        try {
            JSONObject obj = new JSONObject(rawJson);
            JSONArray upgrades = obj.optJSONArray("upgrades");
            if (upgrades == null || upgrades.length() == 0) {
                return "لا توجد ترقيات جارية حالياً.";
            }

            long nowMs = System.currentTimeMillis();
            StringBuilder sb = new StringBuilder();
            int limit = Math.min(4, upgrades.length());
            for (int i = 0; i < limit; i++) {
                JSONObject u = upgrades.getJSONObject(i);
                String name = u.optString("nameAr", "ترقية");
                String village = u.optString("villageName", "");
                long endMs = u.optLong("endTimeMs", nowMs);
                long remSec = Math.max(0L, (endMs - nowMs) / 1000L);
                if (i > 0) sb.append("\n");
                if (!village.isEmpty()) {
                    sb.append(village).append(" · ");
                }
                sb.append(name).append("  —  ").append(formatClashDuration(remSec));
            }
            return sb.toString();
        } catch (Exception e) {
            return "افتح التطبيق لتحديث البيانات.";
        }
    }

    private static String formatClashDuration(long totalSec) {
        if (totalSec <= 0L) return "منتهي";
        long d = totalSec / 86400L;
        long h = (totalSec % 86400L) / 3600L;
        long m = (totalSec % 3600L) / 60L;
        if (d > 0) return d + "ي " + h + "س " + m + "د";
        if (h > 0) return h + "س " + m + "د";
        return Math.max(1L, m) + "د";
    }
}
