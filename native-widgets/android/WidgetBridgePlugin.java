package com.molookclash.app.widget;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Capacitor plugin bridging live village upgrade snapshots and
 * Android Home Screen widget pinning to VillageWidgetProvider.
 */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void saveSnapshot(PluginCall call) {
        String json = call.getString("json", "");
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
                VillageWidgetProvider.PREFS_NAME,
                Context.MODE_PRIVATE
        );
        prefs.edit().putString(VillageWidgetProvider.PAYLOAD_KEY, json).apply();
        VillageWidgetProvider.updateAllWidgets(context);

        JSObject ret = new JSObject();
        ret.put("saved", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        Context context = getContext();
        JSObject ret = new JSObject();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            if (manager != null && manager.isRequestPinAppWidgetSupported()) {
                ComponentName provider = new ComponentName(context, VillageWidgetProvider.class);
                boolean requested = manager.requestPinAppWidget(provider, null, null);
                ret.put("supported", true);
                ret.put("requested", requested);
                call.resolve(ret);
                return;
            }
        }
        ret.put("supported", false);
        ret.put("requested", false);
        call.resolve(ret);
    }
}
