import SwiftUI
#if canImport(UIKit)
import UIKit
#endif
#if os(macOS)
import AppKit
#endif

@main
struct NesosApp: App {
    @State private var auth: AuthStore
    @State private var store: AppStore
    @State private var timers = TimerStore()
    @State private var router = QuickAddRouter()
    @AppStorage(PlannerZoom.key) private var plannerZoom = PlannerZoom.standard

    init() {
        NFont.register()
        let auth = AuthStore()
        _auth = State(initialValue: auth)
        _store = State(initialValue: AppStore(auth: auth))
        #if os(iOS)
        // iPad: start at the right size, before the first layout.
        if UIDevice.current.userInterfaceIdiom == .pad {
            // Leave out the status bar and home indicator, as the first layout will.
            let screen = UIScreen.main.bounds.size
            UIScale.shared.fit(to: CGSize(width: screen.width, height: screen.height - 44))
        }
        #endif
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(auth)
                .environment(store)
                .environment(timers)
                .environment(router)
                .tint(Theme.accent)
                #if os(macOS)
                .frame(minWidth: 900, minHeight: 600)
                #endif
        }
        #if os(macOS)
        .commands {
            // File menu: New Task (Cmd+N), New Project (Cmd+Shift+N).
            CommandGroup(replacing: .newItem) {
                Button("New Task") { router.sheet = .task }
                    .keyboardShortcut("n")
                    .disabled(!auth.isSignedIn)
                Button("New Project") { router.sheet = .project }
                    .keyboardShortcut("n", modifiers: [.command, .shift])
                    .disabled(!auth.isSignedIn)
            }
            // View menu: reload and planner size, like a browser.
            CommandGroup(after: .toolbar) {
                Button("Reload Planner") { router.reload() }
                    .keyboardShortcut("r")
                    .disabled(!auth.isSignedIn)
                Divider()
                Button("Zoom In") {
                    plannerZoom = PlannerZoom.next(from: plannerZoom, direction: 1)
                }
                .keyboardShortcut("+")
                Button("Zoom Out") {
                    plannerZoom = PlannerZoom.next(from: plannerZoom, direction: -1)
                }
                .keyboardShortcut("-")
                Button("Actual Size") { plannerZoom = PlannerZoom.standard }
                    .keyboardShortcut("0")
                Divider()
            }
        }
        #endif

        #if os(macOS)
        Settings {
            AccountSheet(showsDone: false)
                .environment(auth)
                .environment(store)
                .tint(Theme.accent)
        }

        // Menu bar item for quick add from anywhere on the Mac.
        MenuBarExtra("Nesos", systemImage: "plus.circle") {
            Button("New Task") { open(.task) }
                .disabled(!auth.isSignedIn)
            Button("New Project") { open(.project) }
                .disabled(!auth.isSignedIn)
            Divider()
            Button("Quit Nesos") { NSApplication.shared.terminate(nil) }
        }
        #endif
    }

    #if os(macOS)
    private func open(_ sheet: AppSheet) {
        NSApplication.shared.activate()
        router.sheet = sheet
    }
    #endif
}
