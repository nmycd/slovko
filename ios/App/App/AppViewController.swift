import UIKit
import WebKit
import Capacitor

/// The app's web view (SceneDelegate): Capacitor's, plus one thing. A tap that lands while
/// the page is still gliding after a flick only stops the glide: iOS keeps the whole touch
/// from the page, which hears nothing of it. A few controls are meant to work then too (the
/// course path's rail back to a unit's banner), so the shell catches such a tap itself and
/// tells the page where it landed: "slovko:scroll-tap" (src/components/scroll-taps.tsx),
/// which presses the control there if it's marked for it (MOBILE.md, "Taps while gliding").
class AppViewController: CAPBridgeViewController, UIGestureRecognizerDelegate {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        guard let scrollView = webView?.scrollView else { return }
        let tap = UITapGestureRecognizer(target: self, action: #selector(tappedWhileGliding(_:)))
        // It only listens: the touch still goes where it would have gone.
        tap.cancelsTouchesInView = false
        tap.delaysTouchesEnded = false
        tap.delegate = self
        scrollView.addGestureRecognizer(tap)
    }

    // Only taps that begin while the page glides; every other tap reaches the page as always.
    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
        webView?.scrollView.isDecelerating ?? false
    }

    func gestureRecognizer(
        _ gestureRecognizer: UIGestureRecognizer,
        shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer
    ) -> Bool {
        true
    }

    @objc private func tappedWhileGliding(_ tap: UITapGestureRecognizer) {
        guard let webView = webView else { return }
        // The web view's points are the page's CSS pixels: no zoom, no insets (contentInset "never").
        let point = tap.location(in: webView)
        let detail = "{ x: \(Double(point.x)), y: \(Double(point.y)) }"
        webView.evaluateJavaScript("window.dispatchEvent(new CustomEvent('slovko:scroll-tap', { detail: \(detail) }))")
    }
}
