import SwiftUI
import WidgetKit

struct Entry: TimelineEntry {
    let date: Date
    let car: Snapshot?
}
struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: Date(),car: nil) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
        completion(Entry(date: Date(),car: Snapshot.saved))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let now = Date()
        let start = Calendar.current.startOfDay(for: now)
        let car = Snapshot.saved
        var entries = [Entry(date: now, car: car)]
        for i in 1...8 {
            if let day = Calendar.current.date(byAdding: .day, value: i, to: start) {
                entries.append(Entry(date: day,car: car))
            }
        }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}
@main
struct ServiceWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "GarageService", provider: Provider()) { entry in
            VStack(alignment: .leading, spacing: 4) {
                if let car = entry.car {
                    let lines = car.lines(entry.date)
                    Text(car.vehicle).font(.headline)
                    Text(lines.0).font(.title2.bold()).minimumScaleFactor(0.65)
                    Text(lines.1).font(.caption)
                    Text("Дані " + String(car.updated.suffix(5))).font(.caption2).foregroundStyle(.secondary)
                    if car.incomplete { Text("Неповні дані").font(.caption2.bold()) }
                } else {
                    Label("Garage", systemImage: "car.fill")
                    Text("Даних немає").font(.headline)
                }
            }
            .lineLimit(1)
            .frame(maxWidth: .infinity, alignment: .leading)
            .containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("Garage · ТО")
        .description("Залишок пробігу за останніми даними.")
        .supportedFamilies([.systemSmall])
    }
}
