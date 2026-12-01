#if os(iOS)
import SwiftUI
import UIKit
import UniformTypeIdentifiers

/// Screens on the phone.
enum Route: Hashable {
    case project(String, adding: Bool)
    case due(DueSection, adding: Bool)
    case archive(String)
    case sessions(String)
    case profile
}

/// The iPhone app: home with project tiles, plus project, due, archive and
/// profile screens.
struct PhoneRoot: View {
    @Environment(AppStore.self) private var store
    @Environment(\.scenePhase) private var scenePhase
    @State private var path: [Route] = []

    var body: some View {
        NavigationStack(path: $path) {
            HomeView(path: $path)
                .navigationDestination(for: Route.self) { route in
                    switch route {
                    case let .project(id, adding):
                        ProjectView(projectId: id, startAdding: adding, path: $path)
                    case let .due(section, adding):
                        DueView(start: section, startAdding: adding, path: $path)
                    case let .archive(id):
                        ArchiveView(projectId: id, path: $path)
                    case let .sessions(id):
                        TimerLogView(projectId: id, path: $path)
                    case .profile:
                        ProfileView(path: $path)
                    }
                }
        }
        .task { await store.load() }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { Task { await store.load() } }
        }
    }
}

/// Shared frame for every phone screen: padding, background, no nav bar.
struct Screen<Content: View>: View {
    @Environment(AppStore.self) private var store
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: sz(16)) { content }
            .padding(.horizontal, sz(UIScale.shared.gutter))
            .padding(.top, sz(4))
            .padding(.bottom, sz(8))
            // A phone layout on a big phone stops at 560pt. On iPad it fills the screen.
            .frame(maxWidth: UIScale.shared.isPad ? .infinity : 560, maxHeight: .infinity, alignment: .top)
            .frame(maxWidth: .infinity)
            .background(BoardBackground(theme: store.theme, customColor: store.customColor))
            .toolbar(.hidden, for: .navigationBar)
            .overlay(alignment: .bottom) {
                if let message = store.errorMessage {
                    ErrorBanner(message: message) { store.errorMessage = nil }
                        .padding(.bottom, sz(12))
                        .transition(.opacity)
                }
            }
            .animation(.easeOut(duration: 0.2), value: store.errorMessage)
            .task(id: store.errorMessage) {
                guard store.errorMessage != nil else { return }
                try? await Task.sleep(for: .seconds(4))
                if !Task.isCancelled { store.errorMessage = nil }
            }
    }
}

/// Keeps swipe-back working with the navigation bar hidden.
extension UINavigationController: @retroactive UIGestureRecognizerDelegate {
    override open func viewDidLoad() {
        super.viewDidLoad()
        interactivePopGestureRecognizer?.delegate = self
    }

    public func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
        viewControllers.count > 1
    }
}

// MARK: - Home

struct HomeView: View {
    @Binding var path: [Route]
    @Environment(AppStore.self) private var store
    @State private var adding = false
    @State private var keyboardUp = false
    /// The project tile being dragged to a new spot.
    @State private var dragging: String?

    init(path: Binding<[Route]>) {
        _path = path
    }

