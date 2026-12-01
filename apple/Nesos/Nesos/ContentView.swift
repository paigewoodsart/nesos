import SwiftUI
#if canImport(UIKit)
import UIKit
#endif
#if os(macOS)
import AppKit
#endif

/// Decides what to show: sign-in, the phone layout (iPhone and iPad), or the
/// desktop planner on Mac.
struct ContentView: View {
    @Environment(AuthStore.self) private var auth
    @Environment(AppStore.self) private var store
    @Environment(QuickAddRouter.self) private var router

    var body: some View {
        @Bindable var router = router

        Group {
            if !auth.hasSession {
                SignInView()
            } else {
                signedIn
            }
        }
        .sheet(item: $router.sheet) { sheet in
            Group {
                switch sheet {
                case .task: QuickTaskSheet()
                case .project: QuickProjectSheet()
                case .settings: AccountSheet()
                }
            }
            .environment(auth)
            .environment(store)
            .environment(router)
            .tint(Theme.accent)
        }
        .preferredColorScheme(auth.hasSession && showsPhoneApp && store.boardIsDark ? .dark : .light)
        #if os(iOS)
        // iPad draws the phone layout with larger blocks. How much larger
        // depends on the window: upright, sideways, or split screen. The
        // measuring view ignores the keyboard, so typing doesn't shrink things.
        .background {
            Color.clear
                .ignoresSafeArea(.keyboard)
                .onGeometryChange(for: CGSize.self) { $0.size } action: { size in
                    if UIDevice.current.userInterfaceIdiom == .pad { UIScale.shared.fit(to: size) }
                }
        }
        #endif
        .onChange(of: auth.hasSession) { _, has in
            if !has {
                router.sheet = nil
                store.reset()
            }
        }
    }

    /// iPhone and iPad use the native phone layout. The Mac shows the
    /// website's desktop planner in a window.
    private var showsPhoneApp: Bool {
        #if os(macOS)
        false
        #else
        true
        #endif
    }

    @ViewBuilder private var signedIn: some View {
        #if os(macOS)
        DesktopPlannerView()
        #else
        PhoneRoot()
        #endif
    }
}
