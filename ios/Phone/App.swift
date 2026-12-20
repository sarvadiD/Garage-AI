import SwiftUI
import WidgetKit

@main
struct GarageApp: App {
    var body: some Scene { WindowGroup { Dashboard() } }
}

struct Dashboard: View {
    @State private var car = Snapshot.saved
    @State private var message = ""
    var body: some View {
        NavigationStack {
            List {
                if let car {
                    Section(car.vehicle) {
                        let lines = car.lines(Date())
                        Text(lines.0).font(.largeTitle.bold())
                        Text(lines.1)
                        LabeledContent("Дата оновлення", value: car.updated)
                        if let km = car.odometer { LabeledContent("Пробіг", value: "\(km) \(car.unit)") }
                        if let date = car.deadline { LabeledContent("Найближча дата ТО", value: date) }
                        if car.incomplete { Text("Історія неповна. Перевір інші роботи в гаражі.").foregroundStyle(.orange) }
                        Button("Стерти дані", role: .destructive) {
                            Snapshot.store?.removeObject(forKey: Snapshot.key)
                            self.car = nil
                            message = ""
                            WidgetCenter.shared.reloadAllTimelines()
                        }
                    }
                }
                Section("Оновлення на стоянці") {
                    Text("Вибери авто й скопіюй дані з розділу CarPlay. Вставлення замінить поточні дані.")
                    PasteButton(payloadType: String.self) { strings in
                        guard let text = strings.first, let item = Snapshot.parse(Data(text.utf8)),
                              let data = try? JSONEncoder().encode(item) else {
                            message = "Перевір формат і дату даних."
                            return
                        }
                        guard let store = Snapshot.store else { message = "Перевір App Groups у Xcode."; return }
                        store.set(data,forKey: Snapshot.key)
                        car = item
                        message = "Дані збережено"
                        WidgetCenter.shared.reloadAllTimelines()
                    }
                    Text(message)
                }
                Section("CarPlay · iOS 26+") {
                    Text("Параметри → Загальні → CarPlay → твоє авто → Віджети. Додай Garage. Пробіг автомобіля не зчитується автоматично.")
                }
            }.navigationTitle("Мій гараж")
        }
    }
}