    var body: some View {
        Screen {
            HomeBanner { path.append(.profile) }

            HStack(spacing: sz(10)) {
                ForEach(DueSection.allCases) { section in
                    DueTile(section: section, count: store.count(section)) {
                        path.append(.due(section, adding: false))
                    } onAdd: {
                        path.append(.due(section, adding: true))
                    }
                }
            }

            SectionHeader(title: "PROJECTS", isOpen: adding) {
                withAnimation(.easeOut(duration: 0.2)) { adding.toggle() }
            }

            if adding {
                ProjectEditCard(project: nil) { _ in
                    withAnimation(.easeOut(duration: 0.2)) { adding = false }
                }
                .padding(.trailing, sz(13))
                .transition(.opacity.combined(with: .move(edge: .top)))
            }

            if store.loaded && store.projects.isEmpty {
                if !adding {
                    FirstRunTile { withAnimation(.easeOut(duration: 0.2)) { adding = true } }
                        .frame(maxHeight: .infinity, alignment: .top)
                } else {
                    Spacer(minLength: 0)
                }
            } else {
                BarScroll {
                    // Two across on a phone; up to four on a sideways iPad.
                    LazyVGrid(
                        columns: Array(repeating: GridItem(.flexible(), spacing: sz(10)), count: UIScale.shared.projectColumns),
                        spacing: sz(10)
                    ) {
                        ForEach(store.projects) { project in
                            ProjectTile(project: project, count: store.openCount(project.id)) {
                                path.append(.project(project.id, adding: false))
                            } onAdd: {
                                path.append(.project(project.id, adding: true))
                            }
                            // Press and hold to lift a tile, then drag it to
                            // a new spot. The order is saved to the account.
                            .onDrag {
                                dragging = project.id
                                return NSItemProvider(object: project.id as NSString)
                            }
                            .onDrop(
                                of: [UTType.text],
                                delegate: ProjectDropDelegate(targetId: project.id, dragging: $dragging, store: store)
                            )
                        }
                    }
                    .padding(.bottom, sz(22))
                }
                .scrollFade()
                .frame(maxHeight: .infinity)
                .overlay {
                    if !store.loaded { ProgressView().tint(Theme.accent) }
                }
                .refreshable { await store.load() }
            }

            if !keyboardUp {
                QuoteDateRow()
                    .padding(.top, sz(-13))
            }
        }
        .trackKeyboard($keyboardUp)
    }
}

/// Moves a dragged project tile into the spot it is held over.
struct ProjectDropDelegate: DropDelegate {
    let targetId: String
    @Binding var dragging: String?
    let store: AppStore

    func dropEntered(info: DropInfo) {
        guard let dragging, dragging != targetId else { return }
        withAnimation(.easeInOut(duration: 0.2)) {
            store.moveProject(dragging, to: targetId)
        }
    }

    func dropUpdated(info: DropInfo) -> DropProposal? {
        DropProposal(operation: .move)
    }

    func performDrop(info: DropInfo) -> Bool {
        dragging = nil
        return true
    }
}

/// The heading banner on home: the N, a greeting and the profile button,
/// on the person's own color at 70% so the board shows through.
struct HomeBanner: View {
    let onProfile: () -> Void

    @Environment(AuthStore.self) private var auth
    @Environment(AppStore.self) private var store

    init(onProfile: @escaping () -> Void) {
        self.onProfile = onProfile
    }

    var body: some View {
        let ink = Palette.bannerText(on: store.personalColor, darkBoard: store.boardIsDark)
        HStack(spacing: sz(12)) {
            // The N takes the same width as the profile button, so the
            // greeting sits in the true middle of the banner.
            NMark()
                .fill(ink)
                .frame(width: sz(18), height: sz(22))
                .frame(width: sz(34), alignment: .leading)
                .accessibilityHidden(true)
            TimelineView(.everyMinute) { context in
                Text(greeting(at: context.date))
                    .font(NFont.playfair(17))
                    .foregroundStyle(ink)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                    .frame(maxWidth: .infinity, alignment: .center)
            }
            Button(action: onProfile) {
                Icon(.person, size: 18)
                    .foregroundStyle(ink)
                    .frame(width: sz(38), height: sz(38))
                    .background(Color.white.opacity(0.3), in: Circle())
                    .overlay(Circle().stroke(Color.white.opacity(0.6), lineWidth: 1))
                    .frame(width: sz(44), height: sz(44))
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Account")
        }
        .padding(.leading, sz(16))
        .padding(.trailing, sz(6))
        .frame(height: sz(56))
        .background(store.palette.base.opacity(0.7), in: RoundedRectangle(cornerRadius: sz(7)))
    }

    /// "Good morning, Paige". Guests and accounts with no name get no name.
    private func greeting(at date: Date) -> String {
        let hour = Calendar.current.component(.hour, from: date)
        let part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
        guard let first = store.greetingName else { return part }
        return "\(part), \(first)"
    }
}

/// OVERDUE / TODAY / THIS WEEK tiles on home.
struct DueTile: View {
    @Environment(AppStore.self) private var store
    let section: DueSection
    let count: Int
    let onOpen: () -> Void
    let onAdd: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(section.title).caps(10).lineLimit(1).minimumScaleFactor(0.8)
                .padding(EdgeInsets(top: sz(12), leading: sz(12), bottom: 0, trailing: sz(12)))
            Spacer(minLength: 0)
            TileBar(leading: 12, trailing: 0) {
                Text("\(count)").caps(10)
                Spacer(minLength: 0)
                PlusButton(label: "Add to \(section.title)", action: onAdd)
            }
        }
        .foregroundStyle(store.palette.text(section))
        .frame(maxWidth: .infinity, alignment: .leading)
        .frame(height: sz(64))
        .background(store.palette.color(section))
        .clipShape(RoundedRectangle(cornerRadius: sz(7)))
        .contentShape(RoundedRectangle(cornerRadius: sz(7)))
        .onTapGesture(perform: onOpen)
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isButton)
        .accessibilityLabel("\(section.title), \(count)")
    }
}

