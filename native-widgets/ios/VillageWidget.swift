import WidgetKit
import SwiftUI

struct WidgetUpgradeItem: Codable, Identifiable {
    var id: String { "\(villageName)-\(nameAr)-\(Int64(endTimeMs))" }
    let villageName: String
    let thLevel: Int
    let nameAr: String
    let fromLevel: Int
    let toLevel: Int
    let track: String
    let endTimeMs: Double
    let isSupercharge: Bool
}

struct WidgetSnapshotPayload: Codable {
    let updatedAtMs: Double
    let totalActiveCount: Int
    let upgrades: [WidgetUpgradeItem]
}

struct VillageEntry: TimelineEntry {
    let date: Date
    let upgrades: [WidgetUpgradeItem]
}

struct VillageTimelineProvider: TimelineProvider {
    private let appGroup = "group.com.molookclash.app"
    private let payloadKey = "coc_native_widget_payload_v1"

    func placeholder(in context: Context) -> VillageEntry {
        VillageEntry(date: Date(), upgrades: [])
    }

    func getSnapshot(in context: Context, completion: @escaping (VillageEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<VillageEntry>) -> Void) {
        let entry = loadEntry()
        // Refresh every 15 minutes (iOS WidgetKit also animates Text(targetDate, style: .relative) live!)
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: Date()) ?? Date().addingTimeInterval(900)
        completion(Timeline(entries: [entry], policy: .after(nextUpdate)))
    }

    private func loadEntry() -> VillageEntry {
        guard let defaults = UserDefaults(suiteName: appGroup),
              let raw = defaults.string(forKey: payloadKey),
              let data = raw.data(using: .utf8),
              let decoded = try? JSONDecoder().decode(WidgetSnapshotPayload.self, from: data) else {
            return VillageEntry(date: Date(), upgrades: [])
        }
        return VillageEntry(date: Date(), upgrades: decoded.upgrades)
    }
}

struct VillageWidgetView: View {
    var entry: VillageTimelineProvider.Entry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("تطويرات القرية الجارية")
                .font(.caption.bold())
                .foregroundColor(Color(red: 0.94, green: 0.81, blue: 0.43))

            if entry.upgrades.isEmpty {
                Text("افتح التطبيق لاستيراد JSON القرية.")
                    .font(.caption2)
                    .foregroundColor(Color(red: 0.72, green: 0.66, blue: 0.54))
            } else {
                ForEach(entry.upgrades.prefix(4)) { item in
                    HStack {
                        Text(item.nameAr)
                            .font(.caption2.bold())
                            .foregroundColor(Color(red: 0.96, green: 0.94, blue: 0.88))
                            .lineLimit(1)
                        Spacer()
                        Text(formatRemaining(endTimeMs: item.endTimeMs))
                            .font(.caption2.monospacedDigit().bold())
                            .foregroundColor(Color(red: 0.83, green: 0.69, blue: 0.22))
                    }
                }
            }
            Spacer(minLength: 0)
        }
        .padding(12)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(Color(red: 0.04, green: 0.03, blue: 0.03))
        .environment(\.layoutDirection, .rightToLeft)
    }

    private func formatRemaining(endTimeMs: Double) -> String {
        let remSec = max(0, Int((endTimeMs / 1000.0) - Date().timeIntervalSince1970))
        if remSec == 0 { return "منتهي" }
        let d = remSec / 86400
        let h = (remSec % 86400) / 3600
        let m = (remSec % 3600) / 60
        if d > 0 { return "\(d)ي \(h)س" }
        if h > 0 { return "\(h)س \(m)د" }
        return "\(max(1, m))د"
    }
}

@main
struct MolookClashWidget: Widget {
    let kind: String = "MolookClashWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: VillageTimelineProvider()) { entry in
            VillageWidgetView(entry: entry)
        }
        .configurationDisplayName("تطويرات ملوك كلاش")
        .description("يعرض الترقيات الجارية في قريتك على الشاشة الرئيسية.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
