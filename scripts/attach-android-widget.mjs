import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
const widgetJavaDir = path.join(androidMain, 'java', 'com', 'molookclash', 'app', 'widget');
const layoutDir = path.join(androidMain, 'res', 'layout');
const xmlDir = path.join(androidMain, 'res', 'xml');

fs.mkdirSync(widgetJavaDir, { recursive: true });
fs.mkdirSync(layoutDir, { recursive: true });
fs.mkdirSync(xmlDir, { recursive: true });

fs.copyFileSync(
  path.join(root, 'native-widgets', 'android', 'VillageWidgetProvider.java'),
  path.join(widgetJavaDir, 'VillageWidgetProvider.java')
);
fs.copyFileSync(
  path.join(root, 'native-widgets', 'android', 'WidgetBridgePlugin.java'),
  path.join(widgetJavaDir, 'WidgetBridgePlugin.java')
);
fs.copyFileSync(
  path.join(root, 'native-widgets', 'android', 'res', 'layout', 'village_widget.xml'),
  path.join(layoutDir, 'village_widget.xml')
);
fs.copyFileSync(
  path.join(root, 'native-widgets', 'android', 'res', 'xml', 'village_widget_info.xml'),
  path.join(xmlDir, 'village_widget_info.xml')
);

const manifestPath = path.join(androidMain, 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!manifest.includes('VillageWidgetProvider')) {
  const receiverBlock = [
    '        <receiver',
    '            android:name=".widget.VillageWidgetProvider"',
    '            android:exported="true"',
    '            android:label="ملوك كلاش">',
    '            <intent-filter>',
    '                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />',
    '            </intent-filter>',
    '            <meta-data',
    '                android:name="android.appwidget.provider"',
    '                android:resource="@xml/village_widget_info" />',
    '        </receiver>',
    '    </application>',
  ].join('\n');
  manifest = manifest.replace('</application>', receiverBlock);
  fs.writeFileSync(manifestPath, manifest, 'utf8');
}

const mainActPath = path.join(androidMain, 'java', 'com', 'molookclash', 'app', 'MainActivity.java');
const mainActContent = `package com.molookclash.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.molookclash.app.widget.WidgetBridgePlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
fs.writeFileSync(mainActPath, mainActContent, 'utf8');
console.log('Attached native Android Home Screen widget and WidgetBridgePlugin successfully.');