/// The + at the right end of a tile band.
struct PlusButton: View {
    let label: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Icon(.plus, size: 14)
                .frame(width: sz(36), height: sz(24))
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }
}

struct ProjectTile: View {
    let project: Project
    let count: Int
    let onOpen: () -> Void
    let onAdd: () -> Void

    var body: some View {
        let tint = Tint(project.color)
        VStack(alignment: .leading, spacing: 0) {
            Text(project.name).caps(12).lineLimit(2).minimumScaleFactor(0.85)
                .padding(EdgeInsets(top: sz(14), leading: sz(14), bottom: 0, trailing: sz(10)))
            Spacer(minLength: 0)
            TileBar(leading: 14, trailing: 2) {
                Text(count == 1 ? "1 TASK" : "\(count) TASKS").caps(10)
                Spacer(minLength: 0)
                PlusButton(label: "Add a task to \(project.name)", action: onAdd)
            }
        }
        .foregroundStyle(tint.onFill)
        .frame(maxWidth: .infinity, alignment: .leading)
        .frame(height: sz(84))
        .background(tint.fill)
        .clipShape(RoundedRectangle(cornerRadius: sz(7)))
        .contentShape(RoundedRectangle(cornerRadius: sz(7)))
        .onTapGesture(perform: onOpen)
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isButton)
        .accessibilityLabel("\(project.name), \(count) open tasks")
    }
}

/// Shown on home before the first project exists.
struct FirstRunTile: View {
    let onAdd: () -> Void

    var body: some View {
        VStack(spacing: sz(10)) {
            Button(action: onAdd) {
                VStack(spacing: sz(12)) {
                    Icon(.plus, size: 18)
                        .foregroundStyle(Theme.onAccent)
                        .frame(width: sz(44), height: sz(44))
                        .background(Theme.accent, in: Circle())
                    Text("ADD YOUR FIRST PROJECT").caps(12, spacing: 0.24).foregroundStyle(Theme.accent)
                    Text("A client, a goal, or anything you’re juggling.")
                        .font(NFont.inter(12))
                        .foregroundStyle(Theme.inkLight)
                }
                .frame(maxWidth: .infinity)
                .frame(height: sz(178))
                .background(Theme.card, in: RoundedRectangle(cornerRadius: sz(7)))
                .overlay(RoundedRectangle(cornerRadius: sz(7)).stroke(Theme.accent.opacity(0.35), style: StrokeStyle(lineWidth: 1.5, dash: [5, 4])))
            }
            .buttonStyle(.plain)

            HStack(spacing: sz(10)) {
                ForEach(0..<2, id: \.self) { _ in
                    RoundedRectangle(cornerRadius: sz(7))
                        .stroke(Theme.accent.opacity(0.22), style: StrokeStyle(lineWidth: 1.5, dash: [5, 4]))
                        .frame(height: sz(84))
                }
            }
            .opacity(0.5)
        }
        .padding(.trailing, sz(13))
    }
}
#endif
