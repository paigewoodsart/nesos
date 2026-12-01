import SwiftUI
#if canImport(UIKit)
import UIKit
#endif
#if os(macOS)
import AppKit
#endif

/// Decides what to show: sign-in, the iPhone app, or the desktop planner on
/// Mac and iPad.
struct ContentView: View {
    @Environment(AuthStore.self) private var auth
    @Environment(AppStore.self) private var store
    @Environment(QuickAddRouter.self) private var router
    #if os(iOS)
    /// Width of the app's window. On iPad it changes with Split View, Slide
    /// Over and resizable windows. Zero until the first layout.
    @State private var windowWidth: CGFloat = 0
    /// Below this width (in points) the iPad shows the phone layout. The
    /// website's planner needs at least two columns' worth of room.
    private static let phoneLayoutBelow: CGFloat = 600
    #endif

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
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { windowWidth = $0 }
        #endif
        .onChange(of: auth.hasSession) { _, has in
            if !has {
                router.sheet = nil
                store.reset()
            }
        }
    }

    #if os(iOS)
    private var isPad: Bool { UIDevice.current.userInterfaceIdiom == .pad }

    /// iPad in split screen or a small window: too narrow for the planner.
    private var isNarrowPad: Bool {
        isPad && windowWidth > 0 && windowWidth < Self.phoneLayoutBelow
    }
    #endif

    /// iPad shows the desktop planner when there is room for it. Guest mode
    /// has no website session, so a guest gets the phone app on iPad too.
    private var showsPhoneApp: Bool {
        #if os(macOS)
        false
        #else
        !isPad || auth.isGuest || isNarrowPad
        #endif
    }

    @ViewBuilder private var signedIn: some View {
        #if os(macOS)
        DesktopPlannerView()
        #else
        if !isPad || auth.isGuest {
            PhoneRoot()
        } else {
            // The planner stays loaded underneath the phone layout, so its
            // website session and place survive a trip through split screen.
            ZStack {
                DesktopPlannerView()
                    .opacity(isNarrowPad ? 0 : 1)
                    .allowsHitTesting(!isNarrowPad)
                    .accessibilityHidden(isNarrowPad)
                if isNarrowPad {
                    PhoneRoot()
                }
            }
            .onChange(of: isNarrowPad) { _, narrow in
                // Back to the wide layout: show what changed on the phone side.
                if !narrow { router.reload() }
            }
        }
        #endif
    }
}
