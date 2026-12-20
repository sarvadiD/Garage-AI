import Foundation

struct Snapshot: Codable {
    let schema, vehicle, unit: String
    let odometer, target: Int?
    let personal: Bool
    let deadline: String?
    let incomplete: Bool
    let updated: String

    static func day(_ text: String) -> Date? {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.calendar = Calendar(identifier: .gregorian)
        f.dateFormat = "yyyy-MM-dd"
        guard let d = f.date(from: text), f.string(from: d) == text else { return nil }
        return d
    }

    static func parse(_ bytes: Data) -> Self? {
        guard bytes.count <= 2048, let value = try? JSONDecoder().decode(Self.self, from: bytes),
              value.schema == "garage-car-v1", ["km","mi"].contains(value.unit),
              (1...48).contains(value.vehicle.count),
              value.vehicle.rangeOfCharacter(from: .controlCharacters) == nil,
              let date = day(value.updated), date <= Date(),
              value.deadline == nil || day(value.deadline ?? "") != nil,
              [value.odometer,value.target].compactMap({$0}).allSatisfy({(1...9999999).contains($0)})
        else { return nil }
        return value
    }
    static var store: UserDefaults? {
        guard let id = Bundle.main.object(forInfoDictionaryKey: "GarageGroup") as? String,
              FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: id) != nil else { return nil }
        return UserDefaults(suiteName: id)
    }
    static let key = "service.v1"
    static var saved: Self? { store?.data(forKey: key).flatMap { parse($0) } }

    func lines(_ now: Date) -> (String,String) {
        let calendar = Calendar(identifier: .gregorian)
        guard let d = Self.day(updated), let cutoff = calendar.date(byAdding: .day,value: 7,to: d), now < cutoff
        else { return ("Онови дані", "На стоянці") }
        if let deadline, let due = Self.day(deadline), now >= due {
            return ("Перевір ТО", "Строк " + deadline)
        }
        if let target, let odometer {
            if target <= odometer { return ("Перевір ТО", personal ? "Особиста ціль" : "За графіком") }
            return ("\((target-odometer).formatted()) " + (unit == "mi" ? "mi" : "км"), personal ? "До власної цілі" : "До ТО за пробігом")
        }
        if let deadline { return (deadline, "ТО за датою") }
        return ("Немає прогнозу", "Уточни історію")
    }
}
