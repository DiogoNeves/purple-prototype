import Darwin
import Foundation
import Security

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

// Read from the terminal directly. Never put the key in argv or shell history.
let capacity = 1024
var buffer = [CChar](repeating: 0, count: capacity)
guard readpassphrase("OpenAI API key (hidden): ", &buffer, capacity, RPP_REQUIRE_TTY) != nil else {
    fail("Run npm run key:setup in an interactive Terminal.")
}
let key = Data(buffer.prefix { $0 != 0 }.map { UInt8(bitPattern: $0) })
guard key.count < capacity - 1, key.count > 3, key.starts(with: "sk-".utf8),
      key.allSatisfy({ (33...126).contains($0) }) else {
    fail("Paste one complete OpenAI key starting with sk- and no spaces. Nothing was saved.")
}

let service = "Purple.OpenAI"
let query: [CFString: Any] = [
    kSecClass: kSecClassGenericPassword,
    kSecAttrService: service,
    kSecAttrAccount: "purple"
]
let changes: [CFString: Any] = [kSecValueData: key]
var status = SecItemUpdate(query as CFDictionary, changes as CFDictionary)
if status == errSecItemNotFound {
    // Require approval for access, including from other Swift scripts.
    var access: SecAccess?
    guard SecAccessCreate(service as CFString, [] as CFArray, &access) == errSecSuccess,
          let access else { fail("Could not configure Keychain access.") }
    var item = query
    item[kSecAttrAccess] = access
    item[kSecValueData] = key
    status = SecItemAdd(item as CFDictionary, nil)
}
guard status == errSecSuccess else { fail("Keychain could not save the key (\(status)).") }

var lookup = query
lookup[kSecReturnData] = true
var saved: CFTypeRef?
guard SecItemCopyMatching(lookup as CFDictionary, &saved) == errSecSuccess,
      saved as? Data == key else {
    fail("Could not verify the saved key. Run setup again and allow Keychain access.")
}
print("Key saved and verified in Keychain. Try Challenge these options in Purple.")
